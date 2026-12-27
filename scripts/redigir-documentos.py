#!/usr/bin/env python3
"""
Tarja RG, CPF, CEP e endereco residencial em PDFs digitalizados.

Os PDFs nao tem camada de texto (sao imagem pura), entao rasterizar, pintar
retangulo opaco e regravar e tarja de verdade: nao sobra nada por baixo para
recuperar. Nao e overlay vetorial.

O OCR serve so para LOCALIZAR. Pagina manuscrita o OCR nao pega, e essas vao
na lista de paginas descartadas, nunca "tarjadas por tentativa".
"""
import csv
import io
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from PIL import Image, ImageDraw

DPI = 200

CPF_RE = re.compile(r"\d{3}[.\s]?\d{3}[.\s]?\d{3}\s?[-–]\s?\d{2}")
RG_RE = re.compile(r"\d{1,2}[.\s]?\d{3}[.\s]?\d{3}\s?[-–]\s?[\dXx]")
CEP_RE = re.compile(r"\d{5}\s?[-–]\s?\d{3}")
# numero solto grande (RG sem pontuacao, CPF sem pontuacao)
BARE_RE = re.compile(r"^\d{8,11}$")
# CEP da SEDE do Instituto. Pessoa juridica nao e titular de dado pessoal, o
# endereco ja e publico (consta do CRF do FGTS e da pagina de contato) e o
# Artigo 1o do Estatuto precisa declarar a sede: tarjar mutila a clausula.
# So escapa FORA de um trecho "domiciliado ...", porque ai e residencia.
SEDE_CEP = re.compile(r"11688\s?[-–]?\s?642")
# Telefone e e-mail PESSOAL. O pedido foi RG, CPF e endereco; estes entram
# porque o objetivo declarado e cumprir a LGPD, e celular e e-mail particular
# de terceiro sao dado pessoal igual. E so tirar destas duas listas para
# devolve-los a pagina.
FONE_RE = re.compile(r"(?:\(\d{2}\)\s?)?\b9\d{7,8}\b|\(\d{2}\)\s?\d{4,5}[-\s]?\d{4}")
EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
# O OCR le o "@" como Q, O, E ou espaco, entao casar por "@" nao acha nada
# ("alexQsimedicom.br", "pereiraO hotmail.com"). Casa-se pelo DOMINIO e
# tarja-se para tras, pegando a parte local e o lixo do arroba.
MAILDOM_RE = re.compile(r"""(?i)(gmail|hotmail|yahoo|outlook|icloud|live|uol|bol|terra|ig|globo|simedi)\s?\.?\s?com|\.com\.br|\.com\b|@""")
MAIL_SKIP = re.compile(
    r"^(e-?mail|mail|por|no|na|contato|eletronico|eletrnico|:|;|-)$", re.I
)

# So dispara no endereco RESIDENCIAL. Nao casa "Rua"/"Avenida" soltos: a linha
# de abertura ("Realizada ... na Rua Jose de Alencar, 712") e o endereco de SEDE
# do Instituto, que e publico (consta do CRF do FGTS e da pagina de contato), e
# disparar ali fazia a tarja correr adiante e comer o bloco do diretor inteiro.
# "domicilio e residencia estabelecidos a Rua ..." (advogado) nao casava com
# "domiciliad"/"residente": dai os radicais curtos.
ADDR_START = re.compile(
    r"^(domicil|residenc|residente|escritorio|escritrio|estabelecid)", re.I
)
ADDR_STOP_AFTER_CEP = 3  # tokens apos o CEP (cidade/UF) que ainda entram na tarja
ADDR_MAX_TOKENS = 22     # trava dura: nenhum endereco e maior que isso
# Fronteiras: se aparecer uma destas, o endereco acabou, com ou sem CEP.
ADDR_BOUNDARY = re.compile(
    r"^(diretor|diretora|conselheiro|conselheira|assinatura|presidente|vice|"
    r"executiva|executivo|administrativo|administrativa|financeira|financeiro|"
    r"membro|e-?mail|contato|eletronico|eletrnico|whatsapp|telefone|ilma|ilmo|"
    r"sr|sra|srta|brasileira|brasileiro|nada|pelo|pela|encerro|ubatuba/sp)[:.,;]?$",
    re.I,
)


