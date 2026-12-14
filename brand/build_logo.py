"""Generates the LensHub logo SVG set. Run with a Python that has fontTools and Manrope-800.ttf.
Usage: python build_logo.py /path/to/Manrope-800.ttf"""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

INK, YEL, RED, CREAM, TEAL = "#231f20", "#ffc93c", "#e63946", "#fff6e0", "#1f7a6f"
TAG = "M52 36h112l52 52v124a8 8 0 0 1-8 8H52a8 8 0 0 1-8-8V44a8 8 0 0 1 8-8z"
STRING = "M172 70a9 9 0 1 0 0 .01z"  # string hole, cut with evenodd

def mark(tag, ring, disc, dot, hole=True, small=False):
    d = TAG + (STRING if hole else "")
    r_ring, r_disc, r_dot = (58, 40, 16) if not small else (62, 40, 18)
    return (f'<path fill-rule="evenodd" fill="{tag}" d="{d}"/>'
            f'<circle cx="128" cy="140" r="{r_ring}" fill="{ring}"/>'
            f'<circle cx="128" cy="140" r="{r_disc}" fill="{disc}"/>'
            f'<circle cx="128" cy="140" r="{r_dot}" fill="{dot}"/>')

def circ(cx, cy, r):
    return f"M{cx - r} {cy}a{r} {r} 0 1 0 {2 * r} 0a{r} {r} 0 1 0 {-2 * r} 0z"

def mono_mark(fg):
    d = TAG + STRING + circ(128, 140, 58) + circ(128, 140, 40) + circ(128, 140, 16)
    return f'<path fill-rule="evenodd" fill="{fg}" d="{d}"/>'

def svg(w, h, body, title, vb=None):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb or f"0 0 {w} {h}"}" role="img">'
            f'<title>{title}</title>{body}</svg>')

def text_path(font, s, size, tracking_em=-0.03):
    gs, upm = font.getGlyphSet(), font["head"].unitsPerEm
    cmap, hmtx = font.getBestCmap(), font["hmtx"]
    scale, x, parts = size / upm, 0.0, []
    for ch in s:
        name = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        gs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x, 0)))
        parts.append(pen.getCommands())
        x += hmtx[name][0] * scale + tracking_em * size
    return " ".join(parts), x - tracking_em * size

def main(font_path):
    font = TTFont(font_path)
    cap = font["OS/2"].sCapHeight / font["head"].unitsPerEm
    size = 150
    d, tw = text_path(font, "LensHub", size)
    cap_px = cap * size
    out = {}
    # symbols
    out["mark-color"] = svg(256, 256, mark(INK, YEL, INK, RED), "LensHub mark")
    out["mark-reversed"] = svg(256, 256, mark(CREAM, YEL, INK, RED), "LensHub mark, reversed")
    out["mark-small"] = svg(256, 256, mark(INK, YEL, INK, RED, hole=False, small=True), "LensHub mark, small")
    out["mark-black"] = svg(256, 256, mono_mark("#000"), "LensHub mark, black")
    out["mark-white"] = svg(256, 256, mono_mark("#fff"), "LensHub mark, white")
    out["app-icon"] = svg(512, 512, f'<rect width="512" height="512" rx="112" fill="{YEL}"/><g transform="translate(64 64) scale(1.5)">{mark(INK, CREAM, INK, RED, small=False)}</g>', "LensHub app icon")
    out["favicon"] = svg(256, 256, f'<rect width="256" height="256" rx="56" fill="{YEL}"/><g transform="translate(32 28) scale(.75)">{mark(INK, CREAM, INK, RED, hole=False, small=True)}</g>', "LensHub favicon")
    out["app-icon-square"] = svg(512, 512, f'<rect width="512" height="512" fill="{YEL}"/><g transform="translate(64 64) scale(1.5)">{mark(INK, CREAM, INK, RED)}</g>', "LensHub app icon, full bleed")
    out["app-icon-maskable"] = svg(512, 512, f'<rect width="512" height="512" fill="{YEL}"/><g transform="translate(96 96) scale(1.25)">{mark(INK, CREAM, INK, RED)}</g>', "LensHub maskable icon")
    # wordmark
    wm_h = cap_px * 1.2
    out["wordmark"] = svg(tw, wm_h, f'<path fill="{INK}" transform="translate(0 {cap_px*1.1:.2f})" d="{d}"/>', "LensHub wordmark", vb=f"0 0 {tw:.1f} {wm_h:.1f}")
    # horizontal lockup: mark height 256, text cap height ~ 108 centred on lens centre-ish
    scale = 256 / 256
    t_scale = 1.0
    cap_target = 112
    k = cap_target / cap_px
    gap = 36
    W = 256 + gap + tw * k
    base_y = 128 + cap_target / 2 + 6
    body = (f'<g>{mark(INK, YEL, INK, RED)}</g>'
            f'<path fill="{INK}" transform="translate({256 + gap} {base_y:.1f}) scale({k:.4f})" d="{d}"/>')
    cw = W - 44 - 6.2
    out["lockup-horizontal"] = svg(W, 256, body, "LensHub", vb=f"44 36 {cw:.0f} 184")
    bodyr = body.replace(f'fill="{INK}" transform', f'fill="{CREAM}" transform').replace(mark(INK, YEL, INK, RED), mark(CREAM, YEL, INK, RED))
    for nm, fg in (("black", "#000"), ("white", "#fff")):
        out[f"lockup-mono-{nm}"] = svg(W, 256, mono_mark(fg) + f'<path fill="{fg}" transform="translate({256 + gap} {base_y:.1f}) scale({k:.4f})" d="{d}"/>', f"LensHub one-colour {nm}", vb=f"44 36 {cw:.0f} 184")
    pad = 44
    out["lockup-horizontal-reversed"] = svg(W, 256, f'<rect x="{44-pad}" y="{36-pad}" width="{cw+2*pad:.0f}" height="{184+2*pad}" fill="{INK}"/>' + bodyr, "LensHub reversed", vb=f"{44-pad} {36-pad} {cw+2*pad:.0f} {184+2*pad}")
    # stacked lockup
    k2 = 90 / cap_px
    sw = tw * k2
    SW = max(256, sw) + 80
    body2 = (f'<g transform="translate({(SW-256)/2:.1f} 0)">{mark(INK, YEL, INK, RED)}</g>'
             f'<path fill="{INK}" transform="translate({(SW-sw)/2:.1f} {256+44+90}) scale({k2:.4f})" d="{d}"/>')
    out["lockup-stacked"] = svg(SW, 400, body2, "LensHub stacked", vb=f"{(SW-max(256,sw))/2:.0f} 36 {max(256,sw):.0f} 354")
    for name, s in out.items():
        open(f"logo/{name}.svg", "w").write(s)
    print("wrote", len(out), "files")

main(sys.argv[1])
