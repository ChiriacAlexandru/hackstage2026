"""Generates stylized, original landing assets (no external APIs, no photos).
Run: python scripts/generate-landing-assets.py   (needs Pillow + numpy)
Output: public/landing/{creators,main,products,campaigns,posters}"""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'landing')
SS = 2  # supersampling
def mk(*p):
    d = os.path.join(OUT, *p); os.makedirs(d, exist_ok=True); return d

def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def mix(a, b, t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))

def gradient(w, h, top, bot, angle=0.0):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    t = (y/h*math.cos(angle) + x/w*math.sin(angle)); t = (t-t.min())/(t.max()-t.min())
    a = np.array(top, np.float32); b = np.array(bot, np.float32)
    return Image.fromarray((a+(b-a)*t[..., None]).astype(np.uint8))

def light(img, cx, cy, r, strength=0.35, color=(255, 230, 240)):
    w, h = img.size
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt((x-cx*w)**2+(y-cy*h)**2)/(r*w)
    m = np.clip(1-d, 0, 1)**2*strength
    arr = np.array(img, np.float32)
    arr = arr*(1-m[..., None]) + np.array(color, np.float32)*m[..., None]
    return Image.fromarray(arr.clip(0, 255).astype(np.uint8))

def finish(img, grain=7, vignette=0.45, seed=1):
    rng = np.random.default_rng(seed)
    arr = np.array(img.convert('RGB'), np.float32)
    h, w = arr.shape[:2]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((x/w-.5)*1.1)**2+((y/h-.45))**2)
    arr *= (1-np.clip(d-.25, 0, 1)*vignette*1.6)[..., None]
    arr += rng.normal(0, grain, (h, w, 1))
    return Image.fromarray(arr.clip(0, 255).astype(np.uint8))

def headphones(d, cx, cy, s, col=(243, 121, 170), dark=(113, 19, 67), tilt=0):
    """Rose over-ear headphones, s = half width of band."""
    w = int(s*0.16)
    d.arc([cx-s, cy-s*1.05, cx+s, cy+s*0.95], 195, 345, fill=dark, width=w)
    d.arc([cx-s+w*.25, cy-s*1.05+w*.25, cx+s-w*.25, cy+s*0.95-w*.25], 200, 340, fill=col, width=int(w*.55))
    for sx in (-1, 1):
        ex = cx+sx*s*0.97; ey = cy+s*0.12
        rw, rh = s*0.2, s*0.34
        d.rounded_rectangle([ex-rw*1.15, ey-rh*1.05, ex+rw*1.15, ey+rh*1.05], radius=rw, fill=dark)
        d.rounded_rectangle([ex-rw, ey-rh, ex+rw, ey+rh], radius=rw*.9, fill=col)
        d.rounded_rectangle([ex-rw*.62, ey-rh*.7, ex+rw*.62, ey+rh*.7], radius=rw*.6, fill=mix(col, (255, 255, 255), .25))
        d.ellipse([ex-rw*.25, ey-rh*.5, ex+rw*.05, ey-rh*.2], fill=mix(col, (255, 255, 255), .6))

SKINS = ['#F1C9A8', '#E0A980', '#C98B63', '#A8683F', '#7A4A2B', '#5A3320', '#F5D5BC', '#D9A07A']
HAIRS = ['#1B1115', '#2B1A14', '#4A2A1A', '#7A4B2A', '#B07A44', '#D8B77A', '#341829', '#0F0A0C']
BGS = [('#3a1236', '#7a1f55'), ('#210D24', '#5a2a63'), ('#2a1a3a', '#b8527f'), ('#34132F', '#c46a8e'),
       ('#1d1530', '#6b4a8a'), ('#40152f', '#e58aa8'), ('#16141f', '#6e3a5a'), ('#3b1c28', '#d9946e')]
OUTFIT = ['#711343', '#F379AA', '#1d1530', '#e8dccf', '#34132F', '#3b6e6a', '#d9a441', '#FFD5E6']

