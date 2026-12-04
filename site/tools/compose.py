# Turns the Figma exports into the site's WebP pictures (run: python3 -I tools/compose.py <figma dir>).
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC = sys.argv[1]
OUT = 'img/work/'
GROUND = (225, 218, 215)      # --p-surface
GROUND_DARK = (54, 49, 45)    # --p-inv-surface
INK = (43, 38, 34)
GREEN = (15, 125, 69)


def load(name):
    return Image.open(f'{SRC}/{name}.webp').convert('RGBA')


def rounded(im, r):
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], r, fill=255)
    out = im.copy()
    out.putalpha(Image.composite(im.getchannel('A'), m, m))
    return out


def shadow_paste(canvas, im, xy, blur=28, alpha=60):
    sh = Image.new('RGBA', (im.size[0] + blur * 4, im.size[1] + blur * 4), (0, 0, 0, 0))
    a = im.getchannel('A').point(lambda v: v * alpha // 255)
    sh.paste((43, 38, 34, 255), (blur * 2, blur * 2), a)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(sh, (xy[0] - blur * 2, xy[1] - blur * 2 + 16))
    canvas.alpha_composite(im, xy)


def phone(name, width, crop_h=None):
    im = load(name)
    if crop_h:
        im = im.crop((0, 0, im.size[0], min(im.size[1], int(im.size[0] * crop_h))))
    h = round(im.size[1] * width / im.size[0])
    im = im.resize((width, h), Image.LANCZOS)
    return rounded(im, round(width * 0.11))


def row(names, size, phone_w, top, gap, ground=GROUND, crop_h=None, stagger=0):
    W, H = size
    c = Image.new('RGBA', size, ground + (255,))
    n = len(names)
    total = n * phone_w + (n - 1) * gap
    x = (W - total) // 2
    for i, nm in enumerate(names):
        p = phone(nm, phone_w, crop_h)
        y = top + (stagger if i % 2 else 0)
        shadow_paste(c, p, (x, y))
        x += phone_w + gap
    return c


def fit_on(im, size, pad, ground=GROUND, radius=24):
    W, H = size
    c = Image.new('RGBA', size, ground + (255,))
    s = min((W - 2 * pad) / im.size[0], (H - 2 * pad) / im.size[1])
    im = im.resize((round(im.size[0] * s), round(im.size[1] * s)), Image.LANCZOS)
    if radius:
        im = rounded(im, radius)
    shadow_paste(c, im, ((W - im.size[0]) // 2, (H - im.size[1]) // 2))
    return c


def save(im, name, q=80):
    im.convert('RGB').save(OUT + name + '.webp', quality=q, method=6)


# Hora
hh = Image.new('RGBA', (1256, 1480), GROUND + (255,))
pw = 440
for nm, x, y in [('hora-main', 8, 400), ('hora-hearing-everyone', 1256 - 8 - pw, 400), ('hora-focus-hearing', (1256 - pw) // 2, 240)]:
    shadow_paste(hh, phone(nm, pw), (x, y))
save(hh, 'hora-hero')
save(row(['hora-focus-hearing', 'hora-hearing-everyone'], (1200, 900), 380, 90, 56), 'hora-card')
save(row(['hora-presenter-identity', 'hora-presenter-mic-on', 'hora-presenter-test-mic'], (1200, 900), 300, 80, 40), 'hora-presenter')
save(row(['hora-gestures', 'hora-switch-output'], (1200, 900), 340, 80, 64), 'hora-gestures')
save(fit_on(load('hora-prototype-visitor'), (1200, 900), 48, radius=16), 'hora-research')
for nm in ['hora-permissions', 'hora-airpods', 'hora-hearing-everyone', 'hora-focus-hearing']:
    p = load(nm)
    p = p.resize((480, round(p.size[1] * 480 / p.size[0])), Image.LANCZOS)
    save(p, nm)

# Feelo
dash = Image.open(sys.argv[2]).convert('RGBA')
save(fit_on(dash, (1256, 1480), 40, radius=0), 'feelo-hero')
save(load('feelo-home').resize((1200, 900), Image.LANCZOS), 'feelo-card')
save(load('feelo-category').resize((1200, 900), Image.LANCZOS), 'feelo-components')
save(load('feelo-stickers').resize((1200, 900), Image.LANCZOS), 'feelo-stickers')
for nm in ['feelo-intro', 'feelo-activity', 'feelo-completion']:
    save(load(nm).resize((900, 675), Image.LANCZOS), nm)

# Recipe app
save(row(['recipe-home', 'recipe-recipe'], (1200, 900), 380, 90, 56, crop_h=2.2), 'recipe-card')
save(row(['recipe-home', 'recipe-bread', 'recipe-recipe', 'recipe-home-light'], (1200, 900), 250, 90, 28, crop_h=2.2, stagger=60), 'recipe-screens')
c = Image.new('RGBA', (1200, 900), GROUND + (255,))
card = load('recipe-card'); card = card.resize((round(card.size[0] * 520 / card.size[1]), 520), Image.LANCZOS)
step = load('recipe-step-card'); step = step.resize((520, round(step.size[1] * 520 / step.size[0])), Image.LANCZOS)
ingr = load('recipe-ingredients'); ingr = ingr.resize((round(ingr.size[0] * 620 / ingr.size[1]), 620), Image.LANCZOS)
shadow_paste(c, rounded(card, 20), (70, 190))
shadow_paste(c, rounded(ingr, 20), (70 + card.size[0] + 40, 140))
shadow_paste(c, rounded(step, 20), (1200 - 70 - 520 + 160, 1000))  # placed below fold if too wide; re-placed next
c2 = Image.new('RGBA', (1200, 900), GROUND + (255,))
x = 60
shadow_paste(c2, rounded(card, 20), (x, 190)); x += card.size[0] + 36
shadow_paste(c2, rounded(ingr, 20), (x, 140)); x += ingr.size[0] + 36
step = step.resize((1200 - x - 60, round(step.size[1] * (1200 - x - 60) / step.size[0])), Image.LANCZOS)
c2 = Image.new('RGBA', (1200, 900), GROUND + (255,))
card2 = card.resize((round(card.size[0] * 470 / card.size[1]), 470), Image.LANCZOS)
ingr2 = ingr.resize((round(ingr.size[0] * 760 / ingr.size[1]), 760), Image.LANCZOS)
shadow_paste(c2, rounded(ingr2, 20), (1200 - 70 - ingr2.size[0], 70))
lw = 1200 - 70 - ingr2.size[0] - 48 - 70
shadow_paste(c2, rounded(card2, 20), (70 + (lw - card2.size[0]) // 2, 70))
step2 = step.resize((lw, round(step.size[1] * lw / step.size[0])), Image.LANCZOS)
shadow_paste(c2, rounded(step2, 20), (70, 70 + 470 + 40))
save(c2, 'recipe-system')

# TSE: a bar chart of the project's own reported numbers (SI-SDRi, dB)
W, H = 1200, 900
c = Image.new('RGBA', (W, H), GROUND + (255,))
d = ImageDraw.Draw(c)
try:
    f_big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 34)
    f_sm = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 26)
except OSError:
    f_big = f_sm = ImageFont.load_default()
bars = [('Before', 0.7, (162, 156, 153)), ('Live, start', 3, (162, 156, 153)), ('Live, tuned', 11, (94, 160, 120)), ('Offline', 24, GREEN)]
base, top = 760, 140
x = 130
bw, gap = 150, 110
for label, v, col in bars:
    h = (base - top) * v / 24
    d.rounded_rectangle([x, base - h, x + bw, base], 14, fill=col)
    d.text((x + bw / 2, base - h - 20), f'+{v:g} dB', font=f_big, fill=INK, anchor='ms')
    d.text((x + bw / 2, base + 50), label, font=f_sm, fill=INK, anchor='ms')
    x += bw + gap
d.line([110, base, W - 110, base], fill=INK, width=3)
save(c, 'tse-card')
print('done')
