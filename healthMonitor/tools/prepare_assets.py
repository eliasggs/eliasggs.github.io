"""Prepara los assets del demo.

Los PNG del astronauta ya traen canal alfa; aca se recortan, se normaliza el
tamano de la cabeza entre poses (para que el cambio de animo no "salte") y se
exportan en webp + png. Tambien se genera el retrato circular del HUD.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = Path(__file__).resolve().parents[2] / "NSA"
OUT = Path(__file__).resolve().parents[1] / "assets" / "img"
OUT.mkdir(parents=True, exist_ok=True)

CANVAS = (900, 1700)
HEAD_TARGET = 148  # ancho de cabeza en px del canvas


def alpha_array(im):
    return np.asarray(im.getchannel("A"))


def head_metrics(im):
    """Devuelve (ancho_cabeza, centro_x_cabeza, top_cabeza) medido en el alfa."""
    a = alpha_array(im)
    top = im.getchannel("A").getbbox()[1]
    best = (0, 0)
    for y in range(top, min(im.height, top + 400)):
        xs = np.where(a[y] > 128)[0]
        if len(xs):
            w = int(xs.max() - xs.min())
            if w > best[0]:
                best = (w, (int(xs.min()) + int(xs.max())) // 2)
    return best[0], best[1], top


def normalize(name, target_h=1620):
    """Normaliza la figura completa (pies a coronilla) y la apoya abajo."""
    im = Image.open(SRC / name).convert("RGBA")
    im = im.crop(im.getchannel("A").getbbox())
    top = 0
    scale = target_h / im.height
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)

    # pies: centro del alpha en las ultimas filas
    a = alpha_array(im)
    rows = np.where(a.max(axis=1) > 128)[0]
    bottom = rows.max()
    xs = np.where(a[bottom - 8] > 128)[0]
    foot_cx = int(xs.mean()) if len(xs) else im.width // 2

    canvas = Image.new("RGBA", CANVAS, (0, 0, 0, 0))
    x = CANVAS[0] // 2 - foot_cx
    y = CANVAS[1] - 20 - im.height
    canvas.alpha_composite(im, (x, y))
    return canvas


def portrait_from(im, size=340):
    """Retrato circular: recorta alrededor de la cabeza."""
    a = alpha_array(im)
    top = int(np.where(a.max(axis=1) > 128)[0].min())
    cx = im.width // 2
    box_w = int(im.height * 0.24)
    box = (cx - box_w // 2, top - 22, cx + box_w // 2, top - 22 + box_w)
    face = im.crop(box)
    bg = Image.new("RGBA", face.size, (0, 0, 0, 0))
    # fondo tipo ficha del juego: degradado celeste
    grad = Image.new("RGBA", face.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(grad)
    for y in range(face.height):
        t = y / max(1, face.height - 1)
        d.line([(0, y), (face.width, y)], fill=(int(214 - 46 * t), int(229 - 40 * t), int(243 - 30 * t), 255))
    grad.alpha_composite(face)
    return grad.resize((size, size), Image.LANCZOS)


def main():
    room = Image.open(SRC / "Gemini_Generated_Image_ewtvu9ewtvu9ewtv.jpeg").convert("RGB")
    room = room.resize((1920, round(room.height * 1920 / room.width)), Image.LANCZOS)
    room.save(OUT / "room.jpg", quality=84, optimize=True, progressive=True)

    for src, dest in (("astronauta.png", "avatar-calm"), ("bostezo.png", "avatar-tired")):
        av = normalize(src)
        av.save(OUT / f"{dest}.png", optimize=True)
        av.save(OUT / f"{dest}.webp", quality=90, method=6)
        portrait_from(av).save(OUT / f"{dest}-portrait.webp", quality=90, method=6)
        print(src, "->", av.size)

    alert = Image.open(SRC / "EmergenciaEdited.png").convert("RGBA")
    alert.save(OUT / "alert-button.png", optimize=True)

    logb = Image.open(SRC / "logButton.png").convert("RGBA")
    logb.resize((256, 256), Image.LANCZOS).save(OUT / "log-button.png", optimize=True)
    print("OK ->", OUT)


if __name__ == "__main__":
    main()
