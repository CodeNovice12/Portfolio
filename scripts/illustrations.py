"""Desenha as ilustrações a nanquim em SVG.

Uso: python3 scripts/illustrations.py
O tremor do traço vem de um filtro dentro de cada arquivo. As coordenadas são do viewBox:
420x150 nas aberturas de capítulo, 300x210 nos projetos.
"""

import math
import random
from pathlib import Path

random.seed(4)
D = str(Path(__file__).resolve().parent.parent / "src/assets/ilustracoes") + "/"


def svg(n, w, h, b, wob=2.2):
    open(D + n + ".svg", "w").write(
        f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w * 2}" height="{h * 2}"><filter id="t" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="{wob}"/></filter><g filter="url(#t)" fill="none" stroke="#3b2110" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">{b}</g></svg>'''
    )


P = lambda d, **k: '<path d="%s"%s/>' % (d, "".join(f' {a.replace("_", "-")}="{v}"' for a, v in k.items()))
PAP = "#eddeb5"
F = lambda d, **k: P(d, fill=PAP, **k)
K = lambda d, **k: P(d, fill="#3b2110", **k)


def hatch(x, y, w, h, n, dx=6, **k):  # hachuras inclinadas num retângulo
    return P(
        "".join(
            f"M{x + w * i / n + random.uniform(-1, 1):.1f} {y + random.uniform(0, 2):.1f}l{-dx + random.uniform(-1, 1):.1f} {h * random.uniform(0.8, 1):.1f}"
            for i in range(n + 1)
        ),
        stroke_width=0.8,
        **k,
    )


def T(x, y, s, sz=11, a="middle"):
    return f'<text x="{x}" y="{y}" font-family="Georgia,serif" font-size="{sz}" fill="#3b2110" stroke="none" text-anchor="{a}">{s}</text>'


C = lambda x, y, r, **k: (
    f'<circle cx="{x}" cy="{y}" r="{r}"'
    + "".join(f' {a.replace("_", "-")}="{v}"' for a, v in k.items())
    + "/>"
)
R = lambda x, y, w, h, **k: (
    f'<rect x="{x}" y="{y}" width="{w}" height="{h}"'
    + "".join(f' {a.replace("_", "-")}="{v}"' for a, v in k.items())
    + "/>"
)


def rays(x, y, a, b, n, s=0, e=360):
    return P(
        "".join(
            f"M{x + a * math.cos(t):.1f} {y + a * math.sin(t):.1f}L{x + c * math.cos(t):.1f} {y + c * math.sin(t):.1f}"
            for i in range(n)
            for t in [math.radians(s + (e - s) * i / n)]
            for c in [b if i % 2 else (a + b) / 2 + 3]
        ),
        stroke_width=1,
    )


def tree(x, y, s):
    return (
        P(f"M{x} {y}v{-8 * s}")
        + F(
            f"M{x} {y - 30 * s}q{-9 * s} {14 * s} {-8 * s} {22 * s}q{8 * s} {4 * s} {16 * s} 0q{1 * s} {-8 * s} {-8 * s} {-22 * s}z"
        )
        + hatch(x + 2 * s, y - 20 * s, 6 * s, 11 * s, 3, 3)
    )


