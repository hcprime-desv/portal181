"""Marca d'água "Criado por IA" nas imagens da CARGA DE TESTE do Portal 181.

Uso: python scripts/marca-dagua-ia.py <pasta com as imagens geradas por IA>
Grava em public/images/carga/<nome>.jpg (retratos 600x750, cenas 1200x675) e as "secao-<x>" em public/images/secoes/<x>.jpg
(1920x640, fundo do cabeçalho das páginas), com o selo "Criado por IA" no canto inferior direito. As imagens são FICTÍCIAS (pessoas que não existem, cenas genéricas) — usadas só pela carga de teste.
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont, ImageOps

ORIGEM = sys.argv[1]
PUBLICO = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "images")
DESTINO = os.path.join(PUBLICO, "carga")
SECOES = os.path.join(PUBLICO, "secoes")
os.makedirs(DESTINO, exist_ok=True)
os.makedirs(SECOES, exist_ok=True)


def fonte(tam):
    for f in ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(f):
            return ImageFont.truetype(f, tam)
    return ImageFont.load_default()


def selo(im: Image.Image) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    tam = max(14, int(min(w, h) * 0.045))
    f = fonte(tam)
    texto = "Criado por IA"
    bx = f.getbbox(texto)
    tw, th = bx[2] - bx[0], bx[3] - bx[1]
    px, py = int(tam * 0.7), int(tam * 0.45)
    m = int(min(w, h) * 0.03)
    x1, y1 = w - m, h - m
    x0, y0 = x1 - tw - 2 * px, y1 - th - 2 * py
    camada = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    d.rounded_rectangle([x0, y0, x1, y1], radius=int(tam * 0.5), fill=(8, 20, 45, 170), outline=(255, 255, 255, 120), width=max(1, tam // 12))
    d.text((x0 + px - bx[0], y0 + py - bx[1]), texto, font=f, fill=(255, 255, 255, 235))
    return Image.alpha_composite(im, camada).convert("RGB")


feitos = 0
for arq in sorted(os.listdir(ORIGEM)):
    if not arq.lower().endswith((".jpg", ".jpeg", ".png")) or arq.startswith("teste"):
        continue
    nome = os.path.splitext(arq)[0]
    im = Image.open(os.path.join(ORIGEM, arq)).convert("RGB")
    # tira a faixa de baixo, onde o gerador gratuito põe o logo dele (canto inferior direito)
    im = im.crop((0, 0, im.width, im.height - max(48, int(im.height * 0.07))))
    if nome.startswith("secao-"):
        alvo, pasta, nome = (1920, 640), SECOES, nome[len("secao-"):]
    else:
        alvo, pasta = ((1200, 675) if nome.startswith("noticia") else (600, 750)), DESTINO
    im = ImageOps.fit(im, alvo, Image.LANCZOS, centering=(0.5, 0.45))
    selo(im).save(os.path.join(pasta, nome + ".jpg"), quality=84, optimize=True)
    feitos += 1
    print("ok", nome)
print(f"{feitos} imagens em {DESTINO}")