def portrait(seed, W=800, H=1000, hair='curly', headphones_on=False, smile=0.5, scale=1.0, jacket='#711343',
             skin=None, hairc=None, bg=None, cam=0.0, extras=None):
    rnd = random.Random(seed)
    w, h = W*SS, H*SS
    bg = bg or BGS[seed % len(BGS)]
    img = gradient(w, h, hexc(bg[0]), hexc(bg[1]), angle=rnd.uniform(-.5, .5))
    d = ImageDraw.Draw(img, 'RGBA')
    # backdrop shape
    kind = seed % 3
    ac = mix(hexc(bg[1]), (255, 255, 255), .12)
    if kind == 0: d.ellipse([w*.12, h*.08, w*.88, h*.7], fill=ac+(70,))
    elif kind == 1: d.rounded_rectangle([w*.18, h*.05, w*.82, h*1.0], radius=w*.32, fill=ac+(70,))
    else: d.polygon([(w*.0, h*.55), (w*.5, h*.1), (w, h*.55), (w, h), (0, h)], fill=ac+(55,))
    skin = hexc(skin or SKINS[seed % len(SKINS)]); hc = hexc(hairc or HAIRS[(seed*3) % len(HAIRS)])
    cx = w*.5 + rnd.uniform(-.03, .03)*w; hy = h*(.40 - (scale-1)*.08)
    fw, fh = w*.19*scale, h*.2*scale
    # shoulders / jacket
    sh = hexc(jacket)
    d.ellipse([cx-w*.46*scale, h*.66+ (1-scale)*h*.2, cx+w*.46*scale, h*1.25], fill=sh)
    d.polygon([(cx-fw*.5, h*.66), (cx, h*.8), (cx+fw*.5, h*.66)], fill=mix(sh, (255, 255, 255), .12))
    d.rectangle([cx-w*.012, h*.7, cx+w*.012, h*1.1], fill=mix(sh, (0, 0, 0), .25))
    # hair back
    if hair in ('curly', 'afro'):
        for i in range(46):
            a = rnd.uniform(0, 2*math.pi); rr = rnd.uniform(.9, 1.4 if hair == 'afro' else 1.25)
            x = cx+math.cos(a)*fw*rr*1.0; y = hy+math.sin(a)*fh*rr*.95-fh*.1
            r = fw*rnd.uniform(.22, .36)
            d.ellipse([x-r, y-r, x+r, y+r], fill=mix(hc, (255, 255, 255), rnd.uniform(0, .08)))
    elif hair == 'long':
        d.rounded_rectangle([cx-fw*1.25, hy-fh*1.0, cx+fw*1.25, hy+fh*2.4], radius=fw, fill=hc)
    elif hair == 'bun':
        d.ellipse([cx-fw*.4, hy-fh*1.7, cx+fw*.4, hy-fh*.9], fill=hc)
    # neck
    d.rounded_rectangle([cx-fw*.38, hy+fh*.7, cx+fw*.38, h*.72], radius=fw*.2, fill=mix(skin, (0, 0, 0), .12))
    # ears
    for sx in (-1, 1):
        d.ellipse([cx+sx*fw*.97-fw*.1, hy-fh*.08, cx+sx*fw*.97+fw*.1, hy+fh*.22], fill=mix(skin, (0, 0, 0), .06))
    # face
    d.ellipse([cx-fw, hy-fh, cx+fw, hy+fh*1.02], fill=skin)
    # hair front
    if hair in ('curly', 'afro'):
        for i in range(26):
            a = rnd.uniform(math.pi*1.05, math.pi*1.95)
            x = cx+math.cos(a)*fw*.92; y = hy+math.sin(a)*fh*.88
            r = fw*rnd.uniform(.17, .27)
            d.ellipse([x-r, y-r, x+r, y+r], fill=hc)
    elif hair == 'long':
        d.pieslice([cx-fw*1.04, hy-fh*1.1, cx+fw*1.04, hy+fh*.6], 180, 360, fill=hc)
        d.polygon([(cx-fw*1.04, hy-fh*.25), (cx-fw*.1, hy-fh*.9), (cx-fw*.35, hy-fh*.1)], fill=hc)
    elif hair == 'short':
        d.pieslice([cx-fw*1.04, hy-fh*1.12, cx+fw*1.04, hy+fh*.45], 185, 355, fill=hc)
    elif hair == 'bun':
        d.pieslice([cx-fw*1.02, hy-fh*1.08, cx+fw*1.02, hy+fh*.5], 190, 350, fill=hc)
    elif hair == 'beanie':
        d.pieslice([cx-fw*1.1, hy-fh*1.25, cx+fw*1.1, hy+fh*.25], 180, 360, fill=hexc('#F379AA'))
        d.rectangle([cx-fw*1.1, hy-fh*.2, cx+fw*1.1, hy+fh*.02], fill=hexc('#d95f93'))
    # features
    ey = hy+fh*.02
    for sx in (-1, 1):
        ex = cx+sx*fw*.42
        d.ellipse([ex-fw*.17, ey-fh*.07, ex+fw*.17, ey+fh*.07], fill=(255, 255, 255, 235))
        d.ellipse([ex-fw*.075, ey-fh*.075, ex+fw*.075, ey+fh*.075], fill=(40, 22, 20))
        d.arc([ex-fw*.24, ey-fh*.2, ex+fw*.24, ey-fh*.02], 200, 340, fill=mix(hc, (0, 0, 0), .2), width=int(fw*.045))
    d.line([(cx, ey+fh*.1), (cx-fw*.05, ey+fh*.38), (cx+fw*.07, ey+fh*.4)], fill=mix(skin, (0, 0, 0), .2)+(255,), width=int(fw*.03))
    my = hy+fh*.62; mw = fw*(.28+.16*smile)
    lip = mix(hexc('#B2395F'), skin, .15)
    if smile > .55:
        d.chord([cx-mw, my-fh*.1, cx+mw, my+fh*.2*(smile+.3)], 0, 180, fill=(250, 244, 240))
        d.arc([cx-mw, my-fh*.1, cx+mw, my+fh*.2*(smile+.3)], 0, 180, fill=lip, width=int(fw*.07))
    else:
        d.arc([cx-mw, my-fh*.07, cx+mw, my+fh*.1], 15, 165, fill=lip, width=int(fw*.08))
    for sx in (-1, 1):
        d.ellipse([cx+sx*fw*.55-fw*.14, hy+fh*.35-fh*.07, cx+sx*fw*.55+fw*.14, hy+fh*.35+fh*.07], fill=(240, 90, 120, 38))
    if headphones_on:
        headphones(d, int(cx), int(hy-fh*.1), fw*1.18)
    if extras: extras(d, cx, hy, fw, fh, w, h)
    img = light(img, .32 + cam, .22, .8, .32)
    img = img.filter(ImageFilter.GaussianBlur(SS*1.1))
    img = light(img, .5, .38, .5, .12, (255, 210, 225))
    img = img.resize((W, H), Image.LANCZOS)
    return finish(img, seed=seed)