W = 420
H = 150
# caminho até o castelo
castle = (
    F(
        "M196 78V48h-3v-8h6v4h5v-4h6v4h5v-4h6v8h-3v12h14V34h-3v-9h6v4h6v-4h6v4h6v-4h6v9h-3v26h14V48h-3v-8h6v4h5v-4h6v4h5v-4h6v8h-3v30z"
    )
    + K("M233 78v-9q6-8 12 0v9z")
    + K("M205 58v6M238 42v7M276 58v6", stroke_width=2.6)
    + P("M239 25V8l13 4-13 5")
    + hatch(212, 52, 4, 22, 3, 3)
    + hatch(252, 38, 4, 20, 3, 3)
    + hatch(282, 52, 4, 22, 3, 3)
)
svg(
    "caminho",
    W,
    H,
    rays(330, 52, 20, 36, 22)
    + C(330, 52, 16, fill=PAP)
    + castle
    + F("M0 118Q60 84 120 100Q180 66 240 78Q310 70 350 98Q390 88 420 104V150H0z", stroke="none")
    + P("M0 118Q60 84 120 100M108 98Q180 66 240 78Q310 70 356 100M340 98Q390 86 420 104")
    + P(
        "M232 78Q262 92 226 102Q170 114 210 126Q250 136 190 149M246 78Q284 94 250 106Q214 116 252 126Q290 138 250 149"
    )
    + tree(60, 112, 0.9)
    + tree(82, 108, 1.1)
    + tree(330, 108, 1)
    + tree(376, 112, 1.2)
    + tree(396, 116, 0.9)
    + hatch(130, 98, 40, 14, 9)
    + hatch(290, 92, 34, 14, 8)
    + P("M60 40q6-7 12 0q6-7 12 0M96 28q5-6 10 0q5-6 10 0M20 58q5-6 10 0q5-6 10 0"),
)
# livro aberto com pena
svg(
    "livro",
    W,
    H,
    rays(210, 96, 72, 92, 26, 185, 355)
    + F("M210 60Q160 34 104 50V122Q160 108 210 130Q260 108 316 122V50Q260 34 210 60z")
    + P("M210 60V130M104 122l-6 6q56-12 112 10q56-22 112-10l-6-6M98 128V56l6-4M322 128V56l-6-4")
    + P(
        "".join(f"M{118} {y}q38-9 78 7M{224} {y + 7}q38-16 78-7" for y in range(62, 112, 9)), stroke_width=0.9
    )
    + K("M282 92l6-14Q306 22 348 6Q344 48 300 78l-14 14z", stroke_width=0.8)
    + P("M290 78Q314 44 344 12", stroke=PAP, stroke_width=1)
    + P("M282 92l-6 14"),
)
# ferramentas: martelo, bigorna, pena, tinteiro
svg(
    "ferramentas",
    W,
    H,
    F("M130 78h110q18 0 26-10v22q-26 6-44 12v14l18 14H152l18-14v-14q-34-6-40-24z")
    + hatch(176, 98, 40, 16, 10)
    + hatch(160, 82, 80, 7, 18, 3)
    + F("M118 130h154v12H118z")
    + hatch(124, 131, 146, 9, 26, 3)
    + '<g transform="rotate(-32 190 50)">'
    + F("M152 46h92v8h-92z")
    + F("M136 34h22v32h-22z")
    + hatch(142, 36, 14, 28, 5, 2)
    + "</g>"
    + P("M206 70l-8-12M218 70l2-14M230 72l10-10")
    + F("M318 112h44v26q-22 8-44 0zM324 104h32v8h-32z")
    + K("M322 122q18 6 36 0v14q-18 6-36 0z")
    + F("M338 104Q336 52 372 14Q388 48 346 100z")
    + P("M341 104Q350 58 370 20M352 78l14-10M348 88l12-7M356 66l14-12M350 70l-6-10M356 56l-6-9")
    + '<g transform="rotate(20 70 90)">'
    + F("M64 40h12v84h-12z")
    + F("M70 124l-6 0 6 18 6-18z")
    + P("M64 52h12M64 58h12")
    + hatch(70, 62, 5, 56, 8, 3)
    + "</g>"
    + F("M28 134l58-6 2 9-58 6z"),
)


# bússola
def star(cx, cy, r, q, off=0):
    o = ""
    for i in range(4):
        a = math.radians(90 * i + off)
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        l = math.radians(90 * i + off + 45)
        m = math.radians(90 * i + off - 45)
        o += F(f"M{cx} {cy}L{cx + q * math.cos(l):.1f} {cy + q * math.sin(l):.1f}L{x:.1f} {y:.1f}z") + K(
            f"M{cx} {cy}L{cx + q * math.cos(m):.1f} {cy + q * math.sin(m):.1f}L{x:.1f} {y:.1f}z",
            stroke_width=0.6,
        )
    return o


svg(
    "bussola",
    W,
    H,
    C(210, 78, 58)
    + C(210, 78, 53, stroke_width=0.8)
    + rays(210, 78, 53, 58, 72)
    + star(210, 78, 40, 9, 45)
    + star(210, 78, 62, 13)
    + C(210, 78, 5, fill=PAP)
    + T(210, 12, "N", 14)
    + P("M14 112q30-26 56-8q20-34 48-12M20 130q40-16 88 0M302 60q26-22 44 0q26-14 60 4M312 84q40-12 90 0")
    + P("M30 70l12-20 12 20M46 58l10-16 14 24", fill=PAP)
    + hatch(50, 54, 14, 12, 4, 3)
    + P("M70 104q26-8 50 6M300 108Q330 128 396 110", stroke_dasharray="2 6", stroke_width=2.4)
    + P("M392 102l12 12M404 102l-12 12", stroke_width=2.6),
)
# navio
waves = "".join(
    P("".join(f"M{x + o} {y}q10-9 20 0" for x in range(20, 400, 26)), stroke_width=1.1)
    for y, o in ((126, 0), (136, 12), (146, 2))
)
svg(
    "navio",
    W,
    H,
    F("M140 98q6 20 26 26h96q26-8 34-34l-30 6H154z")
    + P("M150 106h132M156 114h118")
    + P("M178 96V14M222 96V6M262 94V24")
    + F(
        "M154 30q26-8 48 0q8 22 0 42q-24-7-48 0q8-20 0-42zM196 20q28-8 54 0q9 30 0 60q-26-8-54 0q9-28 0-60zM246 36q18-6 34 0q6 18 0 38q-18-6-34 0q6-18 0-38z"
    )
    + hatch(190, 34, 9, 34, 5, 3)
    + hatch(238, 24, 9, 48, 5, 3)
    + hatch(272, 40, 6, 28, 4, 3)
    + P("M178 14l14-4-14-4M222 6l16-4-16-3M140 98L112 78l40 6")
    + waves
    + C(346, 40, 14)
    + rays(346, 40, 18, 28, 16)
    + P("M60 44q14-14 28-4q12-12 26 0q14 0 12 12H56q-6-6 4-8z", fill=PAP)
    + P("M70 66h40M64 72h30", stroke_width=0.8),
)


