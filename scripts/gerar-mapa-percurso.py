#!/usr/bin/env python3
"""Gera a imagem de satélite com o percurso traçado, para as trilhas e as
cachoeiras que precisam de caminhada.

Duas fontes, ambas com licença que permite o uso e exigem crédito:

  - o fundo de satélite vem do World Imagery da Esri;
  - o traçado vem do OpenStreetMap (ODbL), pelos ids de via listados em
    percursos.json — nenhuma linha é desenhada à mão.

Rodar:  python3 scripts/gerar-mapa-percurso.py
Lê:     references/percursos/percursos.json
        references/percursos/geometria.json   (cache do Overpass)
Grava:  client/public/imagens/percursos/<id>.webp

Para acrescentar um percurso, ponha os ids das vias do OpenStreetMap em
percursos.json e rode de novo; a geometria que não estiver no cache é buscada
no Overpass. Nunca invente um traçado: uma linha errada sobre a Mata Atlântica
diz a alguém por onde andar.
"""

import io
import json
import math
import pathlib
import sys
import urllib.request

from PIL import Image, ImageDraw

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ENTRADA = RAIZ / "references" / "percursos"
SAIDA = RAIZ / "client" / "public" / "imagens" / "percursos"

TILE = 256
LARGURA_ALVO = 1100          # largura final da imagem, em pixels
MARGEM = 0.18                # folga em volta do percurso, como fração do lado
AGENTE = "instituto-ubatuba-site/1.0"

# Satélite da Esri. A ordem do caminho é z/linha/coluna, isto é z/y/x.
TILES = ("https://server.arcgisonline.com/ArcGIS/rest/services/"
         "World_Imagery/MapServer/tile/{z}/{y}/{x}")

VERDE = (108, 240, 90)       # o verde-claro do traçado
CONTORNO = (22, 92, 18)      # fio escuro por baixo, para a linha não sumir
PARTIDA_FORA = (255, 255, 255)
PARTIDA_DENTRO = (41, 140, 220)
CHEGADA_DENTRO = (236, 153, 57)   # laranja-praia da marca, para a queda