def save(img, path, q=80):
    img.save(path, 'WEBP', quality=q, method=6)

def variants(img, folder, name, widths=(640, 320)):
    for wd in widths:
        h = round(img.height*wd/img.width)
        save(img.resize((wd, h), Image.LANCZOS), os.path.join(folder, f'{name}-{wd}.webp'), 78 if wd > 400 else 70)

# ---------------- creators ----------------
CREATORS = [
 ('amara-fashion', 'long', 3, False, .8), ('luca-tech', 'short', 0, False, .4), ('mina-beauty', 'bun', 6, False, .7),
 ('teo-fitness', 'short', 4, False, .75), ('sofia-food', 'long', 7, False, .85), ('dani-gaming', 'beanie', 1, False, .5),
 ('iris-travel', 'curly', 2, False, .8), ('kai-lifestyle', 'afro', 5, False, .7), ('nora-music', 'long', 0, True, .6),
 ('victor-creative', 'short', 7, False, .35), ('elena-photo', 'bun', 1, False, .65), ('zoe-skincare', 'curly', 6, False, .9),
 ('andrei-street', 'short', 2, False, .5), ('lia-wellness', 'long', 4, False, .8), ('omar-sneakers', 'beanie', 5, False, .55),
 ('maya-art', 'afro', 3, False, .75), ('radu-coffee', 'short', 0, False, .6), ('ioana-style', 'long', 7, False, .7),
 ('jade-dance', 'curly', 1, False, .85), ('sam-audio', 'short', 6, True, .5),
]
def build_creators():
    folder = mk('creators')
    for i, (name, hair, skin, hp, sm) in enumerate(CREATORS):
        im = portrait(100+i*7, hair=hair, skin=SKINS[skin], hairc=HAIRS[(i*5+2) % len(HAIRS)], smile=sm,
                      headphones_on=hp, jacket=OUTFIT[i % len(OUTFIT)], scale=1.0+((i % 3)-1)*.06)
        variants(im, folder, name)
    # main creator "Nova": same identity params in every shot
    P = dict(hair='curly', skin='#9A5E3A', hairc='#1B1115', jacket='#711343', bg=('#34132F', '#c4467a'))
    m = mk('main')
    save(portrait(9001, smile=.25, **P).resize((960, 1200), Image.LANCZOS), os.path.join(m, 'nova-neutral.webp'), 82)
    save(portrait(9001, smile=.95, **P).resize((960, 1200), Image.LANCZOS), os.path.join(m, 'nova-smile.webp'), 82)
    hp = portrait(9001, smile=.9, headphones_on=True, **P)
    save(hp.resize((960, 1200), Image.LANCZOS), os.path.join(m, 'nova-headphones.webp'), 82)
    variants(hp, m, 'nova-headphones')
    close = portrait(9001, W=800, H=1000, smile=.9, headphones_on=True, scale=1.55, **P)
    save(close.resize((960, 1200), Image.LANCZOS), os.path.join(m, 'nova-closeup.webp'), 82)
    variants(portrait(9001, smile=.25, **P), m, 'nova-neutral')

