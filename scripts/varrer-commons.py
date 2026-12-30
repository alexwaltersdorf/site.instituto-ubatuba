#!/usr/bin/env python3
"""Varre o Wikimedia Commons atrás de fotos dos pontos turísticos do site.

Recolhe SÓ o que pode ser republicado. O site é de uma organização com CNPJ:
publicar foto de fotógrafo sem licença expõe o Instituto a cobrança e prejudica
quem fez a foto. Então o varredor lê a licença na página de cada arquivo e
descarta o que não for livre — e descarta também o que estiver marcado para
revisão de origem, porque "sem licença conhecida" não é o mesmo que "livre".

O varredor NÃO escolhe a foto. Ele junta candidatas com procedência; quem
escolhe é uma pessoa olhando, porque o nome do arquivo mente: nesta mesma
varredura "Por-do-sol no pico do Corcovado" é um rio com pedras, e "No topo da
Trilha para a Fortaleza" é a praia vista da areia.

Três fases, cada uma gravando em disco, para que uma interrupção não perca o
que já foi feito:

  categorias  lista os arquivos de cada categoria do Commons
  fichas      lê licença, autoria e tamanho original de cada arquivo
  baixar      baixa os livres na resolução original

A Wikimedia limita o IP: as fases esperam entre as chamadas e aumentam a espera
quando levam 429. É lento de propósito. Rodar devagar é o combinado com quem
hospeda o acervo de graça.
"""

import argparse
import json
import pathlib
import re
import sys
import time
import urllib.parse
import urllib.request
from html import unescape

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "references" / "commons"
AGENTE = "instituto-ubatuba-site/1.0"  # genérico: nunca dados do usuário

# Licenças que permitem republicar com crédito. O domínio público entra pelo
# padrão separado mais abaixo.
LIVRES = re.compile(
    r"Creative Commons (Attribution|Zero|CC0)|"
    r"\bCC0\b|GNU Free Documentation|Free Art License",
    re.I,
)
# Marcas de que a origem do arquivo NÃO foi conferida pelo próprio Commons.
#
# Cada padrão aqui é uma frase inteira das categorias de manutenção do
# Commons, e não um pedaço de palavra. A primeira versão deste padrão trazia
# "delet", que casa com o link "Nominate for deletion" existente em TODA
# página do acervo: reprovou os 154 arquivos da primeira varredura, inclusive
# os de licença perfeitamente livre. Um filtro que reprova tudo não protege
# ninguém — só esconde o acervo e faz parecer que não há foto.
SUSPEITA = re.compile(
    r"Files in need of review|"
    r"Media (?:missing permission|without a source)|"
    r"Nominated for deletion|"
    r"No permission since|"
    r"This file (?:is a candidate for|has been nominated for) (?:speedy )?deletion",
    re.I,
)


def buscar(url, espera):
    """Uma requisição, com recuo quando a Wikimedia reclama."""
    for tentativa in range(4):
        req = urllib.request.Request(url, headers={"User-Agent": AGENTE})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                dados = r.read()
            time.sleep(espera)
            return dados
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if e.code in (429, 503):
                recuo = espera * (3 ** (tentativa + 1))
                print(f"      {e.code}; esperando {recuo:.0f}s", flush=True)
                time.sleep(recuo)
                continue
            return None
        except Exception:
            time.sleep(espera * 2)
    return None


def fase_categorias(categorias, espera):
    """Lista os arquivos de cada categoria. Segue a paginação do Commons."""
    DESTINO.mkdir(parents=True, exist_ok=True)
    saida = DESTINO / "categorias.json"
    banco = json.loads(saida.read_text()) if saida.exists() else {}

    for cat in categorias:
        if cat in banco:
            print(f"  {cat[:58]:<59} {len(banco[cat])} (em cache)")
            continue
        arquivos, pagina, url = [], 0, (
            "https://commons.wikimedia.org/wiki/"
            + urllib.parse.quote(cat.replace(" ", "_"))
        )
        while url and pagina < 6:
            html = buscar(url, espera)
            if not html:
                break
            t = html.decode("utf-8", "replace")
            for m in re.findall(
                r'href="/wiki/(File:[^"?#]+?\.(?:jpg|JPG|jpeg|JPEG|png|PNG|webp|tif|tiff))"', t
            ):
                d = urllib.parse.unquote(m)
                if d not in arquivos:
                    arquivos.append(d)
            # "next page" quando a categoria passa de 200 arquivos
            prox = re.search(r'href="([^"]+)"[^>]*>next page', t)
            url = ("https://commons.wikimedia.org" + unescape(prox.group(1))) if prox else None
            pagina += 1
        banco[cat] = arquivos
        print(f"  {cat[:58]:<59} {len(arquivos)}")
        saida.write_text(json.dumps(banco, ensure_ascii=False, indent=1))
    return banco


