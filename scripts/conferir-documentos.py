#!/usr/bin/env python3
"""
Confere um PDF JA TARJADO: roda OCR de novo no resultado e falha se sobrou
qualquer coisa com cara de CPF, RG ou CEP.

Nao e a mesma passada que gerou a tarja: le o PDF de saida do zero, entao pega
tanto tarja que nao foi aplicada quanto pedaco de numero que escapou.
"""
import io
import os
import re
import shutil
import subprocess
import sys
from PIL import Image

CPF = re.compile(r"\d{3}[.\s]?\d{3}[.\s]?\d{3}\s?[-–]\s?\d{2}")
RG = re.compile(r"\d{1,2}[.\s]?\d{3}[.\s]?\d{3}\s?[-–]\s?[\dXx]")
CEP = re.compile(r"\d{5}\s?[-–]\s?\d{3}")
# Numero longo so interessa perto de RG/CPF. "protocolado sob no 00006920" e
# numero de protocolo do cartorio, nao dado pessoal.
LONGNUM = re.compile(
    r"\b(?:RG|CPF|MF|identidade)\b\D{0,40}\b\d{8,11}\b", re.I
)
# contexto que denuncia endereco residencial sobrevivente
FONE = re.compile(r"(?:\(\d{2}\)\s?)?\b9\d{7,8}\b|\(\d{2}\)\s?\d{4,5}[-\s]?\d{4}")
# Casa pelo dominio, nao pelo "@": o OCR destroi o arroba.
EMAIL = re.compile(r"""(?i)(gmail|hotmail|yahoo|outlook|icloud|live|uol|bol|terra|ig|globo|simedi)\s?\.?\s?com|\.com\.br|\.com\b|@""")
ADDR = re.compile(
    r"domiciliad[oa]\s+(?:na|no|a|à)?\s*(?:Rua|Av|Avenida|Estrada|Praia)", re.I
)


# Endereco da SEDE do Instituto. Pessoa juridica nao e dado pessoal da LGPD,
# ja consta do CRF do FGTS publicado e da pagina de contato, e o Artigo 1o do
# Estatuto precisa dele: tarjar mutilaria a clausula. Fica, de proposito.
SEDE = ("11688-642", "11688642")


def page_text(path):
    tmp = "/tmp/_conf_raster"
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    subprocess.run(["pdftoppm", "-png", "-r", "200", path, f"{tmp}/p"], check=True)
    for name in sorted(os.listdir(tmp)):
        buf = io.BytesIO()
        Image.open(os.path.join(tmp, name)).save(buf, format="PNG")
        p = subprocess.run(
            ["tesseract", "stdin", "stdout", "-l", "por", "--psm", "6"],
            input=buf.getvalue(), capture_output=True, check=True,
        )
        yield name, p.stdout.decode("utf-8", "replace")


def main(path):
    problemas = []
    for pg, (name, txt) in enumerate(page_text(path), start=1):
        flat = " ".join(txt.split())
        for rotulo, rx in (("CPF", CPF), ("RG", RG), ("CEP", CEP),
                           ("numero perto de RG/CPF", LONGNUM),
                           ("telefone", FONE), ("e-mail", EMAIL),
                           ("endereco", ADDR)):
            for m in rx.finditer(flat):
                if any(x in m.group().replace(" ", "") for x in SEDE):
                    continue  # sede do Instituto, mantida de proposito
                ini = max(0, m.start() - 45)
                problemas.append(
                    f"  p{pg}: {rotulo} -> '{m.group()}'  ...{flat[ini:m.end()+25]}..."
                )
    nome = os.path.basename(path)
    if problemas:
        print(f"FALHOU  {nome}: {len(problemas)} ocorrencia(s)")
        for x in problemas[:30]:
            print(x)
        return 1
    print(f"OK      {nome}: nenhum CPF, RG, CEP ou endereco legivel")
    return 0


if __name__ == "__main__":
    sys.exit(max(main(p) for p in sys.argv[1:]))