def build_ad():
    m = mk('main')
    W, H = 720, 1280
    P = dict(hair='curly', skin='#9A5E3A', hairc='#1B1115', jacket='#711343', bg=('#210D24', '#d14a86'))
    base = portrait(9001, W=W, H=H, smile=.95, headphones_on=True, scale=1.25, **P)
    img = base.copy(); d = ImageDraw.Draw(img, 'RGBA')
    d.rectangle([0, int(H*.62), W, H], fill=(16, 8, 18, 120))
    img = img.filter(ImageFilter.GaussianBlur(.6))
    save(img, os.path.join(m, 'nova-ad-vertical.webp'), 82)
    save(img.resize((360, 640), Image.LANCZOS), os.path.join(m, 'nova-ad-vertical-360.webp'), 75)
    life = portrait(9002, W=1200, H=800, smile=.9, headphones_on=True, scale=.9, cam=.1,
                    hair='curly', skin='#9A5E3A', hairc='#1B1115', jacket='#711343', bg=('#40152f', '#e58aa8'))
    save(life, os.path.join(m, 'nova-lifestyle.webp'), 80)

# ---------------- product ----------------
def build_product():
    p = mk('products')
    def render(size, view):
        w = h = size*SS
        img = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img, 'RGBA')
        s = w*.34; cx = w/2; cy = h*.52
        if view == 'front':
            headphones(d, int(cx), int(cy), s)
        else:  # 3/4: asymmetrical offset
            headphones(d, int(cx), int(cy), s*.95)
            d.ellipse([cx+s*.62, cy-s*.15, cx+s*1.3, cy+s*.55], fill=(255, 255, 255, 25))
        img = img.filter(ImageFilter.GaussianBlur(SS*.8))
        sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
        sd.ellipse([w*.25, h*.88, w*.75, h*.94], fill=(0, 0, 0, 90)); sh = sh.filter(ImageFilter.GaussianBlur(w*.02))
        out = Image.alpha_composite(sh, img)
        return out.resize((size, size), Image.LANCZOS)
    for v in ('front', 'three-quarter'):
        im = render(900, v); im.save(os.path.join(p, f'headphones-{v}.webp'), 'WEBP', quality=88, method=6)
    img = gradient(900, 1125, hexc('#34132F'), hexc('#c4467a'))
    img = light(img, .5, .4, .7, .45)
    layer = render(900, 'front').resize((860, 860)); img.paste(layer, (20, 120), layer)
    save(finish(img, seed=77), os.path.join(p, 'headphones-commercial.webp'), 82)