def ler_ficha(nome, espera):
    """Licença, autoria, descrição e tamanho original de um arquivo."""
    url = "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(nome.replace(" ", "_"))
    html = buscar(url, espera)
    if not html:
        return None
    t = html.decode("utf-8", "replace")
    if len(t) < 9000 or "Wikimedia Error" in t:
        return None
    txt = re.sub(r"\s+", " ", unescape(re.sub("<[^>]+>", " ", t)))

    m = re.search(r"This file is licensed under the (.{5,90}?) licen[sc]e", txt)
    licenca = m.group(1).strip() if m else None
    if not licenca and re.search(r"(own work.{0,40}public domain|Creative Commons CC0)", txt, re.I):
        licenca = "domínio público"

    def campo(rotulo, limite=320):
        g = re.search(
            r"(?is)<td[^>]*>\s*(?:<[^>]+>\s*)*" + rotulo
            + r"[\s\S]{0,70}?</td>\s*<td[^>]*>([\s\S]{0,%d}?)</td>" % limite, t)
        return re.sub(r"\s+", " ", unescape(re.sub("<[^>]+>", " ", g.group(1)))).strip() if g else ""

    # O tamanho do ORIGINAL, que é o MAIOR dos tamanhos que a página cita, e
    # não o primeiro. A página abre com "Size of this preview: 960 × 720
    # pixels" e só adiante diz "Original file (2,048 × 1,536 pixels)". Pegar o
    # primeiro fazia todo arquivo do acervo parecer ter 960 px de largura — e a
    # largura é justamente o critério para escolher entre duas fotos do mesmo
    # lugar, ainda mais quando o pedido é "a melhor resolução possível".
    pares = re.findall(r"([\d,]{3,})\s*×\s*([\d,]{3,})\s*pixels", txt)
    largura = altura = 0
    if pares:
        largura, altura = max(
            ((int(a.replace(",", "")), int(b.replace(",", ""))) for a, b in pares),
            key=lambda p: p[0] * p[1],
        )

    return {
        "arquivo": nome,
        "licenca": licenca,
        "livre": bool(licenca and (LIVRES.search(licenca) or licenca == "domínio público")),
        "suspeita": bool(SUSPEITA.search(txt)),
        "autor": campo("Author", 240)[:120],
        "descricao": campo("Description")[:260],
        "largura": largura,
        "altura": altura,
        "pagina": url,
    }


def fase_fichas(nomes, espera):
    saida = DESTINO / "fichas.json"
    banco = json.loads(saida.read_text()) if saida.exists() else {}
    pendentes = [n for n in nomes if n not in banco]
    print(f"  {len(nomes)} pedidos, {len(nomes) - len(pendentes)} em cache, {len(pendentes)} a ler")
    for i, nome in enumerate(pendentes, 1):
        f = ler_ficha(nome, espera)
        if not f:
            print(f"  {i:3d}/{len(pendentes)}  {nome[:56]:<57} (sem resposta)")
            continue
        banco[nome] = f
        marca = "LIVRE " if f["livre"] else "nao   "
        if f["suspeita"]:
            marca = "REVISAO"
        print(f"  {i:3d}/{len(pendentes)}  {marca} {f['largura']}x{f['altura']:<6} "
              f"{(f['licenca'] or '?')[:30]:<31} {nome[:44]}")
        saida.write_text(json.dumps(banco, ensure_ascii=False, indent=1))
    return banco


def fase_baixar(nomes, pasta, espera):
    """Baixa na resolução original. Só o que a fase anterior marcou como livre."""
    fichas = json.loads((DESTINO / "fichas.json").read_text())
    pasta = pathlib.Path(pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    for nome in nomes:
        f = fichas.get(nome)
        if not f or not f["livre"] or f["suspeita"]:
            print(f"  pulando (nao livre): {nome[:62]}")
            continue
        alvo = pasta / re.sub(r"[^\w.-]", "_", nome[5:])
        if alvo.exists():
            print(f"  ja baixado: {alvo.name[:62]}")
            continue
        url = ("https://commons.wikimedia.org/wiki/Special:FilePath/"
               + urllib.parse.quote(nome[5:].replace(" ", "_")))
        dados = buscar(url, espera)
        if not dados:
            print(f"  FALHOU: {nome[:62]}")
            continue
        alvo.write_bytes(dados)
        print(f"  {alvo.name[:56]:<57} {len(dados)/1024:.0f} kB  {f['largura']}x{f['altura']}")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("fase", choices=["categorias", "fichas", "baixar"])
    p.add_argument("--itens", nargs="*", default=[],
                   help="categorias (fase 1) ou nomes File: (fases 2 e 3)")
    p.add_argument("--de-arquivo", help="arquivo de texto com um item por linha")
    p.add_argument("--pasta", default=str(DESTINO / "baixados"))
    p.add_argument("--espera", type=float, default=10.0,
                   help="segundos entre requisições (sobe sozinho em caso de 429)")
    a = p.parse_args()

    itens = list(a.itens)
    if a.de_arquivo:
        itens += [l.strip() for l in pathlib.Path(a.de_arquivo).read_text().splitlines() if l.strip()]
    if not itens:
        sys.exit("nenhum item: use --itens ou --de-arquivo")

    {"categorias": lambda: fase_categorias(itens, a.espera),
     "fichas": lambda: fase_fichas(itens, a.espera),
     "baixar": lambda: fase_baixar(itens, a.pasta, a.espera)}[a.fase]()


if __name__ == "__main__":
    main()