def strip_accents(s: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn"
    )


def ocr_words(img: Image.Image):
    """Devolve [(texto, left, top, w, h, conf)] em ordem de leitura."""
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    p = subprocess.run(
        ["tesseract", "stdin", "stdout", "-l", "por", "--psm", "6", "tsv"],
        input=buf.getvalue(),
        capture_output=True,
        check=True,
    )
    out = []
    # QUOTE_NONE e obrigatorio: a saida TSV do tesseract nao e CSV com aspas.
    # Sem isso, uma aspa no texto ("Instituto...") faz o csv engolir o resto do
    # arquivo num unico campo, e a pagina inteira vira 1 token. Passava
    # despercebido porque nao da erro: so devolve menos tokens.
    rd = csv.DictReader(
        io.StringIO(p.stdout.decode("utf-8", "replace")),
        delimiter="\t",
        quoting=csv.QUOTE_NONE,
    )
    for r in rd:
        try:
            if int(r["level"]) != 5:
                continue
            txt = (r["text"] or "").strip()
            if not txt:
                continue
            out.append(
                (
                    txt,
                    int(r["left"]),
                    int(r["top"]),
                    int(r["width"]),
                    int(r["height"]),
                    float(r["conf"]),
                )
            )
        except (ValueError, KeyError, TypeError):
            continue
    return out


def find_boxes(words):
    """Indices a tarjar -> caixas.

    DUAS passadas de proposito. Numa passada so, marcar um token ANTERIOR (a
    parte local de um e-mail, que so se descobre ao ver o dominio) nao surtia
    efeito: o laco ja tinha passado por ele e a caixa nunca era emitida. A
    primeira passada so decide QUAIS indices entram; a segunda desenha.
    """
    n = len(words)
    mark = set()
    in_addr = False
    after_cep = -1
    addr_len = 0
    prev_num = False

    for i, (txt, L, T, W, H, conf) in enumerate(words):
        flat = strip_accents(txt)
        hit = False

        # ---- numeros: CPF, RG, CEP ----
        if SEDE_CEP.search(txt) and not in_addr:
            hit = False  # sede do Instituto, preservada de proposito
        elif CPF_RE.search(txt) or CEP_RE.search(txt) or RG_RE.search(txt):
            hit = True
        elif EMAIL_RE.search(txt) or FONE_RE.search(txt):
            hit = True
        elif MAILDOM_RE.search(txt):
            hit = True
            # anda para tras ate 3 tokens, pegando parte local e o "@" mal lido
            for back in range(1, 4):
                j = i - back
                if j < 0:
                    break
                prev = words[j][0]
                if MAIL_SKIP.match(strip_accents(prev).strip(":;,")):
                    break
                # O OCR nao le "@": devolve "(O", "(D", "%", "O", "E"... Listar
                # os caracteres aceitos aqui sempre deixa algum de fora e o
                # nome de usuario fica na pagina. Aceita-se qualquer token sem
                # espaco; quem corta a varredura e a MAIL_SKIP acima.
                if len(prev) > 40 or prev.endswith(":"):
                    break
                mark.add(j)
        elif BARE_RE.match(re.sub(r"[.\s-]", "", txt)) and len(re.sub(r"\D", "", txt)) >= 8:
            # numero longo solto: so tarja se vizinho menciona RG/CPF
            viz = " ".join(
                strip_accents(w[0]).upper() for w in words[max(0, i - 4) : i + 2]
            )
            if re.search(r"\b(RG|CPF|MF|IDENTIDADE|WHATSAPP|TELEFONE|CELULAR|FONE|CONTATO)\b", viz):
                hit = True

        # Numero fragmentado. Quando o numero quebra linha o OCR devolve
        # "33.599.375-" e "8" como tokens separados; tarjar so o primeiro deixa
        # o digito verificador na pagina. Testa a juncao de 2 e de 3 tokens e,
        # casando, marca TODOS os pedacos.
        if not hit:
            for k in (2, 3):
                if i + k > n:
                    break
                par = "".join(w[0] for w in words[i : i + k])
                if CPF_RE.fullmatch(par) or RG_RE.fullmatch(par) or CEP_RE.fullmatch(par):
                    for j in range(i, i + k):
                        mark.add(j)
                    hit = True
                    break

        # Orfao de quebra de linha: token curto so de digitos logo depois de um
        # numero ja tarjado e, quase sempre, o final dele (digito verificador).
        if not hit and prev_num and re.fullmatch(r"[-–]?\d{1,3}[-–]?[\dXx]?[.,;]?", txt):
            hit = True

        # ---- endereco residencial ----
        if ADDR_START.match(flat):
            # a palavra-gatilho ("domiciliado") nao e dado pessoal: fica visivel
            in_addr, after_cep, addr_len = True, -1, 0
            continue

        if in_addr:
            # fronteira explicita: cargo, nome, e-mail. O endereco acabou.
            if ADDR_BOUNDARY.match(flat):
                in_addr = False
            else:
                hit = True
                addr_len += 1
                if CEP_RE.search(txt) or (
                    i + 1 < n and CEP_RE.fullmatch(txt + words[i + 1][0])
                ):
                    after_cep = 0
                elif after_cep >= 0:
                    after_cep += 1
                    if after_cep >= ADDR_STOP_AFTER_CEP:
                        in_addr = False
                if addr_len >= ADDR_MAX_TOKENS:  # trava dura
                    in_addr = False

        if hit:
            mark.add(i)
            prev_num = not in_addr
        else:
            prev_num = False

    # --- segunda passada: so agora vira caixa ---
    pad_src = [(words[i][1], words[i][2], words[i][3], words[i][4]) for i in sorted(mark)]
    return [(L, T, W, H, "x") for (L, T, W, H) in pad_src]


