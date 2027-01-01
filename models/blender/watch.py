"""AWAN — a skeleton tourbillon, modelled and rendered in Blender/Cycles.

Units: 1 = 10 mm. Dial faces +Z, 12 o'clock is +Y.
build() makes every part as its own object and returns PARTS: name -> Part,
each with the offset it flies to when the watch is taken apart.
"""
import bpy, bmesh, math, os, random
from math import pi, sin, cos, radians as rad
from mathutils import Vector, Matrix, Euler, noise

R = os.environ.get("RENDER_DIR", "E:/Dev x wep/_render")
TAU = 2 * pi

# ── materials ──────────────────────────────────────────────────────────────
class N:
    """Small helper for writing node graphs."""
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True
        s.t = s.m.node_tree; s.b = s.t.nodes["Principled BSDF"]
    def add(s, kind, **kw):
        n = s.t.nodes.new(kind)
        for k, v in kw.items():
            if k.startswith("i_"): n.inputs[k[2:].replace("_", " ")].default_value = v
            else: setattr(n, k, v)
        return n
    def link(s, a, b): s.t.links.new(a, b)
    def math(s, op, a, b=None, clamp=False):
        n = s.add("ShaderNodeMath", operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: s.link(v, n.inputs[i])
        return n.outputs[0]
    def set(s, **kw):
        for k, v in kw.items(): s.b.inputs[k.replace("_", " ")].default_value = v
        return s
    def obj(s): return s.add("ShaderNodeTexCoord").outputs["Object"]
    def sep(s, v):
        n = s.add("ShaderNodeSeparateXYZ"); s.link(v, n.inputs[0]); return n.outputs
    def noise(s, v, scale, detail=3, stretch=None):
        if stretch:
            mp = s.add("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch; s.link(v, mp.inputs[0]); v = mp.outputs[0]
        n = s.add("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = detail
        s.link(v, n.inputs["Vector"]); return n.outputs["Fac"] if "Fac" in n.outputs else n.outputs[0]
    def bump(s, h, strength, dist=0.002, normal=None):
        n = s.add("ShaderNodeBump"); n.inputs["Strength"].default_value = strength; n.inputs["Distance"].default_value = dist
        s.link(h, n.inputs["Height"])
        if normal: s.link(normal, n.inputs["Normal"])
        s.link(n.outputs[0], s.b.inputs["Normal"]); return n.outputs[0]
    def rough(s, base, h, amt):
        s.link(s.math("ADD", s.math("MULTIPLY", h, amt), base - amt / 2, True), s.b.inputs["Roughness"])

METAL = {
    "gold": (0.89, 0.60, 0.36, 1), "steel": (0.76, 0.775, 0.79, 1), "black": (0.055, 0.055, 0.06, 1),
}
STRAP = {"gold": (0.030, 0.085, 0.058, 1), "steel": (0.028, 0.045, 0.095, 1), "black": (0.030, 0.027, 0.026, 1)}
PLATE = {"gold": (0.46, 0.465, 0.47, 1), "steel": (0.50, 0.51, 0.53, 1), "black": (0.13, 0.13, 0.14, 1)}

def materials(variant):
    M = {}
    case = METAL[variant]
    def metal(name, color, rough, finish=None, smudge=True):
        n = N(name); n.set(Base_Color=color, Metallic=1.0, Roughness=rough)
        o = n.obj()
        if finish == "brushed":       # straight hairlines
            h = n.noise(o, 40, 2, (0.6, 60, 60)); n.bump(h, 0.35, 0.0009); n.rough(rough, h, 0.16); n.set(Anisotropic=0.6)
        elif finish == "circular":    # hairlines round the axis
            x, y, z = n.sep(o)
            r = n.math("SQRT", n.math("ADD", n.math("MULTIPLY", x, x), n.math("MULTIPLY", y, y)))
            c = n.add("ShaderNodeCombineXYZ"); n.link(r, c.inputs[0]); n.link(z, c.inputs[1])
            h = n.noise(c.outputs[0], 260, 2); n.bump(h, 0.3, 0.0009); n.rough(rough, h, 0.14)
        elif finish == "snail":       # sunray from the centre
            x, y, z = n.sep(o); a = n.math("ARCTAN2", y, x)
            c = n.add("ShaderNodeCombineXYZ"); n.link(a, c.inputs[0])
            h = n.noise(c.outputs[0], 90, 3); n.bump(h, 0.35, 0.001); n.rough(rough, h, 0.14)
        elif finish == "geneva":      # Côtes de Genève stripes
            x, y, z = n.sep(o)
            d = n.math("ADD", n.math("MULTIPLY", x, 0.82), n.math("MULTIPLY", y, 0.57))
            f = n.math("FRACT", n.math("MULTIPLY", d, 6.2))
            arc = n.math("MULTIPLY", n.math("SUBTRACT", f, 0.5), n.math("SUBTRACT", f, 0.5))
            e = n.math("SUBTRACT", n.math("MULTIPLY", y, 0.82), n.math("MULTIPLY", x, 0.57))
            c = n.add("ShaderNodeCombineXYZ"); n.link(n.math("ADD", e, n.math("MULTIPLY", arc, 0.25)), c.inputs[0]); n.link(n.math("FLOOR", n.math("MULTIPLY", d, 6.2)), c.inputs[1])
            g = n.noise(c.outputs[0], 130, 2)
            h = n.math("ADD", n.math("MULTIPLY", arc, 3.2), n.math("MULTIPLY", g, 0.10)); n.bump(h, 0.55, 0.012); n.rough(rough, g, 0.12)
        elif finish == "perlage":     # overlapping circular graining
            x, y, z = n.sep(o); k = 13.0; H = []
            for ox, oy in ((0, 0), (0.5, 0.5)):
                fx = n.math("SUBTRACT", n.math("FRACT", n.math("ADD", n.math("MULTIPLY", x, k), ox)), 0.5)
                fy = n.math("SUBTRACT", n.math("FRACT", n.math("ADD", n.math("MULTIPLY", y, k), oy)), 0.5)
                H.append(n.math("SQRT", n.math("ADD", n.math("MULTIPLY", fx, fx), n.math("MULTIPLY", fy, fy))))
            r = n.math("MINIMUM", *H)
            g = n.math("SINE", n.math("MULTIPLY", r, 110.0))
            h = n.math("ADD", n.math("MULTIPLY", r, 1.1), n.math("MULTIPLY", g, 0.05)); n.bump(h, 0.5, 0.006); n.rough(rough, g, 0.06)
        elif finish == "frosted":
            h = n.noise(o, 420, 2); n.bump(h, 0.5, 0.0016)
        elif smudge:                  # polished metal is never perfect
            h = n.noise(o, 3.2, 5); n.rough(rough, h, 0.07)
        M[name] = n.m; return n
    metal("polish", case, 0.075); metal("brush", case, 0.27, "brushed"); metal("circ", case, 0.25, "circular")
    metal("plate", PLATE[variant], 0.30, "perlage"); metal("bridge", PLATE[variant], 0.24, "geneva")
    metal("bevel", tuple(min(1, c * 1.5 + .12) for c in PLATE[variant][:3]) + (1,), 0.07)
    gear = METAL["gold"] if variant != "steel" else (0.86, 0.66, 0.36, 1)
    metal("gear", gear, 0.24, "circular"); metal("gearp", gear, 0.09)
    metal("steelp", (0.70, 0.71, 0.73, 1), 0.07); metal("steelb", (0.66, 0.67, 0.69, 1), 0.24, "brushed")
    metal("blue", (0.018, 0.055, 0.36, 1), 0.13); metal("frost", PLATE[variant], 0.42, "frosted")
    metal("drum", gear, 0.25, "snail")
    n = N("ruby"); n.set(Base_Color=(0.78, 0.012, 0.06, 1), Roughness=0.02, IOR=1.77, Transmission_Weight=0.78); M["ruby"] = n.m
    n = N("sapphire"); n.set(Base_Color=(0.985, 0.992, 1, 1), Roughness=0.0, IOR=1.16, Transmission_Weight=1.0); M["sapphire"] = n.m
    n = N("lume"); n.set(Base_Color=(0.80, 0.84, 0.74, 1), Roughness=0.55); n.b.inputs["Emission Color"].default_value = (0.5, 0.9, 0.7, 1); n.b.inputs["Emission Strength"].default_value = 0.02; M["lume"] = n.m
    n = N("print"); n.set(Base_Color=(0.86, 0.83, 0.76, 1), Roughness=0.4); M["print"] = n.m
    n = N("rubber"); n.set(Base_Color=(0.012, 0.012, 0.013, 1), Roughness=0.5); M["rubber"] = n.m
    # chapter ring: deep lacquer over a sunray base
    n = N("dial"); c = {"gold": (0.010, 0.040, 0.028, 1), "steel": (0.010, 0.022, 0.065, 1), "black": (0.008, 0.008, 0.009, 1)}[variant]
    n.set(Base_Color=c, Metallic=0.55, Roughness=0.32, Coat_Weight=1.0, Coat_Roughness=0.02)
    x, y, z = n.sep(n.obj()); cc = n.add("ShaderNodeCombineXYZ"); n.link(n.math("ARCTAN2", y, x), cc.inputs[0]); n.bump(n.noise(cc.outputs[0], 90, 3), 0.25, 0.001); M["dial"] = n.m
    # alligator leather from cells, over photographed grain
    n = N("leather"); col = STRAP[variant]
    uv = n.add("ShaderNodeUVMap").outputs[0]; u, v, _ = n.sep(uv)
    mp = n.add("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (7.5, 11.0, 1); n.link(uv, mp.inputs[0])
    vo = n.add("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); vo.inputs["Scale"].default_value = 1.0; vo.inputs["Randomness"].default_value = 0.42; n.link(mp.outputs[0], vo.inputs["Vector"])
    cell = n.add("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); cell.inputs["From Max"].default_value = 0.20; n.link(vo.outputs[0], cell.inputs[0])
    mp2 = n.add("ShaderNodeMapping"); mp2.inputs["Scale"].default_value = (1.7, 2.4, 1); n.link(uv, mp2.inputs[0])
    gr = n.add("ShaderNodeTexImage"); p = f"{R}/tex/fabric_leather_02_disp.jpg"
    if os.path.exists(p): gr.image = bpy.data.images.load(p, check_existing=True); gr.image.colorspace_settings.name = "Non-Color"
    n.link(mp2.outputs[0], gr.inputs[0])
    wr = n.noise(uv, 9, 6)
    h = n.math("ADD", n.math("MULTIPLY", cell.outputs[0], 1.0), n.math("ADD", n.math("MULTIPLY", gr.outputs[0], 0.16), n.math("MULTIPLY", wr, 0.28)))
    n.bump(h, 0.6, 0.011)
    mix = n.add("ShaderNodeMix", data_type="RGBA"); mix.inputs["A"].default_value = tuple(c * 0.25 for c in col[:3]) + (1,); mix.inputs["B"].default_value = tuple(min(1, c * 0.5) for c in col[:3]) + (1,)
    n.link(n.math("ADD", n.math("MULTIPLY", cell.outputs[0], 0.72), n.math("MULTIPLY", wr, 0.35), True), mix.inputs["Factor"]); n.link(mix.outputs["Result"], n.b.inputs["Base Color"])
    n.set(Roughness=0.50, Coat_Weight=0.10, Coat_Roughness=0.35); n.b.inputs["Specular IOR Level"].default_value = 0.32; M["leather"] = n.m
    n = N("lining"); n.set(Base_Color=(0.20, 0.125, 0.075, 1), Roughness=0.8); n.bump(n.noise(n.obj(), 60, 5), 0.4, 0.004); M["lining"] = n.m
    n = N("thread"); n.set(Base_Color=tuple(min(1, c * 3.2 + .03) for c in col[:3]) + (1,), Roughness=0.75); M["thread"] = n.m
    return M

# ── geometry ───────────────────────────────────────────────────────────────
COL = None
M = {}
def obj(name, me, mat, bevel=0.0, segs=3, smooth=35, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, me); COL.objects.link(o); o.location = loc
    for m in (mat if isinstance(mat, (list, tuple)) else [mat]): me.materials.append(M[m])
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL"); b.width = bevel; b.segments = segs; b.limit_method = "ANGLE"; b.angle_limit = rad(32); b.harden_normals = False
        if len(me.materials) > 1: b.material = 1
    for p in me.polygons: p.use_smooth = True
    try: me.set_sharp_from_angle(angle=rad(smooth))
    except Exception: pass
    return o
def mesh(bm, name="m"):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return me
def prism(loops, z0, z1):
    """Extrude an outline with holes: loops[0] outer, the rest holes."""
    cu = bpy.data.curves.new("c", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = (z1 - z0) / 2
    for lp in loops:
        s = cu.splines.new("POLY"); s.points.add(len(lp) - 1); s.use_cyclic_u = True
        for p, q in zip(s.points, lp): p.co = (q[0], q[1], 0, 1)
    o = bpy.data.objects.new("c", cu); bpy.context.scene.collection.objects.link(o)
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.dissolve_limit(bm, angle_limit=rad(0.5), verts=bm.verts, edges=bm.edges)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, (z0 + z1) / 2)); return mesh(bm)
def lathe(prof, n=192, closed=True):
    bm = bmesh.new(); rings = []
    for i in range(n):
        a = TAU * i / n; rings.append([bm.verts.new((r * cos(a), r * sin(a), z)) for r, z in prof])
    k = len(prof)
    for i in range(n):
        A, B = rings[i], rings[(i + 1) % n]
        for q in range(k if closed else k - 1):
            f = [A[q], B[q], B[(q + 1) % k], A[(q + 1) % k]]
            try: bm.faces.new(f)
            except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); return mesh(bm)
def circ(r, n=48, x=0, y=0, a0=0): return [(x + r * cos(a0 + TAU * i / n), y + r * sin(a0 + TAU * i / n)) for i in range(n)]
def arcband(r0, r1, a0, a1, n=24):
    return [(r1 * cos(a0 + (a1 - a0) * i / n), r1 * sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)] + [(r0 * cos(a1 - (a1 - a0) * i / n), r0 * sin(a1 - (a1 - a0) * i / n)) for i in range(n + 1)]
def smoothloop(pts, k=8):
    """Closed Catmull-Rom through the points, for flowing bridge outlines."""
    out = []; n = len(pts)
    for i in range(n):
        p0, p1, p2, p3 = (Vector(pts[(i + d) % n]) for d in (-1, 0, 1, 2))
        for s in range(k):
            t = s / k; out.append(tuple(0.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)))
    return out
def tube(pts, r, n=10, closed=False):
    cu = bpy.data.curves.new("t", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = n // 4; cu.use_fill_caps = True
    s = cu.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = closed
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new("t", cu); bpy.context.scene.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return me
def wheel(teeth, r, spokes, rim=0.16, hub=0.16, club=False):
    """Gear outline: rounded cycloidal-looking teeth, or the hooked teeth of an escape wheel."""
    th = TAU / teeth; out = []; d = min(0.032, r * 0.10) if not club else r * 0.20
    for i in range(teeth):
        a = i * th
        prof = ((0.0, -d), (0.20, -d), (0.27, -d * .45), (0.33, -d * .08), (0.42, d * .12), (0.58, d * .12), (0.67, -d * .08), (0.73, -d * .45), (0.80, -d)) if not club else ((0, -d), (0.45, -d), (0.66, -d * .5), (0.74, 0), (0.95, d * .1), (0.93, -d * .25), (0.84, -d * .6))
        for f, q in prof: out.append(((r + q) * cos(a + f * th), (r + q) * sin(a + f * th)))
    ri, rh = r * (1 - rim) - d, r * hub; holes = [circ(rh * 0.35, 20)]
    w = r * 0.045
    for s in range(spokes):
        a0, a1 = TAU * s / spokes, TAU * (s + 1) / spokes
        o0, o1 = math.asin(w / ri), math.asin(min(.9, w / (rh * 1.1)))
        holes.append([(ri * cos(a0 + o0 + (a1 - a0 - 2 * o0) * i / 20), ri * sin(a0 + o0 + (a1 - a0 - 2 * o0) * i / 20)) for i in range(21)] + [(rh * 1.1 * cos(a1 - o1 - (a1 - a0 - 2 * o1) * i / 8), rh * 1.1 * sin(a1 - o1 - (a1 - a0 - 2 * o1) * i / 8)) for i in range(9)])
    return [out] + holes

PARTS = {}
class Part:
    def __init__(s, name, objs, up, order, spin=None, out=(0, 0), twist=0, pivot=(0, 0, 0)):
        s.root = bpy.data.objects.new(name, None); COL.objects.link(s.root); s.root.location = pivot; s.home = Vector(pivot)
        for o in objs: o.parent = s.root; o.location = Vector(o.location) - Vector(pivot)
        s.up, s.order, s.spin, s.out, s.twist = up, order, spin, out, twist; PARTS[name] = s

def screw(x, y, z, r=0.034, mat="blue"):
    a = random.random() * pi; s = Vector((cos(a), sin(a))) * r * 1.2; t = Vector((-sin(a), cos(a))) * r * 0.14
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=r, radius2=r, depth=0.03); me = mesh(bm)
    o = obj("screw", me, mat, 0.004, 3, loc=(x, y, z + 0.015))
    sl = obj("slot", prism([[tuple(s + t), tuple(-s + t), tuple(-s - t), tuple(s - t)]], 0.006, 0.05), mat, loc=(x, y, z + 0.015)); sl.hide_render = True; sl.hide_viewport = True
    b = o.modifiers.new("slot", "BOOLEAN"); b.object = sl; b.operation = "DIFFERENCE"; b.solver = "EXACT"
    return [o, sl]
def jewel(x, y, z, r=0.042):
    ring = obj("chaton", lathe([(r, 0), (r * 1.42, 0), (r * 1.42, 0.014), (r * 1.3, 0.02), (r * 1.05, 0.012), (r, 0.006)], 48), "gearp", loc=(x, y, z))
    st = obj("jewel", lathe([(r * .22, -0.01), (r, -0.01), (r, 0.006), (r * .8, 0.016), (r * .45, 0.012), (r * .22, 0.004)], 48), "ruby", loc=(x, y, z))
    pin = obj("pivot", lathe([(0.0005, -0.03), (r * .2, -0.03), (r * .2, 0.012), (0.0005, 0.016)], 20, False), "steelp", loc=(x, y, z)); return [ring, st, pin]

TB = (0.0, -0.74)                        # tourbillon centre
def text(s, size, mat, loc, depth=0.004, font=None, align="CENTER", rot=0):
    cu = bpy.data.curves.new("txt", "FONT"); cu.body = s; cu.size = size; cu.align_x = align; cu.align_y = "CENTER"; cu.extrude = depth
    for f in ([font] if font else []) + ["C:/Windows/Fonts/georgia.ttf"]:
        if os.path.exists(f): cu.font = bpy.data.fonts.load(f); break
    o = bpy.data.objects.new("txt", cu); bpy.context.scene.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    me.materials.clear(); me.transform(Matrix.Rotation(rot, 4, "Z")); return obj("txt", me, mat, loc=loc)

def build(variant="gold", strap=True):
    global COL, M
    random.seed(4); PARTS.clear()
    COL = bpy.data.collections.new("watch"); bpy.context.scene.collection.children.link(COL); M = materials(variant)

    # ── case ──
    mid = lathe([(1.79, -0.30), (1.93, -0.30), (1.99, -0.24), (2.0, -0.16), (2.0, 0.12), (1.97, 0.18), (1.79, 0.18)], 256)
    case = [obj("mid", mid, "brush", 0.012, 3)]
    def bez3(a, b, c, d, n=18): return [tuple(Vector(a) * (1 - t) ** 3 + Vector(b) * 3 * t * (1 - t) ** 2 + Vector(c) * 3 * t * t * (1 - t) + Vector(d) * t ** 3) for t in (k / n for k in range(n))]
    lug = bez3((1.45, .16), (1.95, .17), (2.30, .02), (2.52, -.40)) + bez3((2.52, -.40), (2.545, -.47), (2.50, -.52), (2.43, -.51), 6) + bez3((2.43, -.51), (2.20, -.42), (1.95, -.30), (1.45, -.26))
    for sx in (1, -1):
        for sy in (1, -1):
            bm = bmesh.new(); me = prism([lug], -0.16, 0.16)
            bm.from_mesh(me); bm.transform(Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))); me = mesh(bm)   # y,z profile, extruded along x
            o = obj("lug", me, ["brush", "polish"], 0.05, 4); o.location = (sx * 1.10, 0, 0)
            if sy < 0: o.scale.y = -1
            case.append(o)
    Part("case", case, -2.9, 0)
    for sy in (1, -1):
        case.append(None); case.pop()
    bez = lathe([(1.72, 0.16), (1.95, 0.16), (1.965, 0.20), (1.93, 0.27), (1.85, 0.335), (1.765, 0.35), (1.735, 0.335), (1.72, 0.29)], 256)
    Part("bezel", [obj("bezel", bez, "polish", 0.006, 2)], 3.15, 13, twist=0.5)
    gl = lathe([(0.0005, 0.345), (0.9, 0.34), (1.6, 0.325), (1.732, 0.30), (1.732, 0.345), (1.66, 0.385), (1.3, 0.412), (0.7, 0.425), (0.0005, 0.428)], 160, False)
    Part("crystal", [obj("crystal", gl, "sapphire")], 3.95, 14)
    back = [obj("backring", lathe([(1.36, -0.36), (1.70, -0.36), (1.82, -0.33), (1.84, -0.29), (1.36, -0.29)], 256), "circ", 0.01, 2)]
    for i in range(6): back += screw(1.60 * cos(TAU * i / 6 + .3), 1.60 * sin(TAU * i / 6 + .3), -0.385, 0.055, "polish")
    back.append(obj("backglass", lathe([(0.0005, -0.352), (1.36, -0.352), (1.36, -0.30), (0.0005, -0.30)], 128, False), "plate"))
    for s, size, y in (("AWAN", .34, .30), ("FLYING TOURBILLON", .105, .02), ("No. 07 / 50", .105, -.20), ("SWISS LEVER  ·  72 H  ·  5 ATM", .07, -.44)):
        o = text(s, size, "blue", (0, 0, 0), .004); o.data.transform(Matrix.Rotation(pi, 4, "Y")); o.location = (0, y, -.354); back.append(o)
    Part("back", back, -4.1, 0)
    # crown: fluted, with a cap
    fl = []
    for i in range(36):
        for f, r in ((0, .172), (.28, .172), (.42, .198), (.72, .198), (.86, .172)): a = TAU * (i + f) / 36; fl.append((r * cos(a), r * sin(a)))
    cr = [obj("crown", prism([fl], 0, 0.235), "polish", 0.008, 2), obj("cap", lathe([(0.0005, .235), (.165, .235), (.165, .255), (.13, .275), (0.0005, .28)], 64, False), "circ"), obj("stem", lathe([(0.0005, -.9), (.03, -.9), (.03, 0), (.10, 0), (.10, .01), (0.0005, .01)], 32, False), "steelp")]
    for o in cr: o.data.transform(Matrix.Rotation(pi / 2, 4, "Y")); o.location = (2.045, 0, -0.06)
    Part("crown", cr, -2.9, 12, out=(1.3, 0), spin=("x", 1.5), pivot=(2.045, 0, -0.06))

    # ── main plate: open-worked, circular-grained ──
    holes = [circ(0.60, 72, *TB), circ(0.16, 32, -0.28, 0.42), circ(0.13, 32, 0.98, 0.02)]
    holes += [arcband(1.18, 1.50, rad(a), rad(a + 28), 14) for a in (150, 186, 322, 358)]
    Part("plate", [obj("plate", prism([circ(1.76, 160)] + holes, -0.27, -0.19), ["plate", "bevel"], 0.012, 2)]
         + [o for p in ((1.55, .55), (-1.55, .55), (1.0, -1.25), (-1.0, -1.25), (0, 1.62)) for o in screw(*p, -0.19, 0.05)]
         + [o for p in ((0.56, 0.80), (-0.56, 0.74), (0.72, 0.18), (-0.84, -0.08)) for o in jewel(*p, -0.19, .04)], -1.75, 1)

    # ── going train ──
    def gear(name, teeth, r, x, y, z, spokes, up, order, speed, mat="gear", out=(0, 0), extra=()):
        g = [obj(name, prism(wheel(teeth, r, spokes), z, z + 0.03), [mat, "gearp"], 0.0045, 2), obj("arbor", lathe([(0.0005, z - .07), (.016, -.07 + z), (.016, z - .01), (r * .15, z - .008), (r * .15, z + .038), (.04, z + .045), (.04, z + .085), (.016, z + .09), (.016, z + .12), (0.0005, z + .125)], 40, False), "steelp")]
        pin = obj("pinion", prism(wheel(12, 0.062, 0, hub=.3)[:1], z + 0.035, z + 0.09), "steelp", 0.002, 1); g.append(pin)
        for o in g: o.location = (x, y, 0)
        Part(name, g + list(extra), up, order, spin=("z", speed), out=out, pivot=(x, y, 0))
    # mainspring barrel: drum, ratchet wheel, coiled spring showing through
    bx, by = -0.56, 0.74
    drum = [obj("drum", prism([wheel(72, 0.60, 0)[0], circ(0.50, 72)], -0.17, -0.05), ["gear", "gearp"], 0.005, 2), obj("drumfloor", prism([circ(0.52, 72), circ(0.08, 24)], -0.17, -0.15), "drum"),
            obj("spring", tube([((0.12 + 0.35 * i / 900) * cos(i * .083), (0.12 + 0.35 * i / 900) * sin(i * .083), -0.095) for i in range(900)], 0.0065, 6), "blue"), obj("core", lathe([(0.0005, -.17), (.11, -.17), (.11, -.02), (.05, -.01), (0.0005, -.01)], 48, False), "steelp")]
    for o in drum: o.location = (bx, by, 0)
    Part("barrel", drum, -0.95, 2, spin=("z", 0.25), out=(-0.35, 0.3), pivot=(bx, by, 0))
    rat = [obj("ratchet", prism(wheel(54, 0.40, 5, rim=.2, hub=.28), 0.035, 0.062), ["drum", "bevel"], 0.006, 2)] + screw(0, 0, 0.062, 0.085)
    for o in rat: o.location = (bx, by, o.location.z)
    Part("ratchet", rat, 1.02, 7, spin=("z", 0.25), out=(-0.3, 0.25), pivot=(bx, by, 0))
    gear("center", 80, 0.50, 0.0, 0.0, -0.13, 5, -0.55, 3, -0.6, out=(0.0, 0.1))
    gear("third", 72, 0.42, 0.72, 0.18, -0.075, 5, -0.10, 4, 1.0, out=(0.45, 0.1))
    gear("fourth", 60, 0.33, 0.56, 0.80, -0.14, 4, -0.35, 4, -1.5, out=(0.4, 0.4))
    gear("crownwheel", 40, 0.25, -0.84, -0.08, 0.02, 4, 0.55, 5, -0.8, out=(-0.45, -0.1), mat="drum")

    # ── bridges, striped with polished bevels ──
    def bridge(name, pts, holes, jew, scr, up, order, out=(0, 0), z=(0.065, 0.13)):
        b = [obj(name, prism([smoothloop(pts)] + holes, *z), ["bridge", "bevel"], 0.022, 3)]
        for p in jew: b += jewel(*p, z[1], 0.045)
        for p in scr: b += screw(*p, z[1], 0.052)
        Part(name, b, up, order, out=out)
    bridge("barrelbridge", [(-1.60, .36), (-1.55, .78), (-1.1, 1.30), (-.48, 1.60), (-.06, 1.60), (-.04, 1.30), (-.34, 1.24), (-.98, 1.06), (-1.10, .62), (-.96, .30), (-.62, .14), (-.36, .22), (-.28, .02), (-.66, -.20), (-1.2, -.22), (-1.52, .0)], [], [(-0.84, -0.08)], [(-1.42, .30), (-.24, 1.47), (-1.2, 1.02)], 1.35, 8, (-0.25, 0.25))
    bridge("trainbridge", [(1.58, .32), (1.52, .80), (1.12, 1.30), (.56, 1.60), (.12, 1.60), (.16, 1.32), (.40, 1.10), (.36, .74), (.52, .48), (.40, .18), (.10, .17), (-.16, .10), (-.14, -.14), (.14, -.17), (.48, -.08), (.86, -.16), (1.3, -.10)], [arcband(1.18, 1.34, rad(24), rad(40), 10), smoothloop([(.80, .46), (1.02, .56), (.92, .88), (.72, 1.0), (.78, .74)], 6)], [(0.56, 0.80), (0.72, 0.18), (0, 0)], [(1.42, .24), (.28, 1.47), (1.06, 1.12)], 1.35, 8, (0.25, 0.25))

    # ── tourbillon: cage, balance, hairspring, escapement ──
    tx, ty = TB
    def at(objs, z=0):
        for o in objs: o.location = Vector(o.location) + Vector((tx, ty, z))
        return objs
    fixed = [obj("fixedwheel", prism([wheel(90, 0.56, 0)[0], circ(0.47, 72)], -0.235, -0.205), ["gear", "gearp"], 0.004, 2)]
    Part("fixedwheel", at(fixed), -1.15, 2, pivot=(tx, ty, 0))
    low = [obj("cagelow", prism([circ(0.455, 96), *[arcband(0.10, 0.395, rad(a + 9), rad(a + 111), 24) for a in (30, 150, 270)], circ(.02, 16)], -0.185, -0.160), ["steelb", "steelp"], 0.006, 2)]
    for a in (30, 150, 270): low.append(obj("pillar", lathe([(0.0005, -.17), (.024, -.17), (.024, -.13), (.014, -.11), (.014, .10), (.024, .12), (.024, .14), (0.0005, .14)], 24, False), "steelp", loc=(.425 * cos(rad(a)), .425 * sin(rad(a)), 0)))
    Part("cagelow", at(low), -0.55, 3, spin=("z", "cage"), pivot=(tx, ty, 0))
    esc = [obj("escape", prism(wheel(20, 0.125, 4, club=True), -0.135, -0.118), "steelp", 0.0025, 2), obj("escarbor", lathe([(0.0005, -.16), (.012, -.16), (.012, -.09), (0.0005, -.09)], 20, False), "steelp")]
    for o in esc: o.location = (0.27, 0.06, 0)
    fork = [obj("fork", prism([smoothloop([(.0, .03), (.10, .035), (.17, .09), (.205, .085), (.19, .05), (.15, .0), (.19, -.05), (.205, -.085), (.17, -.09), (.10, -.035), (.0, -.03), (-.03, 0)], 4)], -0.137, -0.12), "steelp", 0.003, 2), obj("pal1", prism([[(.17, .06), (.225, .075), (.22, .095), (.165, .08)]], -0.142, -0.115), "ruby"), obj("pal2", prism([[(.17, -.06), (.225, -.075), (.22, -.095), (.165, -.08)]], -0.142, -0.115), "ruby")]
    for o in fork: o.location = (0.02, 0.05, 0)
    Part("escapement", at(esc + fork), -0.12, 4, spin=("z", "cage"), out=(0.28, 0), pivot=(tx, ty, 0))
    rim = [(0.345 * cos(TAU * i / 96), 0.345 * sin(TAU * i / 96)) for i in range(96)]
    bal = [obj("balance", prism([rim, *[arcband(0.055, 0.300, rad(a + 7), rad(a + 83), 20) for a in (0, 90, 180, 270)], circ(.014, 16)], -0.055, -0.015), ["gearp", "gearp"], 0.006, 3)]
    for i in range(12):
        a = TAU * (i + .5) / 12; w = obj("weight", lathe([(0.0005, .0), (.017, .0), (.017, .034), (.012, .04), (0.0005, .04)], 24, False), "gearp"); w.data.transform(Matrix.Rotation(pi / 2, 4, "Y")); w.rotation_euler.z = a; w.location = (.342 * cos(a), .342 * sin(a), -0.035); bal.append(w)
    bal.append(obj("staff", lathe([(0.0005, -.15), (.012, -.15), (.018, -.06), (.05, -.05), (.05, -.012), (.018, 0), (.012, .10), (0.0005, .10)], 32, False), "steelp"))
    Part("balance", at(bal), 0.42, 5, spin=("z", "balance"), pivot=(tx, ty, 0))
    hs = [((0.045 + 0.155 * i / 520) * cos(i * TAU / 52), (0.045 + 0.155 * i / 520) * sin(i * TAU / 52), 0.03) for i in range(521)]
    Part("hairspring", at([obj("hairspring", tube(hs, 0.0034, 6), "blue"), obj("collet", lathe([(.014, .015), (.045, .015), (.045, .045), (.014, .045)], 32), "gearp")]), 0.72, 6, spin=("z", "breath"), pivot=(tx, ty, 0))
    top = [obj("cagetop", prism([smoothloop([p for a in (30, 150, 270) for p in ((.455 * cos(rad(a - 4)), .455 * sin(rad(a - 4))), (.455 * cos(rad(a + 4)), .455 * sin(rad(a + 4))), (.11 * cos(rad(a + 40)), .11 * sin(rad(a + 40))), (.085 * cos(rad(a + 60)), .085 * sin(rad(a + 60))), (.11 * cos(rad(a + 80)), .11 * sin(rad(a + 80))))], 7), circ(.03, 20)], 0.12, 0.147), ["steelb", "steelp"], 0.009, 3)] + jewel(0, 0, .147, .03)
    for a in (30, 150, 270): top += screw(.425 * cos(rad(a)), .425 * sin(rad(a)), .147, .024)
    Part("cagetop", at(top), 1.05, 7, spin=("z", "cage"), pivot=(tx, ty, 0))

    # ── dial side ──
    ch = [obj("chapter", lathe([(1.45, .165), (1.755, .165), (1.755, .245), (1.70, .245), (1.50, .215), (1.45, .205)], 256), "dial", 0.006, 2), obj("chapteredge", lathe([(1.435, .165), (1.455, .165), (1.455, .212), (1.435, .212)], 256), "polish", .004, 2)]
    for i in range(60):
        a = pi / 2 - TAU * i / 60; big = i % 5 == 0; l = 0.055 if big else 0.032; w = .0055 if big else .003
        t = obj("min", prism([[(-l / 2, -w), (l / 2, -w), (l / 2, w), (-l / 2, w)]], 0, .002), "print"); t.rotation_euler.z = a; t.location = (1.715 * cos(a), 1.715 * sin(a), .2455); ch.append(t)
    for i in range(12):
        if i == 6: continue
        a = pi / 2 - TAU * i / 12
        for d in ((-.034, .034) if i == 0 else (0,)):
            bm = bmesh.new(); L, W, Hh = .17, .024, .042
            v = [bm.verts.new(c) for c in ((-L / 2, -W, 0), (L / 2, -W, 0), (L / 2, W, 0), (-L / 2, W, 0), (-L / 2 + .02, 0, Hh), (L / 2 - .02, 0, Hh), (-L/2, -W, .018), (L/2, -W, .018), (L/2, W, .018), (-L/2, W, .018))]
            for f in ((0, 1, 2, 3), (0, 1, 7, 6), (1, 2, 8, 7), (2, 3, 9, 8), (3, 0, 6, 9), (6, 7, 5, 4), (8, 9, 4, 5), (9, 6, 4), (7, 8, 5)): bm.faces.new([v[k] for k in f])
            o = obj("index", mesh(bm), "polish", .002, 2, smooth=10); o.rotation_euler = (0, 0, a); o.location = (1.575 * cos(a) - d * sin(a), 1.575 * sin(a) + d * cos(a), .226); ch.append(o)
    Part("dial", ch, 1.95, 9, twist=-0.35)
    pl = [obj("nameplate", prism([smoothloop([(-.42, 1.13), (0, 1.10), (.42, 1.13), (.44, 1.24), (.40, 1.35), (0, 1.38), (-.40, 1.35), (-.44, 1.24)], 6)], .150, .172), ["frost", "bevel"], .008, 2), text("AWAN", .155, "polish", (0, 1.245, .176), .006), text("TOURBILLON", .05, "blue", (0, 1.152, .1735), .0012)]
    Part("nameplate", pl, 1.68, 9)
    rg = [obj("tring", lathe([(.59, .135), (.665, .135), (.665, .165), (.645, .185), (.61, .185), (.59, .165)], 128), "polish", .004, 2)]
    for a in (200, 340): rg += screw(.628 * cos(rad(a)), .628 * sin(rad(a)), .183, .022)
    Part("tring", at(rg), 1.45, 8, pivot=(tx, ty, 0))

    # ── hands: faceted, hollow near the centre, lume at the tip ──
    def hand(name, L, W, z, up, order, speed, mat="polish"):
        bm = bmesh.new(); t = .018; secs = [(-L * .20, W * .55), (-L * .05, W * .62), (L * .12, W * .5), (L * .55, W), (L * .93, W * .22), (L, .001)]
        rows = [[bm.verts.new((-w, y, 0)), bm.verts.new((-w, y, .006)), bm.verts.new((0, y, t)), bm.verts.new((w, y, .006)), bm.verts.new((w, y, 0))] for y, w in secs]
        for A, B in zip(rows, rows[1:]):
            for k in range(5): bm.faces.new((A[k], A[(k + 1) % 5], B[(k + 1) % 5], B[k]))
        bm.faces.new(rows[0]); bm.faces.new(rows[-1]); o = obj(name, mesh(bm), mat, .0012, 1, smooth=8, loc=(0, 0, z))
        lu = obj("lume", prism([[(-W * .30, L * .42), (W * .30, L * .42), (W * .42, L * .56), (0, L * .84), (-W * .42, L * .56)]], .0125, .0195), "lume", .001, 1, loc=(0, 0, z))
        hub = obj("hub", lathe([(.028, 0), (.082, 0), (.082, .018), (.07, .026), (.028, .026)], 64), mat, loc=(0, 0, z)); Part(name, [o, lu, hub], up, order, spin=("z", speed))
    hand("hour", .93, .062, .205, 2.28, 10, "hour"); hand("minute", 1.43, .050, .238, 2.50, 11, "minute")
    sec = [obj("second", prism([[(-.006, -.42), (.006, -.42), (.0035, 1.60), (-.0035, 1.60)]], .268, .275), "blue", .001, 1), obj("secweight", prism([arcband(.05, .085, 0, TAU * .999, 40)], .266, .277), "blue", .002, 1, loc=(0, -.40, 0)), obj("seccap", lathe([(0.0005, .262), (.055, .262), (.055, .282), (.045, .292), (0.0005, .296)], 48, False), "polish")]
    Part("second", sec, 2.72, 11, spin=("z", "second"))

    if strap: build_strap()
    return PARTS

def strap_path(sy, n=220):
    """Side view (y,z) of a strap lying as it does on a wrist-sized cushion."""
    pts = []
    L = 4.15 if sy > 0 else 4.45
    y, z, a = 2.13, -0.25, rad(-24)
    for i in range(n + 1):
        s = i / n; pts.append((y, z, a)); k = -(0.40 + 0.31 * math.sin(pi * min(1, s * 1.05)) ** 1.0) * (1.0)
        a += k * L / n; y += cos(a) * L / n; z += sin(a) * L / n
    return pts
def build_strap():
    for sy in (1, -1):
        P = strap_path(sy); n = len(P) - 1; bm = bmesh.new(); uvl = bm.loops.layers.uv.new(); ringv = []; K = 28
        half = lambda s: (1.02 - .17 * min(1, s * 1.15)) * (1 if s < .955 or sy > 0 else math.sqrt(max(0.02, 1 - ((s - .955) / .046) ** 2)))
        for i, (y, z, a) in enumerate(P):
            s = i / n; w = half(s); t = .15 - .07 * min(1, s * 1.6) ; ring = []
            for k in range(K):
                th = TAU * k / K; c, q = cos(th), sin(th)
                x = math.copysign(abs(c) ** .35, c) * w; h = math.copysign(abs(q) ** .55, q) * .5 * t * (1 + (.55 if q > 0 else 0) * (1 - (x / w) ** 2) * (1 - min(1, s * 1.3)))
                ring.append(bm.verts.new((x, sy * (y - sin(a) * h), z + cos(a) * h)))
            ringv.append(ring)
        for i in range(n):
            for k in range(K):
                f = bm.faces.new((ringv[i][k], ringv[i][(k + 1) % K], ringv[i + 1][(k + 1) % K], ringv[i + 1][k])); f.material_index = 0 if k < K / 2 else 1
                for lp, (ii, kk) in zip(f.loops, ((i, k), (i, k + 1), (i + 1, k + 1), (i + 1, k))): lp[uvl].uv = (lp.vert.co.x * .5, ii / n * 2.1 + (3 if sy < 0 else 0))
        bm.faces.new(ringv[0]); bm.faces.new(ringv[-1]); me = mesh(bm); st = [obj("strap", me, ["leather", "lining"], smooth=60)]
        # saddle stitching, each stitch its own little thread
        step = .083; acc = 0; last = None; k = 0
        for i in range(6, int(n * .93)):
            y, z, a = P[i]
            if last is None or math.hypot(y - last[0], z - last[1]) >= step:
                last = (y, z); s = i / n; t = .15 - .07 * min(1, s * 1.6)
                for sx in (1, -1):
                    x = sx * (half(s) - .085); hh = .5 * t * .97 + .012; c = Vector((x, sy * (y - sin(a) * hh), z + cos(a) * hh)); d = Vector((sx * .006, sy * cos(a) * .027, sin(a) * .027)); nn = Vector((0, -sy * sin(a), cos(a)))
                    st.append(obj("stitch", tube([tuple(c - d - nn * .014), tuple(c - d * .75), tuple(c), tuple(c + d * .75), tuple(c + d - nn * .014)], .0105, 8), "thread"))
        bar = obj("bar", lathe([(0.0005, -1.0), (.045, -1.0), (.045, 1.0), (0.0005, 1.0)], 32, False), "steelb"); bar.data.transform(Matrix.Rotation(pi / 2, 4, "Y")); bar.location = (0, sy * 2.32, -.36); st.append(bar)
        if sy > 0:   # pin buckle
            y, z, a = P[-1]; fr = []
            out = smoothloop([(-.95, -.06), (-.95, .34), (-.87, .44), (.87, .44), (.95, .34), (.95, -.06), (.90, -.12), (-.90, -.12)], 6); inn = [(-.86, -.01), (.86, -.01), (.86, .30), (-.86, .30)]
            b = obj("buckle", prism([out, inn], -.05, .05), ["polish", "polish"], .02, 4); tong = obj("tongue", prism([[(-.05, -.05), (.05, -.05), (.04, .42), (-.04, .42)]], .03, .07), "polish", .012, 3)
            for o in (b, tong): o.data.transform(Matrix(((1, 0, 0, 0), (0, cos(a), -sin(a), 0), (0, sin(a), cos(a), 0), (0, 0, 0, 1)))); o.location = (0, y, z); st.append(o)
        Part("strapA" if sy > 0 else "strapB", st, -2.9, 15, out=(0, sy * 1.6))

# ── pose ───────────────────────────────────────────────────────────────────
def smooth(x): x = max(0, min(1, x)); return x * x * x * (x * (6 * x - 15) + 10)
def pose(explode, t=0.0, clock=(10, 8, 50), gear=None):
    """explode: callable(part order) -> 0..1, or a number. t: seconds of running time."""
    for name, p in PARTS.items():
        e = explode(p, name) if callable(explode) else explode
        e, eo = e if isinstance(e, tuple) else (e, e)
        p.root.location = p.home + Vector((p.out[0] * eo, p.out[1] * eo, p.up * e))
        a = p.twist * e; ax = 2
        if p.spin:
            ax = "xyz".index(p.spin[0]); s = p.spin[1]
            h, m, c = clock
            if s == "hour": a = -TAU * ((h % 12) + m / 60) / 12
            elif s == "minute": a = -TAU * (m + c / 60) / 60
            elif s == "second": a = -TAU * c / 60
            elif s == "cage": a = TAU * t / 4                    # one turn in four seconds closes the loop
            elif s == "balance": a = TAU * t / 4 + rad(150) * sin(TAU * t / 1.0)
            elif s == "breath": a = TAU * t / 4 + rad(18) * sin(TAU * t / 1.0)
            else: a = s * (t if gear is None else gear) * .5 + e * 2.2 * (1 if s > 0 else -1)
        r = [0, 0, 0]; r[ax] = a; p.root.rotation_euler = r

# ── studio ─────────────────────────────────────────────────────────────────
def studio(w, h, samples=64, hdri="studio_small_09", transparent=True, strength=0.55):
    sc = bpy.context.scene; r = sc.render; r.engine = "CYCLES"
    pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "OPTIX"; pr.refresh_devices()
    for d in pr.devices: d.use = d.type == "OPTIX"
    c = sc.cycles; c.device = "GPU"; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"
    try: c.denoising_use_gpu = True
    except Exception: pass
    c.max_bounces = 10; c.glossy_bounces = 6; c.transmission_bounces = 8; c.transparent_max_bounces = 12; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6; c.film_transparent_glass = True
    r.use_persistent_data = True; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; r.film_transparent = transparent
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = 0.35
    r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"; r.image_settings.color_depth = "8"
    wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True; t = wd.node_tree; bg = t.nodes["Background"]
    e = t.nodes.new("ShaderNodeTexEnvironment"); e.image = bpy.data.images.load(f"{R}/hdri/{hdri}.exr"); mp = t.nodes.new("ShaderNodeMapping"); tc = t.nodes.new("ShaderNodeTexCoord")
    mp.inputs["Rotation"].default_value = (0, 0, rad(70)); t.links.new(tc.outputs["Generated"], mp.inputs[0]); t.links.new(mp.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength
    def area(loc, size, power, color, target=(0, 0, 0)):
        l = bpy.data.lights.new("a", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = power; l.color = color; o = bpy.data.objects.new("a", l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o
    area((-7, 5, 9), (5, 3), 900, (1, .95, .88)); area((9, 2, 5), (1.2, 8), 700, (.86, .93, 1)); area((-9, -3, 3), (1, 7), 420, (1, .86, .7)); area((0, -9, 6), (7, 1.2), 420, (1, 1, 1)); area((3.9, 4.7, 9.8), (3.4, 5), 340, (1, .97, .93)); area((1, 9, -4), (8, 2), 500, (1, .9, .8))
    cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 24; return co
def aim(cam, loc, target, lens=70, roll=0, fstop=None, focus=None):
    cam.location = loc; d = Vector(target) - Vector(loc); q = d.to_track_quat("-Z", "Y"); cam.rotation_euler = (q @ Euler((0, 0, roll)).to_quaternion()).to_euler(); cam.data.lens = lens
    cam.data.dof.use_dof = fstop is not None
    if fstop: cam.data.dof.aperture_fstop = fstop; cam.data.dof.focus_distance = (Vector(focus if focus is not None else target) - Vector(loc)).length
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import addon_utils; addon_utils.enable("cycles")