# ---------------- campaigns ----------------
def build_campaigns():
    c = mk('campaigns')
    items = [
      ('skincare', ('#FFD5E6', '#f379aa'), 'bottle'), ('fashion', ('#210D24', '#711343'), 'dress'),
      ('tech', ('#1d1530', '#4a3a8a'), 'phone'), ('fitness', ('#34132F', '#FF428F'), 'dumbbell'),
      ('music', ('#100812', '#711343'), 'vinyl'), ('lifestyle', ('#FFF9FB', '#e9b0c8'), 'plant'),
      ('coffee', ('#3b1c28', '#d9946e'), 'cup'), ('travel', ('#2a1a3a', '#f379aa'), 'sun'),
    ]
    for name, bgc, shape in items:
        W, H = 800*SS, 1000*SS
        img = gradient(W, H, hexc(bgc[0]), hexc(bgc[1]), angle=.3)
        img = light(img, .3, .2, .9, .35)
        d = ImageDraw.Draw(img, 'RGBA'); cx, cy = W/2, H*.55
        dark = bgc[0] in ('#FFD5E6', '#FFF9FB')
        fg = hexc('#34132F') if dark else (255, 240, 246); acc = hexc('#FF428F')
        d.ellipse([W*.15, H*.18, W*.85, H*.72], fill=(255, 255, 255, 28))
        if shape == 'bottle':
            d.rounded_rectangle([cx-W*.13, cy-H*.12, cx+W*.13, cy+H*.2], radius=W*.05, fill=fg)
            d.rounded_rectangle([cx-W*.06, cy-H*.2, cx+W*.06, cy-H*.12], radius=W*.02, fill=acc)
            d.rounded_rectangle([cx-W*.09, cy-H*.02, cx+W*.09, cy+H*.1], radius=W*.02, fill=acc+(230,))
        elif shape == 'dress':
            d.polygon([(cx-W*.1, cy-H*.2), (cx+W*.1, cy-H*.2), (cx+W*.06, cy-H*.02), (cx+W*.24, cy+H*.24), (cx-W*.24, cy+H*.24), (cx-W*.06, cy-H*.02)], fill=fg)
            d.rectangle([cx-W*.015, cy-H*.28, cx+W*.015, cy-H*.2], fill=fg)
        elif shape == 'phone':
            d.rounded_rectangle([cx-W*.13, cy-H*.2, cx+W*.13, cy+H*.2], radius=W*.04, fill=fg)
            d.rounded_rectangle([cx-W*.11, cy-H*.18, cx+W*.11, cy+H*.18], radius=W*.03, fill=hexc('#100812'))
            d.ellipse([cx-W*.06, cy-H*.08, cx+W*.06, cy+H*.04], fill=acc)
        elif shape == 'dumbbell':
            d.rounded_rectangle([cx-W*.2, cy-H*.012, cx+W*.2, cy+H*.012], radius=4, fill=fg)
            for sx in (-1, 1):
                d.rounded_rectangle([cx+sx*W*.2-W*.03, cy-H*.08, cx+sx*W*.2+W*.03, cy+H*.08], radius=W*.012, fill=fg)
                d.rounded_rectangle([cx+sx*W*.26-W*.02, cy-H*.06, cx+sx*W*.26+W*.02, cy+H*.06], radius=W*.01, fill=acc)
        elif shape == 'vinyl':
            d.ellipse([cx-W*.24, cy-W*.24, cx+W*.24, cy+W*.24], fill=(10, 6, 12))
            for r in (.2, .16, .12): d.ellipse([cx-W*r, cy-W*r, cx+W*r, cy+W*r], outline=(60, 30, 50), width=2)
            d.ellipse([cx-W*.07, cy-W*.07, cx+W*.07, cy+W*.07], fill=acc)
        elif shape == 'plant':
            d.polygon([(cx-W*.1, cy+H*.2), (cx+W*.1, cy+H*.2), (cx+W*.07, cy+H*.04), (cx-W*.07, cy+H*.04)], fill=hexc('#711343'))
            for a in (-50, -20, 10, 40):
                r = math.radians(a-90)
                d.ellipse([cx+math.cos(r)*W*.12-W*.05, cy+H*.0+math.sin(r)*H*.12-H*.07, cx+math.cos(r)*W*.12+W*.05, cy+H*.0+math.sin(r)*H*.12+H*.07], fill=hexc('#3b6e6a'))
        elif shape == 'cup':
            d.rounded_rectangle([cx-W*.13, cy-H*.08, cx+W*.13, cy+H*.14], radius=W*.05, fill=fg)
            d.ellipse([cx+W*.1, cy-H*.03, cx+W*.2, cy+H*.07], outline=fg, width=int(W*.025))
            d.ellipse([cx-W*.13, cy-H*.1, cx+W*.13, cy-H*.06], fill=hexc('#6b3a22'))
        elif shape == 'sun':
            d.ellipse([cx-W*.14, cy-H*.2, cx+W*.14, cy+H*.04], fill=hexc('#FFD5E6'))
            d.polygon([(0, H*.7), (W*.3, H*.5), (W*.5, H*.64), (W*.75, H*.45), (W, H*.68), (W, H), (0, H)], fill=hexc('#34132F'))
        img = img.filter(ImageFilter.GaussianBlur(SS*.9)).resize((800, 1000), Image.LANCZOS)
        im = finish(img, grain=6, vignette=.3, seed=hash(name) % 1000)
        variants(im, c, name)

if __name__ == '__main__':
    build_creators(); build_ad(); build_product(); build_campaigns()
    # poster for hero fallback
    m = mk('posters')
    im = gradient(1600, 900, hexc('#100812'), hexc('#34132F')); im = light(im, .5, .45, .7, .35, (255, 66, 143))
    save(finish(im, seed=5), os.path.join(m, 'hero-poster.webp'), 70)
    print('done')
