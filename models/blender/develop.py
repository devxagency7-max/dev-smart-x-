"""Turns the villa's light layers into web images, or adds some up into a preview.
blender -b -P develop.py -- preview <dir> <out.png> view:layer*gain+layer*gain ...
blender -b -P develop.py -- web <dir> <outdir>      (8-bit, square root of light, with its scale in layers.json)"""
import bpy, sys, os, json, numpy as np
a = sys.argv[sys.argv.index("--") + 1:]
def load(p):
    i = bpy.data.images.load(p); i.colorspace_settings.name = "Non-Color"; w, h = i.size; x = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(x); bpy.data.images.remove(i); return np.maximum(0, x.reshape(h, w, 4)[..., :3])
def save(x, p):
    h, w = x.shape[:2]; i = bpy.data.images.new("o", w, h, alpha=False); i.colorspace_settings.name = "Non-Color"; y = np.ones((h, w, 4), np.float32); y[..., :3] = np.clip(x, 0, 1); i.pixels.foreach_set(y.ravel()); i.filepath_raw = p; i.file_format = "PNG"; i.save(); bpy.data.images.remove(i)
def film(x):        # the same curve the app's shader uses
    x = x * .6; return np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1) ** (1 / 2.2)
WARM = np.array((1, .72, .42), np.float32)
if a[0] == "preview":
    rows = []
    for spec in a[3:]:
        v, L = spec.split(":"); s = 0
        for t in L.split("+"):
            n, g = (t.split("*") + ["1"])[:2]; x = load(f"{a[1]}/{v}-{n}.exr") * float(g); s = s + (x * WARM if n in ("living", "bed", "roof", "garden") else x)
        rows.append(film(s))
    save(np.concatenate(rows, 1), a[2])
elif a[0] == "walk":  # walk <dir of one walk> <outdir>: bakes the day and evening films, opening the lens indoors exactly as the app does
    seg = os.path.basename(a[1]); path = json.load(open(f"{a[1]}/path.json")); ends = {"home": (1, 1, 3), "living": (1.7, 3.2, 4), "pool": (1, 1, 2.6), "energy": (1, 1, 3)}; (s0, d0, l0), (s1, d1, l1) = (ends[q] for q in seg.split("-")); n = len(path)
    for look in ("day", "eve"): os.makedirs(f"{a[2]}/{seg}-{look}", exist_ok=True)
    for i, (y, z) in enumerate(path):
        u = i / (n - 1)
        if "living" in seg: u = np.clip((y + 5.5) / 6.5, 0, 1); u = u * u * (3 - 2 * u); u = u if seg.endswith("living") else 1 - u
        sg, dg, lg = s0 + (s1 - s0) * u, d0 + (d1 - d0) * u, l0 + (l1 - l0) * u; f = lambda k: f"{a[1]}/{k}-{i:03d}.exr"
        o = f"{a[2]}/{seg}-day/{i:03d}.png"
        if os.path.exists(f("day")) and not os.path.exists(o): save(film(load(f("day")) * dg), o)
        o = f"{a[2]}/{seg}-eve/{i:03d}.png"
        if os.path.exists(f("mix")) and not os.path.exists(o): save(film(load(f("mix")) * lg * 1.04), o)
        if os.path.exists(f("eve")) and os.path.exists(f("lamps")) and not os.path.exists(o): save(film((load(f("eve")) * sg + load(f("lamps")) * lg) * 1.04), o)
else:
    meta = {}
    os.makedirs(a[2], exist_ok=True)
    for f in sorted(os.listdir(a[1])):
        if not f.endswith(".exr"): continue
        x = load(f"{a[1]}/{f}"); k = f[:-4]
        if k.endswith("water"): continue
        if k.endswith("depth"):      # red: how near · green: water
            lo, hi = np.percentile(x[..., 0], (1, 99.5)); m = np.zeros_like(x); m[..., 0] = np.clip((x[..., 0] - lo) / (hi - lo), 0, 1) ** .6; wp = f"{a[1]}/{k[:-5]}water.exr"
            if os.path.exists(wp): m[..., 1] = np.clip(load(wp)[..., 0], 0, 1)
            save(m, f"{a[2]}/{k[:-5]}map.png"); continue
        top = max(.02, float(np.percentile(x.max(2), 99.7))) ; top = min(top, 12.0); meta[k] = round(top, 4); save(np.sqrt(np.clip(x / top, 0, 1)), f"{a[2]}/{k}.png")
    json.dump(meta, open(f"{a[2]}/layers.json", "w"))
