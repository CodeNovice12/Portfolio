"""Gera as texturas do livro: couro, mesa de carvalho e papel.

Uso: python3 scripts/textures.py [couro] [madeira] [papel]
Precisa de numpy e pillow. A semente é fixa: cada textura, gerada sozinha, sai sempre igual.
"""

import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

R = np.random.default_rng(11)


def up(a, w, h):
    """Amplia uma grade pequena com suavização."""
    return np.asarray(Image.fromarray(a.astype("f4")).resize((w, h), Image.BICUBIC))


def noise(w, h, sx, sy, o=4, wrap=False):
    """Ruído em camadas: manchas de tamanho sx por sy, com detalhes cada vez menores."""

    t = np.zeros((h, w))
    amp = 1
    s = 0
    for k in range(o):
        gw = max(2, int(w / sx * 2**k))
        gh = max(2, int(h / sy * 2**k))
        g = R.random((gh, gw))
        if wrap:
            g = np.pad(g, 2, mode="wrap")
            px, py = 2 * w / gw, 2 * h / gh
            b = up(g, int(round(w + 2 * px)), int(round(h + 2 * py)))
            y, x = int(round(py)), int(round(px))
            b = b[y : y + h, x : x + w]
        else:
            b = up(g, w, h)
        t += b * amp
        s += amp
        amp *= 0.5
    t /= s
    return (t - t.min()) / (t.max() - t.min())


def blur(a, r):
    """Desfoque gaussiano."""

    return (
        np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype("u1")).filter(ImageFilter.GaussianBlur(r)))
        / 255.0
    )


def light(h, k, dx=-0.7, dy=-0.35):
    """Luz e sombra a partir de um mapa de relevo."""

    gy, gx = np.gradient(h)
    return 1 + k * (gx * dx + gy * dy) * -1


def save(rgb, p, q):
    """Grava em WebP."""
    Image.fromarray((np.clip(rgb, 0, 1) * 255).astype("u1")).save(p, quality=q, method=6)


def mix(a, b, t):
    """Mistura duas cores ponto a ponto."""
    return a * (1 - t[..., None]) + b * t[..., None]


C = lambda h: np.array([int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)])
D = str(Path(__file__).resolve().parent.parent / "src/assets/texturas") + "/"


