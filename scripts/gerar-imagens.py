#!/usr/bin/env python3
# Extrai as ilustrações dos mockups em /referencias e gera os assets do site (RNCWEB).
# Uso: python3 scripts/gerar-imagens.py [caminho/EDSR_x2.pb]
# Sem o modelo EDSR cai pro Lanczos — funciona, só fica um pouco mais mole no retina.
import sys, os
import numpy as np
import cv2
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(RAIZ, 'referencias')
SAIDA = os.path.join(RAIZ, 'src', 'assets', 'img')
os.makedirs(SAIDA, exist_ok=True)
E = 2

modelo = sys.argv[1] if len(sys.argv) > 1 else None
sr = None
if modelo and os.path.exists(modelo):
    sr = cv2.dnn_superres.DnnSuperResImpl_create()
    sr.readModel(modelo)
    sr.setModel('edsr', 2)


def ampliar(img, fino=True):
    if fino and sr is not None:
        return sr.upsample(img)
    out = cv2.resize(img, None, fx=E, fy=E, interpolation=cv2.INTER_LANCZOS4)
    borrado = cv2.GaussianBlur(out, (0, 0), 1.2)
    return cv2.addWeighted(out, 1.5, borrado, -0.5, 0)


def com_alfa(img):
    # preto vira transparente: alfa = canal mais forte, cor desmultiplicada. Assim a arte compõe
    # sobre qualquer fundo sem depender de mix-blend-mode (que quebra dentro de stacking context)
    f = np.clip(img.astype(np.float32), 0, 255)
    m = f.max(axis=2, keepdims=True)
    cor = np.where(m > 0, f * 255 / np.maximum(m, 1), 0)
    a = np.clip((m - 7) * 255 / 248, 0, 255)  # corta o ruído de fundo, senão o webp incha
    return np.concatenate([cor * (a > 0), a], axis=2)


def salvar(nome, img, q=84, alfa=False):
    if alfa:
        img = com_alfa(img)
    rgb = np.clip(img, 0, 255).astype(np.uint8)
    rgb = rgb[..., [2, 1, 0, 3]] if rgb.shape[2] == 4 else rgb[..., ::-1]
    Image.fromarray(rgb).save(os.path.join(SAIDA, nome + '.webp'), 'WEBP', quality=q, alpha_quality=72, method=6)


def suave(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def elipse(h, w, cx, cy, rx, ry, f):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)
    return suave((1 - d) * min(rx, ry) / f)


def retangulo_suave(h, w, f):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = np.minimum(x, w - 1 - x)
    dy = np.minimum(y, h - 1 - y)
    return suave(np.minimum(dx, dy) / f)