def redact_page(img: Image.Image, drop=False, cover_all=False):
    words = [] if (drop or cover_all) else ocr_words(img)
    boxes = find_boxes(words) if words else []
    d = ImageDraw.Draw(img)
    if cover_all:
        d.rectangle([0, 0, img.width, img.height], fill=(40, 40, 40))
        return img, 0
    pad = max(2, img.width // 500)
    for (L, T, W, H, _k) in boxes:
        d.rectangle([L - pad, T - pad, L + W + pad, T + H + pad], fill=(0, 0, 0))
    return img, len(boxes)


def process(src, dst, drop_pages=(), cover_pages=(), skip_pages=()):
    """drop_pages: removidas do PDF. cover_pages: pagina inteira preta.
    skip_pages: passam sem tarja (nao tem dado pessoal)."""
    tmp = "/tmp/_red_raster"
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    subprocess.run(
        ["pdftoppm", "-png", "-r", str(DPI), src, f"{tmp}/p"], check=True
    )
    pages = sorted(os.listdir(tmp))
    out, report = [], []
    for idx, name in enumerate(pages, start=1):
        if idx in drop_pages:
            report.append((idx, "REMOVIDA"))
            continue
        im = Image.open(os.path.join(tmp, name)).convert("RGB")
        if idx in skip_pages:
            nb = 0
        else:
            im, nb = redact_page(im, cover_all=(idx in cover_pages))
            if idx in cover_pages:
                nb = -1
        im = im.convert("L")
        im.thumbnail((1700, 1700), Image.LANCZOS)
        out.append(im.convert("RGB"))
        report.append((idx, "pagina preta" if nb == -1 else f"{nb} tarjas"))
    out[0].save(
        dst, save_all=True, append_images=out[1:], resolution=150, quality=72,
        optimize=True,
    )
    return report


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    def plist(a):
        return tuple(int(x) for x in a.split(",") if x) if a else ()
    drop = plist(sys.argv[3] if len(sys.argv) > 3 else "")
    cover = plist(sys.argv[4] if len(sys.argv) > 4 else "")
    skip = plist(sys.argv[5] if len(sys.argv) > 5 else "")
    rep = process(src, dst, drop, cover, skip)
    for pg, what in rep:
        print(f"  p{pg:>2}: {what}")
    print(f"-> {dst} ({os.path.getsize(dst)/1048576:.2f} MB)")