def worley(w, h, n):
    """Células irregulares: o grão do couro."""

    # células de grão: distância à 1ª e 2ª sementes, por blocos
    gx, gy = int(w / n), int(h / n)
    px = (np.arange(gx) + R.random((gy, gx))) * n
    py = (np.arange(gy)[:, None] + R.random((gy, gx))) * n
    Y, X = np.mgrid[0:h, 0:w]
    cx = np.minimum(X // n, gx - 1).astype(int)
    cy = np.minimum(Y // n, gy - 1).astype(int)
    d1 = np.full((h, w), 1e9)
    d2 = d1.copy()
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            i = np.clip(cy + a, 0, gy - 1)
            j = np.clip(cx + b, 0, gx - 1)
            d = np.hypot(X - px[i, j], Y - py[i, j])
            d2 = np.where(d < d1, d1, np.minimum(d2, np.where(d > d1, d, 1e9)))
            d1 = np.minimum(d, d1)
    return np.clip((d2 - d1) / n, 0, 1)


def couro():
    """Couro gasto: grão, riscos, manchas e bordas puídas."""

    w, h = 880, 1190
    cel = blur(np.clip(worley(w, h, 9) * 2.2, 0, 1), 1.0)
    big = noise(w, h, 260, 260, 5)
    mid = noise(w, h, 60, 60, 4)
    H = cel * 0.9 + noise(w, h, 5, 5, 2) * 0.4
    # riscos
    im = Image.new("L", (w, h))
    d = ImageDraw.Draw(im)
    for _ in range(70):
        x, y = R.random() * w, R.random() * h
        a = R.normal(0.6, 0.7)
        L = R.integers(20, 190)
        pts = [
            (x + np.cos(a) * L * t + R.normal(0, 1.5), y + np.sin(a) * L * t + R.normal(0, 1.5))
            for t in np.linspace(0, 1, 7)
        ]
        d.line(pts, fill=int(R.integers(60, 190)), width=1)
    sc = blur(np.asarray(im) / 255.0, 0.7)
    # vincos
    H -= sc * 1.2
    base = mix(C("2f170c"), C("663519"), np.clip(big * 1.25 - 0.1, 0, 1))
    base = mix(base, C("241008"), np.clip((mid - 0.5) * 1.5, 0, 0.38))
    # manchas escuras redondas
    Y, X = np.mgrid[0:h, 0:w]
    for _ in range(9):
        cx, cy, r = R.random() * w, R.random() * h, R.integers(25, 110)
        dd = np.hypot(X - cx, (Y - cy) * R.uniform(0.8, 1.3)) + (mid - 0.5) * r
        base = mix(base, C("1c0c06"), np.clip(1 - dd / r, 0, 1) ** 0.7 * R.uniform(0.15, 0.45))
    base = mix(base, C("a5683a"), np.clip(sc * 0.75, 0, 0.6))
    # puído: bordas e cantos clareiam
    e = np.minimum(np.minimum(X, w - X), np.minimum(Y, h - Y))
    cor = np.minimum(np.hypot(np.minimum(X, w - X), np.minimum(Y, h - Y)), 200)
    wear = np.clip(1 - e / (6 + 20 * mid), 0, 1) * 0.75 + np.clip(1 - cor / (50 + 120 * mid), 0, 1) * 0.8
    n = noise(w, h, 14, 14, 3)
    base = mix(base, C("9c6a3e"), np.clip(wear * (n * 1.6 - 0.45), 0, 0.7))
    base = base * (0.72 + 0.28 * np.clip(e / 90, 0, 1))[..., None] ** (0.6)
    save(base * light(H, 0.9)[..., None] * 1.02, D + "couro.webp", 80)


def madeira():
    """Cinco tábuas de carvalho, com veios e nós."""

    w, h = 1800, 1125
    out = np.zeros((h, w, 3))
    n = 5
    ph = h // n
    for i in range(n):
        big = noise(w, ph, 900, 120, 3)
        warp = noise(w, ph, 700, 90, 3) * 9
        Y, X = np.mgrid[0:ph, 0:w].astype(float)
        # nós
        for _ in range(R.integers(0, 3)):
            kx, ky = R.random() * w, R.random() * ph
            g = np.exp(-(((X - kx) / 90) ** 2 + ((Y - ky) / 26) ** 2))
            warp += g * 5
        ring = 0.5 + 0.5 * np.sin((Y / ph * 7 + warp) * 2 * np.pi * 0.8)
        fib = noise(w, ph, 260, 2.2, 2)
        por = noise(w, ph, 60, 1.6, 1)
        t = np.clip(ring**2 * 0.35 + fib * 0.5 + big * 0.35 - 0.15, 0, 1)
        c = mix(C("25130a"), C("6d4322"), t) * R.uniform(0.82, 1.08)
        c = mix(c, C("120804"), np.clip((por - 0.72) * 3, 0, 0.7))
        e = np.minimum(Y, ph - Y)
        c = c * (np.clip(e / 5, 0, 1) * 0.75 + 0.25)[..., None]
        c = np.where(((Y > 4) & (Y < 7))[..., None], c * 1.25, c)
        out[i * ph : (i + 1) * ph] = c * light(fib * 0.8 + ring * 0.2, 0.7, 0, -1)[..., None]
    save(out, D + "mesa.webp", 72)


def papel():
    """Papel artesanal que se repete sem emenda: relevo, fibras e trama."""

    w = h = 560
    f = noise(w, h, 5, 5, 3, True)
    b = noise(w, h, 190, 190, 3, True)
    im = Image.new("L", (w * 3, h * 3))
    d = ImageDraw.Draw(im)
    for _ in range(420):
        x, y = R.random() * w, R.random() * h
        a = R.random() * 6.3
        L = R.integers(5, 26)
        k = R.normal(0, 0.05)
        p = []
        for t in range(L):
            x += np.cos(a)
            y += np.sin(a)
            a += k
            p.append((x, y))
        v = int(R.integers(60, 200))
        for ox in (0, w, 2 * w):
            for oy in (0, h, 2 * h):
                d.line([(q[0] + ox, q[1] + oy) for q in p], fill=v)
    fib = (np.asarray(im.filter(ImageFilter.GaussianBlur(0.6))) / 255.0)[h : 2 * h, w : 2 * w]
    Y, X = np.mgrid[0:h, 0:w]
    tela = 0.5 + 0.25 * np.sin(X * 2 * np.pi / 3.5) + 0.25 * np.sin(Y * 2 * np.pi / 3.5)  # trama do tecido
    H = f * 1.0 + fib * 1.1 + tela * 0.34
    base = mix(C("ebdab0"), C("efe1bb"), b)
    base = mix(base, C("c9ab6d"), fib * 0.28)
    save(base * light(H, 0.3)[..., None], D + "papel.webp", 84)


TEXTURAS = {"couro": couro, "madeira": madeira, "papel": papel}
for nome in sys.argv[1:] or TEXTURAS:
    R = np.random.default_rng(11)
    TEXTURAS[nome]()