# escudos
def sh(x, y, s, inn):
    return (
        f'<g transform="translate({x} {y}) scale({s})">'
        + F("M-34-40Q0-30 34-40V4Q30 34 0 50Q-30 34-34 4z")
        + P("M-28-33Q0-24 28-33V4Q24 28 0 42Q-24 28-28 4z", stroke_width=0.8)
        + inn
        + "</g>"
    )


svg(
    "escudos",
    W,
    H,
    P("M150 12L270 140M270 12L150 140", stroke_width=3)
    + P("M142 22l16-14M278 22l-16-14")
    + sh(
        120,
        80,
        1,
        hatch(-24, -28, 46, 20, 14, 3) + P("M-28-4H28") + P("M-12 8l12 14 12-14M-12 18l12 14 12-14"),
    )
    + sh(300, 80, 1, P("M0-28V40M-28 0H28") + hatch(4, -26, 20, 22, 7, 3) + hatch(-22, 4, 20, 22, 7, 3))
    + sh(210, 74, 1.25, star(0, 0, 24, 6) + star(0, 0, 14, 5, 45))
    + F("M76 120q134 22 268 0l-13 8 13 9q-134 20-268 0l13-9z"),
)
# pergaminho
svg(
    "pergaminho",
    W,
    H,
    F("M112 26h196v92H112z", stroke="none")
    + P("M112 34V112M308 34V112")
    + F("M100 18h220q12 0 12 9t-12 9H100q-12 0-12-9t12-9zM100 110h220q12 0 12 9t-12 9H100q-12 0-12-9t12-9z")
    + C(100, 27, 4)
    + C(320, 27, 4)
    + C(100, 119, 4)
    + C(320, 119, 4)
    + hatch(112, 29, 200, 6, 34, 3)
    + hatch(112, 121, 200, 6, 34, 3)
    + P(
        "".join(f"M130 {y}q{40} -3 {80} 0t{78 if y < 90 else 20} 0" for y in range(50, 100, 10)),
        stroke_width=1,
    )
    + K("M262 98q-4 32 4 40l8-10 10 8q0-26-4-40z")
    + C(270, 98, 15, fill=PAP)
    + C(270, 98, 11)
    + star(270, 98, 9, 3),
)
# vela
svg(
    "vela",
    W,
    H,
    rays(210, 34, 24, 50, 24)
    + F("M210 14q13 18 0 32q-13-14 0-32z")
    + P("M210 46v8")
    + F("M192 56q18-6 36 0v62h-36z")
    + P("M192 60q4 14 8 0q3 22 8 2q4 10 8-2")
    + hatch(218, 64, 9, 48, 8, 3)
    + F("M160 118q50-14 100 0q-8 18-50 18t-50-18z")
    + P("M260 118q26-8 22 8q-8 10-28 2")
    + hatch(176, 122, 70, 10, 16, 4)
    + F("M92 126h60v12H92zM98 114h50v12H98z")
    + P("M100 120h44M96 132h52")
    + F("M280 128h62v10h-62z")
    + hatch(284, 129, 56, 7, 14, 3),
)
# ---- diagramas de projeto (300x210)
w, h = 300, 210


def box(x, y, bw, bh, t=None, sz=10):
    return F(f"M{x - bw / 2} {y - bh / 2}h{bw}v{bh}h{-bw}z") + (
        T(x, y + sz * 0.35, t, sz)
        if t
        else P(f"M{x - bw / 2 + 6} {y - 3}h{bw - 12}M{x - bw / 2 + 6} {y + 4}h{bw - 20}", stroke_width=0.9)
    )


