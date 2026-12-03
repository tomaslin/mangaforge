#!/usr/bin/env python3
"""comic_compose.py - deterministic comic assembly for the comic-craft skill.

Subcommands
  page     compose panels (from layout.json) into a page, then letter balloons/captions/SFX
  cover    compose a front/back cover or title page from art + a cover spec (json)
  check    preflight an image: size/dpi, edge-content, value contrast, thumbnails, text contrast
  package  build book.pdf, book.cbz (with ComicInfo.xml), contact_sheet.png, alt_text.txt

Requires: Pillow (pip install pillow --break-system-packages). No other dependencies.
Units: trim 6.625x10.25 in, bleed 0.125 in, safe 0.25 in, 300 dpi unless overridden.
Percent coordinates are relative to the live area (page) or to the panel (lines/anchors).
"""
import argparse, glob, io, json, math, os, re, sys, zipfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageStat, ImageOps

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSansNarrow-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/Library/Fonts/Arial Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
]
DISPLAY_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf",
] + FONT_CANDIDATES


def find_font(path=None, display=False):
    for p in ([path] if path else []) + (DISPLAY_CANDIDATES if display else FONT_CANDIDATES):
        if p and os.path.exists(p):
            return p
    return None


def font(size, path=None, display=False):
    p = find_font(path, display)
    try:
        return ImageFont.truetype(p, int(size)) if p else ImageFont.load_default()
    except Exception:
        return ImageFont.load_default()


class Spec:
    def __init__(self, trim_w=6.625, trim_h=10.25, bleed=0.125, safe=0.25, dpi=300, margin=0.4):
        self.trim_w, self.trim_h, self.bleed, self.safe, self.dpi, self.margin = trim_w, trim_h, bleed, safe, dpi, margin

    def px(self, inches):
        return int(round(inches * self.dpi))

    @property
    def size(self):
        return (self.px(self.trim_w + 2 * self.bleed), self.px(self.trim_h + 2 * self.bleed))

    @property
    def trim_box(self):
        b = self.px(self.bleed)
        return (b, b, b + self.px(self.trim_w), b + self.px(self.trim_h))

    @property
    def safe_box(self):
        t = self.trim_box
        s = self.px(self.safe)
        return (t[0] + s, t[1] + s, t[2] - s, t[3] - s)

    @property
    def live_box(self):
        t = self.trim_box
        m = self.px(self.margin)
        return (t[0] + m, t[1] + m, t[2] - m, t[3] - m)


def spec_from(args):
    return Spec(args.trim_w, args.trim_h, args.bleed, args.safe, args.dpi, getattr(args, "margin", 0.4))


def cover_fit(img, w, h, focus=(0.5, 0.5)):
    """Scale and crop to exactly w x h (never stretch)."""
    iw, ih = img.size
    s = max(w / iw, h / ih)
    nw, nh = int(math.ceil(iw * s)), int(math.ceil(ih * s))
    im = img.resize((nw, nh), Image.LANCZOS)
    x = int((nw - w) * focus[0]); y = int((nh - h) * focus[1])
    return im.crop((x, y, x + w, y + h))


