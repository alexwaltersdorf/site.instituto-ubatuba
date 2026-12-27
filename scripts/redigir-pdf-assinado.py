"""Tarja em PDF assinado digitalmente e COM camada de texto.

Tres coisas, nesta ordem, e a ordem importa:

1. apply_redactions remove o texto do content stream antes de pintar a tarja.
   Um retangulo preto desenhado por cima nao apagaria nada: o CPF continuaria
   selecionavel e saindo no pdftotext.

2. Os campos de assinatura sao removidos. Qualquer alteracao de um byte coberto
   por uma assinatura digital a invalida -- nao ha como tarjar e preservar a
   assinatura, e o /ByteRange que sobra aponta para fora do arquivo reescrito.
   Deixado ali, o Adobe abre o documento com "pelo menos uma assinatura e
   invalida", que num documento de transparencia sugere adulteracao das contas
   quando o que houve foi protecao de dado pessoal. A aparencia visual da
   assinatura (o carimbo "Assinado de forma digital por...") e conteudo de
   pagina, nao o campo, entao continua visivel e legivel.

3. O original assinado NAO e substituido: fica com o Instituto, e e ele que
   vale para fins legais. O que vai ao site e copia informativa.
"""
import sys
import pymupdf

def redigir(src, dst, alvos):
    doc = pymupdf.open(src)
    total = 0
    for pno, page in enumerate(doc, 1):
        n = 0
        for alvo in alvos:
            for r in page.search_for(alvo):
                page.add_redact_annot(r, fill=(0, 0, 0))
                n += 1
        if n:
            page.apply_redactions()
            print(f"  p{pno}: {n} tarja(s)")
        total += n

    mortos = 0
    for page in doc:
        for w in list(page.widgets() or []):
            if w.field_type_string == "Signature":
                page.delete_widget(w)
                mortos += 1
    print(f"  campos de assinatura invalidados e removidos: {mortos}")

    doc.save(dst, garbage=4, deflate=True, clean=True)
    doc.close()
    print(f"-> {dst} ({total} tarjas)")

if __name__ == "__main__":
    redigir(sys.argv[1], sys.argv[2], sys.argv[3:])