b = P(
    "M150 40V66M52 90V66H248V90M150 66V90M52 112V132M28 150V132H84V150M150 112V150M248 112V132M216 150V132H272V150"
)
b += F("M112 14h76v28h-76z") + C(126, 27, 6) + P("M117 38q9-9 18 0M142 24h38M142 32h26", stroke_width=1)
for x in (52, 150, 248):
    b += box(x, 101, 60, 24)
for x in (28, 84, 150, 216, 272):
    b += box(x, 162, 42, 22)
b += C(150, 190, 8, fill=PAP) + P("M150 186v8M146 190h8M150 173v9") + hatch(116, 43, 70, 5, 16, 3)
svg("organograma", w, h, b, 1.6)
b = F("M62 14h176l12 16H50z") + hatch(62, 16, 176, 12, 30, 3) + T(150, 50, "palco", 11)
for r, (n, y) in enumerate(((7, 64), (8, 88), (9, 112))):
    for i in range(n):
        x = 150 + (i - (n - 1) / 2) * 25
        yy = y + abs(i - (n - 1) / 2) ** 2 * 0.5
        hit = r == 1 and i == 4
        b += (K if hit else F)(f"M{x - 8:.1f} {yy:.1f}q8-6 16 0v11h-16z") + P(
            f"M{x - 10:.1f} {yy + 7:.1f}v8h20v-8"
        )
b += (
    F("M88 146h124v50H88z")
    + P("M172 146v50", stroke_dasharray="2 4")
    + T(130, 166, "INGRESSO", 11)
    + P("M98 176h62M98 184h40", stroke_width=0.9)
)
for i in range(6):
    for j in range(6):
        if i in (0, 5) or j in (0, 5) or random.random() < 0.45:
            b += K(f"M{178 + i * 4.8:.1f} {157 + j * 4.8:.1f}h3.4v3.4h-3.4z", stroke_width=0.3)
svg("ingressos", w, h, b, 1.4)
pts = [(60, 50), (120, 28), (190, 46), (250, 34), (262, 96), (236, 150), (170, 172), (96, 168), (44, 130)]
b = P("M10 90q50-24 90 6q50 30 100-4q40-20 92 8M8 98q50-24 92 6q50 30 100-4q40-20 92 8", stroke_width=0.8)
b += P(
    "M150 104L60 50L120 28L190 46z M150 104L250 34L262 96L236 150z M150 104L170 172L96 168L44 130z",
    stroke_width=1.7,
    stroke_dasharray="5 5",
)
b += F("M126 94l24-18 24 18v26h-48z") + K("M142 120v-14h16v14z") + hatch(128, 86, 20, 7, 5, 3)
for x, y in pts:
    b += F(f"M{x} {y + 7}q-11-13-8-20q8-9 16 0q3 7-8 20z") + C(x, y - 9, 3)
b += (
    F("M196 118h34v22h-34zM230 124h10l7 8v8h-17z")
    + C(205, 142, 5, fill=PAP)
    + C(238, 142, 5, fill=PAP)
    + hatch(200, 121, 28, 16, 8, 3)
)
b += (
    tree(24, 64, 0.6)
    + tree(34, 68, 0.7)
    + tree(284, 190, 0.8)
    + tree(272, 194, 0.6)
    + P("M14 186l14-20 14 20M30 176l9-12 16 22")
)
svg("rotas", w, h, b, 1.6)
# encomendas: calendário com um dia marcado e um bolo
b = F("M26 34h132v136H26z") + K("M26 34h132v22H26z") + P("M52 26v16M92 26v16M132 26v16", stroke_width=3)
for i in range(5):
    for j in range(4):
        b += P(f"M{34 + i * 24} {66 + j * 25}h18v17h-18z", stroke_width=0.8)
b += P("M108 118l6 8 14-20", stroke_width=3) + C(117, 116, 15, stroke_width=1.6)
b += (
    F("M182 128h92v42h-92z")
    + F("M196 96h64v32h-64z")
    + P("M182 138q8 12 15 0q8 12 16 0q8 12 15 0q8 12 16 0q8 12 15 0q8 12 15 0")
    + P("M196 104q8 10 16 0q8 10 16 0q8 10 16 0q8 10 16 0")
    + F("M172 170h112q-6 12-24 12h-64q-18 0-24-12z")
    + F("M216 92q12-16 24 0q-2 6-12 6t-12-6z")
    + P("M228 84q2-10 10-12")
    + hatch(256, 142, 16, 24, 5, 3)
    + hatch(248, 110, 10, 16, 4, 3)
)
svg("encomendas", w, h, b, 1.5)