def luminance(rgb):
    def ch(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = rgb[:3]
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def contrast_ratio(a, b):
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def wrap(draw, text, fnt, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=fnt) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur:
        lines.append(cur)
    return lines


# ---------------------------------------------------------------- PAGE
def panel_rects(layout, spec, gutter_pct, rtl):
    lx0, ly0, lx1, ly1 = spec.live_box
    lw, lh = lx1 - lx0, ly1 - ly0
    g = gutter_pct / 100.0 * lw / 2.0
    out = []
    for p in layout["panels"]:
        if "poly" in p:
            pts = [(lx0 + (100 - x if rtl else x) / 100 * lw, ly0 + y / 100 * lh) for x, y in p["poly"]]
            xs, ys = [q[0] for q in pts], [q[1] for q in pts]
            out.append({"poly": pts, "box": (int(min(xs)), int(min(ys)), int(max(xs)), int(max(ys))), "p": p})
            continue
        x, y, w, h = p["rect"]
        if rtl:
            x = 100 - x - w
        x0, y0 = lx0 + x / 100 * lw, ly0 + y / 100 * lh
        x1, y1 = x0 + w / 100 * lw, y0 + h / 100 * lh
        if p.get("bleed"):
            if x <= 0.01: x0 = 0
            if y <= 0.01: y0 = 0
            if x + w >= 99.99: x1 = spec.size[0]
            if y + h >= 99.99: y1 = spec.size[1]
        else:
            x0 += g if x > 0.01 else 0; y0 += g if y > 0.01 else 0
            x1 -= g if x + w < 99.99 else 0; y1 -= g if y + h < 99.99 else 0
        out.append({"box": tuple(int(round(v)) for v in (x0, y0, x1, y1)), "p": p})
    return out


def draw_balloon(base, box, line, fnt_path, spec, jitter=True):
    """Draw a speech/caption/thought/shout balloon inside panel box. Returns bbox."""
    x0, y0, x1, y1 = box
    pw, ph = x1 - x0, y1 - y0
    ax, ay = line.get("anchor", [10, 8])
    typ = line.get("type", "speech")
    size = max(spec.px(0.105), int(ph * 0.05))
    if typ == "shout": size = int(size * 1.15)
    if typ == "whisper": size = int(size * 0.85)
    f = font(size, fnt_path)
    d = ImageDraw.Draw(base, "RGBA")
    text = line["text"]
    if typ in ("speech", "shout", "whisper", "thought"):
        text = text.upper() if line.get("caps", True) else text
    maxw = int(pw * line.get("max_w", 0.46))
    lines = wrap(d, text, f, maxw)
    lh = int(size * 1.18)
    tw = max(d.textlength(l, font=f) for l in lines)
    th = lh * len(lines)
    padx, pady = int(size * 0.8), int(size * 0.55)
    bw, bh = int(tw + 2 * padx), int(th + 2 * pady)
    bx0 = int(x0 + ax / 100 * pw); by0 = int(y0 + ay / 100 * ph)
    bx0 = min(max(bx0, x0 + spec.px(0.05)), x1 - bw - spec.px(0.05))
    by0 = min(max(by0, y0 + spec.px(0.05)), y1 - bh - spec.px(0.05))
    bb = (bx0, by0, bx0 + bw, by0 + bh)
    ink = (20, 18, 24, 255)
    if typ == "caption":
        d.rectangle(bb, fill=(250, 246, 232, 255), outline=ink, width=max(2, spec.dpi // 150))
    else:
        outline = max(2, spec.dpi // 120)
        dashed = typ == "whisper"
        # tail first (so the body covers its base)
        if "tail" in line:
            tx, ty = x0 + line["tail"][0] / 100 * pw, y0 + line["tail"][1] / 100 * ph
            cx, cy = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2
            ang = math.atan2(ty - cy, tx - cx)
            bx_, by_ = cx + math.cos(ang) * bw * 0.28, cy + math.sin(ang) * bh * 0.28
            nx, ny = -math.sin(ang), math.cos(ang)
            wbase = size * 0.55
            tri = [(bx_ + nx * wbase, by_ + ny * wbase), (tx, ty), (bx_ - nx * wbase, by_ - ny * wbase)]
            d.polygon(tri, fill=(255, 255, 255, 255), outline=ink)
            d.line([tri[0], tri[1], tri[2]], fill=ink, width=outline)
        if typ == "thought":
            d.ellipse(bb, fill=(255, 255, 255, 255), outline=ink, width=outline)
        else:
            r = int(min(bw, bh) * 0.48)
            d.rounded_rectangle(bb, radius=r, fill=(255, 255, 255, 255), outline=ink, width=outline)
        # cover tail seam
        if "tail" in line:
            inner = (bb[0] + outline, bb[1] + outline, bb[2] - outline, bb[3] - outline)
            d.rounded_rectangle(inner, radius=max(r - outline, 1) if typ != "thought" else 10**4, fill=(255, 255, 255, 255))
    ty0 = bb[1] + pady
    for l in lines:
        wl = d.textlength(l, font=f)
        d.text((bb[0] + (bw - wl) / 2, ty0), l, font=f, fill=ink)
        ty0 += lh
    return bb


def draw_sfx(base, box, line, fnt_path, spec):
    x0, y0, x1, y1 = box
    pw, ph = x1 - x0, y1 - y0
    ax, ay = line.get("anchor", [50, 50])
    size = int(ph * line.get("scale", 0.16))
    f = font(size, fnt_path)
    txt = line["text"].upper()
    layer = Image.new("RGBA", (int(pw), int(size * 2.0)), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    w = d.textlength(txt, font=f)
    stroke = max(3, size // 12)
    pos = (int((layer.width - w) / 2), int(size * 0.35))
    col = tuple(line.get("color", [255, 214, 64])) + (255,)
    d.text((pos[0] + stroke, pos[1] + stroke), txt, font=f, fill=(20, 12, 28, 255), stroke_width=stroke, stroke_fill=(20, 12, 28, 255))
    d.text(pos, txt, font=f, fill=col, stroke_width=stroke, stroke_fill=(20, 12, 28, 255))
    layer = layer.rotate(line.get("angle", -6), expand=True, resample=Image.BICUBIC)
    px, py = int(x0 + ax / 100 * pw - layer.width / 2), int(y0 + ay / 100 * ph - layer.height / 2)
    base.alpha_composite(layer, (max(px, 0), max(py, 0))) if base.mode == "RGBA" else base.paste(layer, (max(px, 0), max(py, 0)), layer)


def cmd_page(a):
    spec = spec_from(a)
    layout = json.load(open(a.layout))
    rtl = a.rtl or layout.get("reading", "LTR").upper() == "RTL"
    W, H = spec.size
    page = Image.new("RGBA", (W, H), tuple(layout.get("paper", [248, 244, 232])) + (255,))
    base_dir = os.path.dirname(os.path.abspath(a.layout))
    rects = panel_rects(layout, spec, a.gutter, rtl)
    border = max(3, spec.dpi // 75)
    for r in rects:
        x0, y0, x1, y1 = r["box"]
        w, h = x1 - x0, y1 - y0
        src = r["p"].get("img")
        if src and os.path.exists(os.path.join(base_dir, src)):
            im = cover_fit(Image.open(os.path.join(base_dir, src)).convert("RGBA"), w, h, tuple(r["p"].get("focus", (0.5, 0.5))))
        else:
            im = Image.new("RGBA", (w, h), (120, 120, 140, 255))
            ImageDraw.Draw(im).text((20, 20), "MISSING: %s" % src, fill=(255, 255, 255, 255), font=font(40))
        if "poly" in r:
            mask = Image.new("L", (W, H), 0)
            ImageDraw.Draw(mask).polygon(r["poly"], fill=255)
            canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            canvas.paste(im, (x0, y0))
            page.paste(canvas, (0, 0), Image.composite(mask, Image.new("L", (W, H), 0), mask))
            ImageDraw.Draw(page).polygon(r["poly"], outline=(15, 12, 20, 255), width=border)
        else:
            page.paste(im, (x0, y0))
            ImageDraw.Draw(page).rectangle((x0, y0, x1 - 1, y1 - 1), outline=(15, 12, 20, 255), width=border)
    # lettering
    warnings = []
    for ln in layout.get("lines", []) if not a.no_letters else []:
        idx = ln["panel"] - 1
        box = rects[idx]["box"]
        if ln.get("type") == "sfx":
            draw_sfx(page, box, ln, a.font, spec)
        else:
            words = len(ln["text"].split())
            if words > 20: warnings.append("panel %d: %d words in one balloon (max 20)" % (ln["panel"], words))
            bb = draw_balloon(page, box, ln, a.font, spec)
            sb = spec.safe_box
            if bb[0] < sb[0] or bb[1] < sb[1] or bb[2] > sb[2] or bb[3] > sb[3]:
                warnings.append("panel %d: balloon outside safe area (move anchor inward)" % ln["panel"])
    out = a.out
    page.convert("RGB").save(out, dpi=(spec.dpi, spec.dpi))
    print("wrote", out, page.size)
    for w in warnings: print("WARN", w)
    # words-per-panel budget
    per = {}
    for ln in layout.get("lines", []):
        if ln.get("type") != "sfx": per[ln["panel"]] = per.get(ln["panel"], 0) + len(ln["text"].split())
    for k, v in per.items():
        if v > 25: print("WARN panel %d has %d words of lettering (target <= 25)" % (k, v))


# ---------------------------------------------------------------- COVER
def draw_stroked(draw, xy, text, fnt, fill, stroke, sw, shadow=None):
    x, y = xy
    if shadow:
        draw.text((x + shadow[0], y + shadow[1]), text, font=fnt, fill=shadow[2], stroke_width=sw, stroke_fill=shadow[2])
    draw.text((x, y), text, font=fnt, fill=fill, stroke_width=sw, stroke_fill=stroke)


def fit_text(draw, text, path, max_w, start, display=True, min_size=20):
    size = start
    while size > min_size:
        f = font(size, path, display)
        if draw.textlength(text, font=f) <= max_w: return f
        size -= 4
    return font(min_size, path, display)


def cmd_cover(a):
    spec = spec_from(a)
    cfg = json.load(open(a.spec_json))
    W, H = spec.size
    art = Image.open(cfg["art"]).convert("RGB")
    im = cover_fit(art, W, H, tuple(cfg.get("focus", (0.5, 0.5)))).convert("RGBA")
    d = ImageDraw.Draw(im, "RGBA")
    sb = spec.safe_box
    sw_ = sb[2] - sb[0]
    kind = cfg.get("kind", "front")
    col = tuple(cfg.get("title_color", [255, 244, 214]))
    stroke = tuple(cfg.get("stroke_color", [18, 10, 26]))
    accent = tuple(cfg.get("accent_color", [255, 120, 60]))
    if cfg.get("scrim", 0):
        # soft value scrim behind the logo zone to guarantee legibility
        zone = cfg.get("logo_zone", [0.0, 0.0, 1.0, 0.3])
        scrim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        sd = ImageDraw.Draw(scrim)
        top, bot = 0, int(zone[3] * H)
        for yy in range(top, bot):
            t = 1 - (yy - top) / max(bot - top, 1)
            sd.line([(0, yy), (W, yy)], fill=tuple(cfg.get("scrim_color", [10, 8, 20])) + (int(255 * cfg["scrim"] * t),))
        im.alpha_composite(scrim)
        d = ImageDraw.Draw(im, "RGBA")
    boxes = {}
    if kind in ("front", "back", "title"):
        title = cfg["title"]
        zone = cfg.get("logo_zone", [0.0, 0.04, 1.0, 0.26])
        issue_h = int(H * 0.018) + 34 if (kind == "front" and cfg.get("issue")) else 0
        zy0 = max(int(zone[1] * H), sb[1] + issue_h)
        ftitle = fit_text(d, title, cfg.get("font"), int(sw_ * cfg.get("title_width", 0.92)), int(H * cfg.get("title_size", 0.11)))
        tw = d.textlength(title, font=ftitle)
        tx = sb[0] + (sw_ - tw) / 2
        sw = max(4, ftitle.size // 14)
        draw_stroked(d, (tx, zy0), title, ftitle, col, stroke, sw, shadow=(ftitle.size // 14, ftitle.size // 14, accent + (255,)))
        boxes["title"] = (int(tx), zy0, int(tx + tw), zy0 + int(ftitle.size * 1.2))
        y = zy0 + int(ftitle.size * 1.25)
        if cfg.get("tagline"):
            ft = font(int(ftitle.size * 0.26), cfg.get("font"), False)
            t = cfg["tagline"].upper()
            tw2 = d.textlength(t, font=ft)
            draw_stroked(d, (sb[0] + (sw_ - tw2) / 2, y), t, ft, col, stroke, max(2, ft.size // 12))
            boxes["tagline"] = (int(sb[0] + (sw_ - tw2) / 2), y, int(sb[0] + (sw_ + tw2) / 2), y + ft.size)
    if kind == "front" and cfg.get("issue"):
        fi = font(int(H * 0.018), cfg.get("font"), False)
        t = cfg["issue"].upper()
        d.rectangle((sb[0], sb[1] - 0, sb[0] + d.textlength(t, font=fi) + 28, sb[1] + fi.size + 18), fill=accent + (235,))
        d.text((sb[0] + 14, sb[1] + 8), t, font=fi, fill=(20, 12, 28, 255))
    if cfg.get("credits"):
        fc = font(int(H * 0.0175), cfg.get("font"), False)
        t = cfg["credits"].upper()
        wc = d.textlength(t, font=fc)
        yb = sb[3] - fc.size - 6
        draw_stroked(d, (sb[0] + (sw_ - wc) / 2, yb), t, fc, col, stroke, max(2, fc.size // 12))
        boxes["credits"] = (int(sb[0] + (sw_ - wc) / 2), yb, int(sb[0] + (sw_ + wc) / 2), yb + fc.size)
    if kind == "back":
        if cfg.get("teaser"):
            ft = font(int(H * 0.022), cfg.get("font"), False)
            lines = wrap(d, cfg["teaser"], ft, int(sw_ * 0.78))
            ty = int(H * cfg.get("teaser_y", 0.42))
            for l in lines:
                wl = d.textlength(l, font=ft)
                draw_stroked(d, (sb[0] + (sw_ - wl) / 2, ty), l, ft, col, stroke, max(2, ft.size // 14))
                ty += int(ft.size * 1.4)
            boxes["teaser"] = (sb[0], int(H * cfg.get("teaser_y", 0.42)), sb[2], ty)
        if cfg.get("barcode_zone", True):
            bw, bh = spec.px(1.5), spec.px(0.9)
            bx1, by1 = sb[2], sb[3] - spec.px(0.35)
            d.rectangle((bx1 - bw, by1 - bh, bx1, by1), fill=(255, 255, 255, 255))
            d.text((bx1 - bw + 12, by1 - bh + 10), "BARCODE / PRICE", font=font(int(bh * 0.14)), fill=(120, 120, 120, 255))
    if kind == "title":
        if cfg.get("byline"):
            fb = font(int(H * 0.024), cfg.get("font"), False)
            t = cfg["byline"]
            wb = d.textlength(t, font=fb)
            draw_stroked(d, (sb[0] + (sw_ - wb) / 2, int(H * 0.38)), t, fb, col, stroke, max(2, fb.size // 14))
        if cfg.get("copyright"):
            fc = font(int(H * 0.014), cfg.get("font"), False)
            y = int(H * 0.82)
            for l in wrap(d, cfg["copyright"], fc, int(sw_ * 0.8)):
                wl = d.textlength(l, font=fc)
                draw_stroked(d, (sb[0] + (sw_ - wl) / 2, y), l, fc, col, stroke, 2)
                y += int(fc.size * 1.4)
    if a.guides:
        t = spec.trim_box
        d.rectangle(t, outline=(255, 0, 255, 255), width=3)
        d.rectangle(sb, outline=(0, 220, 255, 255), width=3)
    im.convert("RGB").save(a.out, dpi=(spec.dpi, spec.dpi))
    json.dump({k: list(v) for k, v in boxes.items()}, open(os.path.splitext(a.out)[0] + ".boxes.json", "w"))
    print("wrote", a.out, im.size, "| text boxes:", {k: v for k, v in boxes.items()})


# ---------------------------------------------------------------- CHECK
def region_median(img, box):
    crop = img.crop(box).convert("RGB").resize((16, 16))
    raw = crop.tobytes()
    r, g, b = (sorted(raw[i::3])[len(raw) // 6] for i in range(3))
    return (r, g, b)


def cmd_check(a):
    spec = spec_from(a)
    img = Image.open(a.image).convert("RGB")
    W, H = img.size
    tw, th = spec.size
    problems = []
    print("image: %dx%d px | target with bleed: %dx%d px (%.3f in x %.3f in at %d dpi)" % (W, H, tw, th, W / spec.dpi, H / spec.dpi, spec.dpi))
    ratio = W / H; tr = tw / th
    if abs(ratio - tr) / tr > 0.01:
        problems.append("aspect %.3f differs from target %.3f (crop or recompose; never stretch)" % (ratio, tr))
    if W < tw * 0.98 or H < th * 0.98:
        problems.append("below print resolution: %.0f%% of target pixels (upscale carefully or lower print size)" % (100 * (W * H) / (tw * th)))
    g = ImageOps.grayscale(img)
    vals = sorted(g.tobytes())
    p5, p95 = vals[int(len(vals) * 0.05)], vals[int(len(vals) * 0.95)]
    print("value range p5=%d p95=%d (want >= 90 apart for a readable thumbnail)" % (p5, p95))
    if p95 - p5 < 90:
        problems.append("low value contrast (p95-p5=%d): thumbnail may read as mush; deepen darks/lighten lights" % (p95 - p5))
    # edge-content heuristic: detail energy in the outer safe ring versus the center
    edges = g.filter(ImageFilter.FIND_EDGES)
    sx, sy = int(W * spec.safe / (spec.trim_w + 2 * spec.bleed)), int(H * spec.safe / (spec.trim_h + 2 * spec.bleed))
    ring = Image.new("L", (W, H), 0); ImageDraw.Draw(ring).rectangle((0, 0, W, H), fill=255); ImageDraw.Draw(ring).rectangle((sx * 2, sy * 2, W - sx * 2, H - sy * 2), fill=0)
    ringE = ImageStat.Stat(edges, mask=ring).mean[0]
    centerE = ImageStat.Stat(edges).mean[0] or 1e-6
    print("edge energy ring/center = %.2f (high = busy edges; keep key content inside the safe area)" % (ringE / centerE))
    if ringE / centerE > 1.35:
        problems.append("busy outer ring (%.2f x center): check that faces, text and logos are inside the safe area" % (ringE / centerE))
    # thumbnails
    base = os.path.splitext(a.image)[0]
    th160 = img.resize((160, int(160 * H / W)), Image.LANCZOS)
    strip = Image.new("RGB", (160 * 2 + 30, th160.height + 20), (30, 30, 30))
    strip.paste(th160, (10, 10)); strip.paste(ImageOps.grayscale(th160).convert("RGB"), (180, 10))
    strip.save(base + ".thumbtest.png")
    print("wrote", base + ".thumbtest.png", "(160px color + grayscale)")
    if a.boxes and os.path.exists(a.boxes):
        boxes = json.load(open(a.boxes))
        fg = tuple(json.load(open(a.spec_json)).get("title_color", [255, 244, 214])) if a.spec_json else (255, 244, 214)
        for k, b in boxes.items():
            med = region_median(img, tuple(b))
            cr = contrast_ratio(fg, med)
            print("text '%s' contrast vs local background: %.1f:1" % (k, cr))
            if cr < 4.5 and k != "title":
                problems.append("'%s' contrast %.1f:1 < 4.5:1" % (k, cr))
            if cr < 3.0 and k == "title":
                problems.append("title contrast %.1f:1 < 3:1 (large text minimum); add scrim or darken zone" % cr)
    print("\nRESULT:", "PASS" if not problems else "%d issue(s)" % len(problems))
    for p in problems: print(" -", p)
    return 0 if not problems else 1


# ---------------------------------------------------------------- PACKAGE
def comicinfo(a, n):
    def esc(s): return (s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return ("<?xml version=\"1.0\"?>\n<ComicInfo xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xmlns:xsd=\"http://www.w3.org/2001/XMLSchema\">\n"
            "  <Title>%s</Title>\n  <Series>%s</Series>\n  <Number>1</Number>\n  <Summary>%s</Summary>\n  <Writer>%s</Writer>\n  <Penciller>%s</Penciller>\n"
            "  <PageCount>%d</PageCount>\n  <LanguageISO>%s</LanguageISO>\n  <Manga>%s</Manga>\n</ComicInfo>\n") % (
        esc(a.title), esc(a.title), esc(a.summary), esc(a.writer), esc(a.artist or a.writer), n, a.lang,
        "YesAndRightToLeft" if a.rtl else "No")


def cmd_package(a):
    d = a.dir
    order = []
    for name in ["cover_front", "title_page"]:
        for ext in ("png", "jpg"):
            p = os.path.join(d, name + "." + ext)
            if os.path.exists(p): order.append(p); break
    pages = [p for p in glob.glob(os.path.join(d, "p*.*")) if re.fullmatch(r"p\d+\.(png|jpg)", os.path.basename(p))]
    pages.sort(key=lambda s: int(re.findall(r"p(\d+)", os.path.basename(s))[0]))
    order += pages
    for ext in ("png", "jpg"):
        p = os.path.join(d, "cover_back." + ext)
        if os.path.exists(p): order.append(p); break
    if not order:
        sys.exit("no pages found in " + d)
    imgs = [Image.open(p).convert("RGB") for p in order]
    pdf = os.path.join(d, "book.pdf")
    imgs[0].save(pdf, save_all=True, append_images=imgs[1:], resolution=a.dpi)
    cbz = os.path.join(d, "book.cbz")
    with zipfile.ZipFile(cbz, "w", zipfile.ZIP_DEFLATED) as z:
        for i, p in enumerate(order):
            z.write(p, "%03d%s" % (i + 1, os.path.splitext(p)[1]))
        z.writestr("ComicInfo.xml", comicinfo(a, len(order)))
    cols = 6
    tw = 220
    th = int(tw * imgs[0].height / imgs[0].width)
    rows = math.ceil(len(imgs) / cols)
    sheet = Image.new("RGB", (cols * (tw + 12) + 12, rows * (th + 12) + 12), (28, 28, 34))
    for i, im in enumerate(imgs):
        t = im.resize((tw, th), Image.LANCZOS)
        sheet.paste(t, (12 + (i % cols) * (tw + 12), 12 + (i // cols) * (th + 12)))
    sheet.save(os.path.join(d, "contact_sheet.png"))
    alt = os.path.join(d, "alt_text.txt")
    if a.alt and os.path.exists(a.alt):
        open(alt, "w").write(open(a.alt).read())
    else:
        open(alt, "w").write("\n".join("%s: TODO write one-line alt text" % os.path.basename(p) for p in order) + "\n")
    print("wrote", pdf, cbz, os.path.join(d, "contact_sheet.png"), alt, "| %d pages" % len(order))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    def common(p):
        p.add_argument("--trim-w", type=float, default=6.625); p.add_argument("--trim-h", type=float, default=10.25)
        p.add_argument("--bleed", type=float, default=0.125); p.add_argument("--safe", type=float, default=0.25)
        p.add_argument("--dpi", type=int, default=300); p.add_argument("--font", default=None)
    p = sub.add_parser("page"); common(p)
    p.add_argument("layout"); p.add_argument("--out", required=True); p.add_argument("--gutter", type=float, default=2.2)
    p.add_argument("--margin", type=float, default=0.4); p.add_argument("--rtl", action="store_true"); p.add_argument("--no-letters", action="store_true")
    p.set_defaults(fn=cmd_page)
    p = sub.add_parser("cover"); common(p)
    p.add_argument("spec_json"); p.add_argument("--out", required=True); p.add_argument("--guides", action="store_true")
    p.set_defaults(fn=cmd_cover)
    p = sub.add_parser("check"); common(p)
    p.add_argument("image"); p.add_argument("--boxes"); p.add_argument("--spec-json")
    p.set_defaults(fn=cmd_check)
    p = sub.add_parser("package"); common(p)
    p.add_argument("dir"); p.add_argument("--title", default="Untitled"); p.add_argument("--writer", default=""); p.add_argument("--artist", default="")
    p.add_argument("--summary", default=""); p.add_argument("--lang", default="en"); p.add_argument("--rtl", action="store_true"); p.add_argument("--alt")
    p.set_defaults(fn=cmd_package)
    a = ap.parse_args()
    sys.exit(a.fn(a) or 0)


if __name__ == "__main__":
    main()
