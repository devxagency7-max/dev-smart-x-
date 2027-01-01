"""Renders the AWAN scroll film.
blender -b --factory-startup -P film.py -- <mode> <format> [--scale 1] [--samples 64] [--frames a:b:step] [--variant gold]
modes: film | loop | turn | still        formats: wide (1920x1080) | tall (900x1600) | square
"""
import sys, os, argparse, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, watch as W
from math import sin, cos, radians as rad, pi
from mathutils import Vector, Matrix
ap = argparse.ArgumentParser(); ap.add_argument("mode"); ap.add_argument("fmt"); ap.add_argument("--scale", type=float, default=1); ap.add_argument("--samples", type=int, default=64); ap.add_argument("--frames", default=""); ap.add_argument("--variant", default="gold"); ap.add_argument("--out", default="")
A = ap.parse_args(sys.argv[sys.argv.index("--") + 1:])
LAST = 240; FPS = 24
# frame, direction to camera, distance, target, roll°, vertical-fit lens, f-stop, focus point (None = all sharp)
PRODUCT = ((0, -.05, 1), 15.0, (0, 0, -.55), 0, 46)
WIDE = [
    (0,   (-.16, -.50, 1), 12.5, (0, 0, -.15), -7, 50, None),
    (26,  (-.34, -.62, 1), 11.0, (0, 0, -.1), -12, 50, None),
    (84,  (-.72, -1, .46), 17.0, (0, 0, .05), -58, 47, None),
    (112, (-.30, -1, .40), 15.6, (0, 0, .05), -62, 47, None),
    (134, (.10, -1, .66), 5.2, (.05, -.45, -.15), -14, 40, (.0, -.72, -.10)),
    (158, (-.42, -.95, .90), 3.3, (-.02, -.62, .02), 8, 40, (0, -.74, .1)),
    (180, (-.55, -.62, .95), 5.6, (.0, -.15, .05), 10, 42, (0, -.5, .1)),
    (212, (-.30, -.42, 1), 13.5, (0, 0, -.3), -5, 46, None),
    (240, *PRODUCT, None)]
TALL = [
    (0,   (-.16, -.50, 1), 15.5, (0, 0, -.15), -7, 41, None),
    (26,  (-.34, -.62, 1), 14.0, (0, 0, -.1), -10, 41, None),
    (84,  (-.72, -1, .46), 19.5, (0, 0, .05), -8, 40, None),
    (112, (-.30, -1, .40), 18.5, (0, 0, .05), 5, 40, None),
    (134, (.10, -1, .62), 5.0, (.0, -.55, -.2), -4, 32, (.0, -.72, -.10)),
    (158, (-.42, -.95, .86), 4.2, (-.02, -.60, .0), 6, 32, (0, -.74, .1)),
    (180, (-.55, -.62, .95), 6.8, (.0, -.25, .05), 8, 32, (0, -.5, .1)),
    (212, (-.30, -.42, 1), 15.0, (0, 0, -.3), -5, 32, None),
    (240, PRODUCT[0], PRODUCT[1], PRODUCT[2], 0, 46 * 1035 / 1600, None)]
def vals(k):
    d = Vector(k[1]).normalized(); return [*d, k[2], *k[3], k[4], k[5]]
def track(K, f):
    """Monotone cubic through the keys, so the camera never overshoots or stops dead."""
    f = max(K[0][0], min(K[-1][0], f)); i = max(j for j in range(len(K) - 1) if K[j][0] <= f)
    V = [vals(k) for k in K]; X = [k[0] for k in K]; h = X[i + 1] - X[i]; u = (f - X[i]) / h
    def slope(j, c):
        if j in (0, len(K) - 1): return 0
        a = (V[j][c] - V[j - 1][c]) / (X[j] - X[j - 1]); b = (V[j + 1][c] - V[j][c]) / (X[j + 1] - X[j]); return 0 if a * b <= 0 else 2 * a * b / (a + b)
    o = []
    for c in range(len(V[0])):
        m0, m1 = slope(i, c) * h, slope(i + 1, c) * h; p, q = V[i][c], V[i + 1][c]
        o.append((2 * u**3 - 3 * u**2 + 1) * p + (u**3 - 2 * u**2 + u) * m0 + (-2 * u**3 + 3 * u**2) * q + (u**3 - u**2) * m1)
    d = Vector(o[:3]).normalized(); t = Vector(o[4:7]); s = W.smooth(u); a, b = K[i][6], K[i + 1][6]
    # depth of field fades in and out by opening the iris
    fo = Vector(a).lerp(Vector(b), s) if a and b else Vector(a or b or t); op = (1 if a else 0) * (1 - s) + (1 if b else 0) * s
    return t + d * o[3], t, o[7], o[8], op, fo
def amount(f):
    """Nearest the heart leaves last and comes home first, so no part ever passes through another."""
    def e(p, name):
        d = abs(p.up); late = name in ("crown", "strapA", "strapB")
        if f < 112: a = W.smooth((f - 16 - (4.1 - d) * 7) / 36); return (a, W.smooth((f - 10) / 40)) if late else a
        a = 1 - W.smooth((f - 116 - d * 15) / 32); return (a, 1 - W.smooth((f - 186 - (6 if name != "crown" else 0)) / 34)) if late else a
    return e
def camera(cam, K, f):
    loc, tgt, roll, lens, op, fo = track(K, f); W.aim(cam, loc, tgt, lens, rad(roll), 0.55 / op if op > .02 else None, fo)