def mercator(lat, lon, z):
    """Latitude e longitude para pixel global na projeção dos tiles."""
    n = TILE * 2 ** z
    x = (lon + 180.0) / 360.0 * n
    s = math.sin(math.radians(lat))
    y = (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n
    return x, y


def baixar_tile(z, x, y, cache):
    chave = f"{z}/{x}/{y}"
    if chave in cache:
        return cache[chave]
    url = TILES.format(z=z, x=x, y=y)
    req = urllib.request.Request(url, headers={"User-Agent": AGENTE})
    with urllib.request.urlopen(req, timeout=60) as r:
        img = Image.open(io.BytesIO(r.read())).convert("RGB")
    cache[chave] = img
    return img


def juntar(linhas):
    """Encadeia os trechos ponta a ponta, para a linha sair contínua.

    Cada trecho é uma lista de pontos. O OpenStreetMap não garante que venham
    na ordem do caminho nem virados para o mesmo lado, então cada um é ligado
    ao que terminar mais perto dele, invertido quando for o caso.

    Começa por uma ponta solta — a que está mais longe de qualquer outra — e
    não pelo primeiro trecho da lista. Senão o encadeamento parte do meio do
    percurso e as pontas deixam de ser as pontas de verdade.
    """
    restantes = [list(l) for l in linhas if len(l) >= 2]
    if not restantes:
        return []

    def perto(p, exceto):
        d = float("inf")
        for j, outra in enumerate(restantes):
            if j == exceto:
                continue
            for q in (outra[0], outra[-1]):
                d = min(d, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)
        return d

    inicio, inverter_inicio, solidao = 0, False, -1.0
    for i, l in enumerate(restantes):
        for ponta, inv in ((l[0], False), (l[-1], True)):
            d = perto(ponta, i)
            if d > solidao:
                inicio, inverter_inicio, solidao = i, inv, d

    primeiro = restantes.pop(inicio)
    ordenadas = [primeiro[::-1] if inverter_inicio else primeiro]
    while restantes:
        fim = ordenadas[-1][-1]
        melhor, inverter, dist = None, False, float("inf")
        for i, l in enumerate(restantes):
            for ponta, inv in ((l[0], False), (l[-1], True)):
                d = (ponta[0] - fim[0]) ** 2 + (ponta[1] - fim[1]) ** 2
                if d < dist:
                    melhor, inverter, dist = i, inv, d
        trecho = restantes.pop(melhor)
        ordenadas.append(trecho[::-1] if inverter else trecho)
    return ordenadas


def extensao_km(linhas):
    total = 0.0
    for l in linhas:
        for (la1, lo1), (la2, lo2) in zip(l, l[1:]):
            dy = (la2 - la1) * 111.32
            dx = (lo2 - lo1) * 111.32 * math.cos(math.radians(la1))
            total += math.hypot(dx, dy)
    return total


def desenhar(linhas, destino, cache, queda=None):
    pontos = [p for l in linhas for p in l]
    lats = [p[0] for p in pontos]
    lons = [p[1] for p in pontos]

    # Zoom em que o percurso, com folga, cabe na largura pedida.
    z = 17
    while z > 10:
        x0, y0 = mercator(max(lats), min(lons), z)
        x1, y1 = mercator(min(lats), max(lons), z)
        if max(x1 - x0, y1 - y0) * (1 + 2 * MARGEM) <= LARGURA_ALVO:
            break
        z -= 1

    x0, y0 = mercator(max(lats), min(lons), z)
    x1, y1 = mercator(min(lats), max(lons), z)
    folga = max(x1 - x0, y1 - y0) * MARGEM
    folga = max(folga, 40)
    # Quadrado em volta do percurso, para todo cartão ter a mesma proporção.
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    lado = max(x1 - x0, y1 - y0) + 2 * folga
    esq, topo = cx - lado / 2, cy - lado / 2

    tx0, ty0 = int(esq // TILE), int(topo // TILE)
    tx1, ty1 = int((esq + lado) // TILE), int((topo + lado) // TILE)

    tela = Image.new("RGB", ((tx1 - tx0 + 1) * TILE, (ty1 - ty0 + 1) * TILE))
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1):
            tela.paste(baixar_tile(z, tx, ty, cache),
                       ((tx - tx0) * TILE, (ty - ty0) * TILE))

    dx, dy = esq - tx0 * TILE, topo - ty0 * TILE
    tela = tela.crop((int(dx), int(dy), int(dx + lado), int(dy + lado)))

    # Desenha em dobro e reduz: as bordas da linha saem lisas.
    E = 2
    grande = tela.resize((tela.width * E, tela.height * E), Image.LANCZOS)
    lapis = ImageDraw.Draw(grande)

    def para_tela(p):
        px, py = mercator(p[0], p[1], z)
        return ((px - esq) * E, (py - topo) * E)

    traco = max(3, round(lado / 190))
    for cor, largura in ((CONTORNO, (traco + 3) * E), (VERDE, traco * E)):
        for l in linhas:
            if len(l) < 2:
                continue
            lapis.line([para_tela(p) for p in l], fill=cor,
                       width=largura, joint="curve")

    # Só é marcado o que é ponto medido: a coordenada da cachoeira no
    # OpenStreetMap. As pontas da linha não são marcadas — numa rede com
    # bifurcação a ponta do encadeamento não é a ponta do caminho, e numa
    # trilha que se faz nos dois sentidos não há partida a apontar.
    if queda is not None:
        px, py = para_tela(queda)
        r = (traco + 5) * E
        lapis.ellipse((px - r, py - r, px + r, py + r), fill=PARTIDA_FORA)
        r2 = (traco + 1) * E
        lapis.ellipse((px - r2, py - r2, px + r2, py + r2), fill=CHEGADA_DENTRO)

    final = grande.resize((LARGURA_ALVO, LARGURA_ALVO), Image.LANCZOS)
    destino.parent.mkdir(parents=True, exist_ok=True)
    final.save(destino, "WEBP", quality=82, method=6)
    return z, destino.stat().st_size


def main():
    percursos = json.loads((ENTRADA / "percursos.json").read_text("utf-8"))
    geometria = json.loads((ENTRADA / "geometria.json").read_text("utf-8"))
    cache = {}
    falhou = False

    for p in percursos["percursos"]:
        linhas = []
        for via in p["vias_osm"]:
            g = geometria.get(str(via))
            if g is None:
                print(f"  {p['id']}: falta a geometria da via {via}")
                falhou = True
                break
            linhas.append([(n["lat"], n["lon"]) for n in g["geometry"]])
        else:
            linhas = juntar(linhas)
            q = p.get("queda")
            z, peso = desenhar(linhas, SAIDA / f"{p['id']}.webp", cache,
                               tuple(q) if q else None)
            print(f"  {p['id']:<28} {extensao_km(linhas):5.2f} km  "
                  f"zoom {z}  {peso / 1024:.0f} kB")

    return 1 if falhou else 0


if __name__ == "__main__":
    sys.exit(main())