def fundo_liso(img):
    h, w = img.shape[:2]
    p = cv2.resize(img, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    p = cv2.erode(p, np.ones((7, 7), np.uint8))
    p = cv2.GaussianBlur(p, (0, 0), 4)
    return p, cv2.resize(p, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32)


def mediana_borda(c):
    b = np.concatenate([c[:3].reshape(-1, 3), c[-3:].reshape(-1, 3), c[:, :3].reshape(-1, 3), c[:, -3:].reshape(-1, 3)])
    return np.median(b, axis=0)


def objeto(img, nome, r, elip=None, zeros=(), arred=None):
    x0, y0, x1, y1 = r
    c = img[y0:y1, x0:x1]
    base = mediana_borda(c.astype(np.float32))
    g = ampliar(c).astype(np.float32)
    h, w = g.shape[:2]
    if elip:
        cx, cy, rx, ry, f = elip
        m = elipse(h, w, (cx - x0) * E, (cy - y0) * E, rx * E, ry * E, f * E)
    else:
        m = retangulo_suave(h, w, (arred or 8) * E)
    for zx0, zy0, zx1, zy1 in zeros:
        m[max(0, (zy0 - y0) * E):max(0, (zy1 - y0) * E), max(0, (zx0 - x0) * E):max(0, (zx1 - x0) * E)] = 0
    m = cv2.GaussianBlur(m, (0, 0), 1.5)
    salvar(nome, np.clip(g - base, 0, None) * m[..., None], alfa=True)


def faixa(img, liso, nome, y0, y1, zeros=(), buracos=()):
    c = img[y0:y1].astype(np.float32)
    h, w = c.shape[:2]
    m = np.ones((h, w), np.float32)
    for zx0, zy0, zx1, zy1 in zeros:
        m[max(0, zy0 - y0):max(0, zy1 - y0), zx0:zx1] = 0
    m = cv2.GaussianBlur(m, (0, 0), 5)
    m = np.minimum(m, retangulo_suave(h, w, 10))
    for cx, cy, rx, ry, f in buracos:
        m *= 1 - elipse(h, w, cx, cy - y0, rx, ry, f)
    d = np.clip(c - liso[y0:y1] * 1.04, 0, None) * m[..., None]
    salvar(nome + '-1024', d, 80, alfa=True)
    salvar(nome, ampliar(d.astype(np.uint8), fino=False), 80, alfa=True)


def opaco(img, nome, r, pintar=()):
    x0, y0, x1, y1 = r
    c = img[y0:y1, x0:x1].copy()
    m = np.zeros(c.shape[:2], np.uint8)
    for zx0, zy0, zx1, zy1 in pintar:
        m[zy0 - y0:zy1 - y0, zx0 - x0:zx1 - x0] = 255
    c = cv2.inpaint(c, m, 9, cv2.INPAINT_TELEA)
    c = cv2.inpaint(c, m, 21, cv2.INPAINT_NS)
    salvar(nome, ampliar(c, fino=False), 82)


def pagina(arq):
    img = cv2.imread(os.path.join(REF, arq))
    pequeno, liso = fundo_liso(img)
    nome = 'fundo-' + arq.split('.')[0]
    salvar(nome, cv2.resize(pequeno, (64, 96), interpolation=cv2.INTER_AREA), 92)
    return img, liso


CUP_ROSA = (635, 197, 128, 158, 30)
TULIPA = (125, 980, 135, 85, 20)
CUP_ROMANCE = (718, 210, 130, 162, 28)
PRESENTE = (718, 190, 215, 160, 30)

img, liso = pagina('inicio.jpg')
objeto(img, 'cupula-rosa', (470, 40, 800, 355), CUP_ROSA)
objeto(img, 'buque-rosa', (405, 682, 640, 900), (520, 790, 118, 110, 20),
       zeros=[(405, 680, 478, 694), (575, 680, 640, 694), (405, 884, 505, 900), (535, 884, 640, 900)])
objeto(img, 'tulipa-rosa', (0, 905, 255, 1058), TULIPA)
faixa(img, liso, 'inicio-heroi', 0, 380,
      [(75, 0, 250, 52), (330, 8, 745, 48), (835, 5, 955, 50), (115, 85, 420, 310), (492, 320, 532, 388)], [CUP_ROSA])
faixa(img, liso, 'inicio-ocasioes', 380, 685, [(120, 378, 905, 455), (390, 462, 635, 538), (70, 538, 955, 672)])
faixa(img, liso, 'inicio-monte', 685, 905, [(55, 680, 970, 900)])
faixa(img, liso, 'inicio-historia', 905, 1062, [(285, 905, 525, 1055), (550, 930, 910, 1040)], [TULIPA])
faixa(img, liso, 'inicio-depoimentos', 1062, 1312,
      [(95, 1062, 930, 1145), (360, 1148, 665, 1190), (115, 1188, 910, 1288), (480, 1290, 545, 1310)])
faixa(img, liso, 'inicio-cta', 1312, 1435, [(185, 1322, 545, 1390), (600, 1325, 840, 1386)])

img, liso = pagina('romance.jpg')
objeto(img, 'cupula-romance', (560, 40, 880, 372), CUP_ROMANCE)
faixa(img, liso, 'romance-heroi', 0, 378,
      [(50, 0, 250, 55), (320, 8, 765, 50), (855, 5, 990, 52), (100, 80, 485, 355)], [CUP_ROMANCE])
faixa(img, liso, 'romance-mais', 1085, 1250, [(325, 1095, 715, 1168), (195, 1170, 885, 1225)])
opaco(img, 'banner-romance', (50, 1253, 975, 1356), [(280, 1262, 965, 1350)])
for i, (x, y) in enumerate([(52, 590), (372, 590), (685, 590), (52, 800), (372, 800), (685, 800)]):
    objeto(img, f'romance-{i + 1}', (x, y, x + 152, y + 152), arred=12)

img, liso = pagina('aniversario.jpg')
objeto(img, 'presente-lirios', (500, 35, 935, 345), PRESENTE)
objeto(img, 'buque-dourado', (688, 1192, 878, 1378), (783, 1285, 98, 96, 22))
faixa(img, liso, 'aniversario-heroi', 0, 340,
      [(105, 0, 285, 50), (335, 5, 765, 45), (800, 5, 920, 48), (120, 60, 460, 305)], [PRESENTE])
faixa(img, liso, 'aniversario-meio', 340, 1180,
      [(80, 342, 950, 428), (195, 425, 835, 520), (80, 512, 945, 552), (70, 555, 955, 1042),
       (405, 1045, 615, 1085), (80, 1095, 948, 1170)])
opaco(img, 'banner-aniversario', (78, 1195, 948, 1380), [(345, 1205, 655, 1368)])
for lin, (y, alt) in enumerate([(572, 140), (818, 128)]):
    for col, x in enumerate([92, 317, 537, 757]):
        objeto(img, f'aniversario-{lin * 4 + col + 1}', (x, y, x + 186, y + alt), arred=12,
               zeros=[(x + 158, y, x + 186, y + 26)])

print('ok', len(os.listdir(SAIDA)), 'arquivos')