size = {"wide": (1920, 1080), "tall": (900, 1600), "square": (1080, 1080)}[A.fmt]; w, h = (int(round(s * A.scale)) for s in size)
W.reset(); W.build(A.variant); cam = W.studio(w, h, A.samples); K = TALL if A.fmt == "tall" else WIDE; sc = bpy.context.scene
out = A.out or f"{W.R}/out/{A.mode}-{A.fmt}" + ("" if A.variant == "gold" else "-" + A.variant); os.makedirs(out, exist_ok=True)
def frames(n):
    if not A.frames: return list(range(n))
    a, b, s = (A.frames.split(":") + ["1"])[:3]; return list(range(int(a), min(n, int(b)), int(s)))
def shoot(i):
    p = f"{out}/{i:04d}.png"
    if os.path.exists(p): return
    s = time.time(); sc.render.filepath = p; bpy.ops.render.render(write_still=True); print("T", i, round(time.time() - s, 1), flush=True)
if A.mode == "film":
    order = frames(LAST + 1)
    for i in order: W.pose(amount(i), i / FPS); camera(cam, K, i); shoot(i)
elif A.mode == "loop":       # the tourbillon alone keeps beating while the page is at rest
    camera(cam, K, 0); bpy.context.view_layer.update(); from bpy_extras.object_utils import world_to_camera_view as wv
    P = [wv(sc, cam, Vector((.67 * cos(a * pi / 16), -.74 + .67 * sin(a * pi / 16), z))) for a in range(32) for z in (-.2, .19)]
    r = sc.render; r.use_border = True; r.use_crop_to_border = True
    r.border_min_x, r.border_max_x = (int(min(p.x for p in P) * w) / w, int(max(p.x for p in P) * w + 1) / w); r.border_min_y, r.border_max_y = (int(min(p.y for p in P) * h) / h, int(max(p.y for p in P) * h + 1) / h)
    open(f"{out}/box.json", "w").write(f'{{"x":{r.border_min_x},"y":{1 - r.border_max_y},"w":{r.border_max_x - r.border_min_x},"h":{r.border_max_y - r.border_min_y}}}')
    for i in frames(96): W.pose(0, i / FPS, gear=0); shoot(i)
elif A.mode == "turn":
    W.pose(0, LAST / FPS); camera(cam, WIDE, LAST); root = bpy.data.objects.new("root", None); sc.collection.objects.link(root)
    for p in W.PARTS.values(): p.root.parent = root
    c = Matrix.Translation((0, 0, -1.3)); n = 48
    for i in frames(n): root.matrix_world = c @ Matrix.Rotation(2 * pi * i / n, 4, "Y") @ c.inverted(); shoot(i)
elif A.mode == "close":      # full-bleed details, shot with a shallow lens on dark green
    sc.render.film_transparent = False; sc.render.resolution_x, sc.render.resolution_y = int(2400 * A.scale), int(1500 * A.scale)
    nt = sc.world.node_tree; bg = nt.nodes["Background"]; bg2 = nt.nodes.new("ShaderNodeBackground"); bg2.inputs[0].default_value = (.006, .016, .011, 1); lp = nt.nodes.new("ShaderNodeLightPath"); mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], mx.inputs[0]); nt.links.new(bg.outputs[0], mx.inputs[1]); nt.links.new(bg2.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes["World Output"].inputs[0])
    W.pose(lambda p, n: 1.0 if n == "crystal" else 0.0, 1.13)      # the glass is lifted away for the macro lens
    for o in W.PARTS["crystal"].root.children: o.hide_render = True
    for n, loc, tgt, lens, roll, fs, fo in (("heart", (-.55, -2.35, 1.75), (.12, -.66, .05), 50, 6, .30, (0, -.74, .12)), ("strap", (2.9, -4.9, 1.7), (.35, -2.35, -.38), 50, -8, .28, (.75, -2.55, -.32)), ("barrel", (-1.9, -.95, 1.35), (-.38, .80, .05), 46, -6, .28, (-.56, .66, .07))):
        W.aim(cam, loc, tgt, lens, rad(roll), fs, fo); sc.render.filepath = f"{out}/{n}.png"; bpy.ops.render.render(write_still=True)
elif A.mode == "intro":      # the entrance: out of the dark behind the name, back first, spinning to face us
    n = 60; W.pose(0, 0, gear=0); camera(cam, K, 0); root = bpy.data.objects.new("root", None); sc.collection.objects.link(root)
    for p in W.PARTS.values(): p.root.parent = root
    d = (cam.location - Vector((0, 0, -.15))).normalized(); c = Matrix.Translation((0, 0, -.5)); root.rotation_mode = "QUATERNION"; last = None
    for i in range(-1, n + 1):
        u = max(0, min(1, i / (n - 1))); rest = (1 - u) ** 3.1
        m = Matrix.Translation(-d * 46 * rest + Vector((-3.2, 0, 1.5)) * rest * u * 2) @ c @ Matrix.Rotation(rad(540) * rest, 4, "Y") @ Matrix.Rotation(rad(-38) * rest, 4, "X") @ c.inverted()
        loc, q, _ = m.decompose()
        if last and last.dot(q) < 0: q.negate()
        last = q.copy(); root.location = loc; root.rotation_quaternion = q; root.keyframe_insert("location", frame=i + 1); root.keyframe_insert("rotation_quaternion", frame=i + 1)
    sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .45
    for i in frames(n):
        if i == n - 1: sc.render.use_motion_blur = False
        sc.frame_set(i + 1); shoot(i)
