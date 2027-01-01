"""DAR — the villa behind the smart-home app, path traced in layers.

Metres, Z up, the garden side faces -Y. Every view is rendered once per sky and
once per group of lights with everything else dark, so the app can add them up
in the browser: any switch, any hour, still a photograph.

blender -b --factory-startup -P villa.py -- <views> <layers> [--scale 1] [--samples 128] [--out dir]
"""
import bpy, bmesh, json, math, os, sys, random, argparse, time
from math import pi, sin, cos, radians as rad
from mathutils import Vector, Matrix
import numpy as np
R = os.environ.get("RENDER_DIR", "E:/Dev x wep/_render")
ap = argparse.ArgumentParser(); ap.add_argument("views"); ap.add_argument("layers"); ap.add_argument("--scale", type=float, default=1); ap.add_argument("--samples", type=int, default=128); ap.add_argument("--out", default=R + "/out/villa"); ap.add_argument("--cpu", action="store_true"); ap.add_argument("--grass", type=int, default=2600)
ap.add_argument("--fast", action="store_true"); ap.add_argument("--step", type=int, default=1)
A = ap.parse_args(sys.argv[sys.argv.index("--") + 1:])
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils; addon_utils.enable("cycles")
sc = bpy.context.scene; root = sc.collection

# ── materials ──────────────────────────────────────────────────────────────
def new(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree, m.node_tree.nodes["Principled BSDF"]
def img(path, data=False):
    i = bpy.data.images.load(path, check_existing=True)
    if data: i.colorspace_settings.name = "Non-Color"
    return i
def pbr(name, tex, size, tint=(1, 1, 1), rough=1.0, bump=1.0, disp=0.01, rot=0, sat=1.0, spec=.5, blend=.15):
    """Photographed surface laid on by box projection: size is how many metres one tile covers."""
    m, t, b = new(name); N = t.nodes; L = t.links
    tc = N.new("ShaderNodeTexCoord"); mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1 / size,) * 3; mp.inputs["Rotation"].default_value = rot if isinstance(rot, tuple) else (0, 0, rot); L.new(tc.outputs["Object"], mp.inputs[0])
    def im(s, data):
        n = N.new("ShaderNodeTexImage"); n.image = img(f"{R}/tex/{tex}_{s}.jpg", data); n.projection = "BOX"; n.projection_blend = blend; L.new(mp.outputs[0], n.inputs[0]); return n.outputs[0]
    hs = N.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = sat; L.new(im("col", False), hs.inputs["Color"])
    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1; mx.inputs["B"].default_value = (*tint, 1); L.new(hs.outputs[0], mx.inputs["A"])
    # large, faint weathering so no wall is one flat tone
    ns = N.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = .45; ns.inputs["Detail"].default_value = 6; L.new(tc.outputs["Object"], ns.inputs["Vector"])
    mr = N.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value = .82; mr.inputs["To Max"].default_value = 1.12; L.new(ns.outputs[0], mr.inputs[0])
    m2 = N.new("ShaderNodeVectorMath"); m2.operation = "SCALE"; L.new(mx.outputs["Result"], m2.inputs[0]); L.new(mr.outputs[0], m2.inputs["Scale"]); L.new(m2.outputs[0], b.inputs["Base Color"])
    rm = N.new("ShaderNodeMath"); rm.operation = "MULTIPLY"; rm.inputs[1].default_value = rough; rm.use_clamp = True; L.new(im("rough", True), rm.inputs[0]); L.new(rm.outputs[0], b.inputs["Roughness"])
    bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = disp; L.new(im("disp", True), bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    b.inputs["Specular IOR Level"].default_value = spec; return m
def plain(name, color, rough=.5, metal=0, coat=0):
    m, t, b = new(name); b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; b.inputs["Coat Weight"].default_value = coat; return m
def emit(name, strength, color=(1, 1, 1)):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = strength; o = t.nodes.new("ShaderNodeOutputMaterial"); t.links.new(e.outputs[0], o.inputs[0]); m["e"] = strength; return m
def glass(name, tint=(.93, .97, .96)):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N = t.nodes; L = t.links
    tr = N.new("ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = (*tint, 1); gl = N.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = .004
    ns = N.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = .7; tc = N.new("ShaderNodeTexCoord"); L.new(tc.outputs["Object"], ns.inputs["Vector"]); bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .05; bp.inputs["Distance"].default_value = .05; L.new(ns.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], gl.inputs["Normal"])
    lw = N.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .5; pw = N.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 5; L.new(lw.outputs["Facing"], pw.inputs[0]); ma = N.new("ShaderNodeMath"); ma.operation = "MULTIPLY_ADD"; ma.inputs[1].default_value = .92; ma.inputs[2].default_value = .045; L.new(pw.outputs[0], ma.inputs[0])   # the same from inside and outside
    mx = N.new("ShaderNodeMixShader"); L.new(ma.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(gl.outputs[0], mx.inputs[2]); o = N.new("ShaderNodeOutputMaterial"); L.new(mx.outputs[0], o.inputs[0]); return m
def water():
    m = bpy.data.materials.new("water"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N = t.nodes; L = t.links
    g = N.new("ShaderNodeBsdfGlass"); g.inputs["IOR"].default_value = 1.33; g.inputs["Color"].default_value = (.80, .97, .98, 1); g.inputs["Roughness"].default_value = 0
    tc = N.new("ShaderNodeTexCoord"); h = None
    for sca, st in ((1.3, .05), (4.2, .014)):
        ns = N.new("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = sca; ns.inputs["Detail"].default_value = 2; ns.inputs["Distortion"].default_value = .6; L.new(tc.outputs["Object"], ns.inputs["Vector"]); bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .5; bp.inputs["Distance"].default_value = st; L.new(ns.outputs[0], bp.inputs["Height"])
        if h: L.new(h, bp.inputs["Normal"])
        h = bp.outputs[0]
    L.new(h, g.inputs["Normal"]); tr = N.new("ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = (.72, .93, .95, 1); lp = N.new("ShaderNodeLightPath"); mm = N.new("ShaderNodeMath"); mm.operation = "MAXIMUM"; L.new(lp.outputs["Is Shadow Ray"], mm.inputs[0]); L.new(lp.outputs["Is Diffuse Ray"], mm.inputs[1])
    mx = N.new("ShaderNodeMixShader"); L.new(mm.outputs[0], mx.inputs[0]); L.new(g.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2]); o = N.new("ShaderNodeOutputMaterial"); L.new(mx.outputs[0], o.inputs[0]); return m
def mosaic():
    m, t, b = new("mosaic"); N = t.nodes; L = t.links; tc = N.new("ShaderNodeTexCoord"); br = N.new("ShaderNodeTexBrick"); mp = N.new("ShaderNodeMapping"); L.new(tc.outputs["Object"], mp.inputs[0]); L.new(mp.outputs[0], br.inputs["Vector"])
    br.offset = 0; br.inputs["Scale"].default_value = 1; br.inputs["Brick Width"].default_value = .05; br.inputs["Row Height"].default_value = .05; br.inputs["Mortar Size"].default_value = .0022
    br.inputs["Color1"].default_value = (.10, .34, .38, 1); br.inputs["Color2"].default_value = (.22, .50, .52, 1); br.inputs["Mortar"].default_value = (.6, .66, .64, 1); L.new(br.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .25; return m
def solar():
    m, t, b = new("solar"); N = t.nodes; L = t.links; tc = N.new("ShaderNodeTexCoord"); br = N.new("ShaderNodeTexBrick"); L.new(tc.outputs["Object"], br.inputs["Vector"]); br.offset = 0; br.inputs["Scale"].default_value = 1; br.inputs["Brick Width"].default_value = .165; br.inputs["Row Height"].default_value = .165; br.inputs["Mortar Size"].default_value = .0028
    br.inputs["Color1"].default_value = (.006, .010, .030, 1); br.inputs["Color2"].default_value = (.009, .015, .042, 1); br.inputs["Mortar"].default_value = (.25, .28, .32, 1); L.new(br.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .22; b.inputs["Coat Weight"].default_value = 1; b.inputs["Coat Roughness"].default_value = .03; return m
M = dict(
    conc=pbr("conc", "concrete_wall_008", 3.4, (1.25, 1.21, 1.14), .95, .5, .008, sat=.6), plaster=pbr("plaster", "white_plaster_02", 2.4, (.96, .93, .88), 1, .35, .006, sat=.6),
    stone=pbr("stone", "stacked_stone_wall", 2.0, (1.05, 1, .93), 1, 1, .05, sat=.7), oak=pbr("oak", "oak_veneer_01", 1.6, (.95, .86, .74), .85, .3, .002), walnut=pbr("walnut", "mocha_oak_veneer", 1.4, (1, .9, .8), .8, .3, .002),
    slat=pbr("slat", "mocha_oak_veneer", 1.5, (1.25, 1.0, .78), .9, .4, .002, rot=(rad(90), 0, 0)), floor=pbr("floor", "wood_floor", 2.2, (1, .96, .9), .7, .4, .004), deck=pbr("deck", "wood_floor_deck", 2.0, (1.45, 1.38, 1.0), 1, .9, .012, sat=.5),
    tile=pbr("tile", "stone_tiles_02", 2.6, (1.0, .97, .92), .9, .5, .006, sat=.55), marble=pbr("marble", "marble_01", 1.8, (1, 1, 1), .5, .1, .001), lawn=pbr("lawn", "leafy_grass", 2.4, (.60, .80, .44), 1, 1, .05),
    boucle=pbr("boucle", "rough_linen", .35, (1.05, 1.0, .93), 1, 1, .008, sat=.5), linen=pbr("linen", "rough_linen", .6, (.96, .93, .88), 1, .6, .004), rug=pbr("rug", "wool_boucle", .8, (.78, .72, .64), 1, 1, .02),
    black=plain("black", (.018, .018, .02), .38, .6), steel=plain("steel", (.6, .6, .62), .25, 1), brass=plain("brass", (.78, .56, .30), .22, 1), glass=glass("glass"), water=water(), mosaic=mosaic(), solar=solar(), gravel=pbr("gravel", "concrete_wall_008", 1.2, (.7, .67, .62), 1, 1, .03))
# upholstery: the weave gives the relief, the colour stays plain
for k, col in (("boucle", (.74, .70, .62)), ("linen", (.62, .60, .55))):
    nt = M[k].node_tree; b = nt.nodes["Principled BSDF"]; nt.links.remove(b.inputs["Base Color"].links[0]); b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Sheen Weight"].default_value = .25
# sheer curtain: lets light through
m, t, b = new("sheer"); b.inputs["Base Color"].default_value = (.92, .90, .86, 1); b.inputs["Roughness"].default_value = 1; b.inputs["Transmission Weight"].default_value = 0
tl = t.nodes.new("ShaderNodeBsdfTranslucent"); tl.inputs[0].default_value = (.92, .88, .80, 1); tp = t.nodes.new("ShaderNodeBsdfTransparent"); a1 = t.nodes.new("ShaderNodeMixShader"); a1.inputs[0].default_value = .55; a2 = t.nodes.new("ShaderNodeMixShader"); a2.inputs[0].default_value = .22
t.links.new(b.outputs[0], a1.inputs[1]); t.links.new(tl.outputs[0], a1.inputs[2]); t.links.new(a1.outputs[0], a2.inputs[1]); t.links.new(tp.outputs[0], a2.inputs[2]); t.links.new(a2.outputs[0], t.nodes["Material Output"].inputs[0]); M["sheer"] = m

# ── geometry helpers ───────────────────────────────────────────────────────
def add(name, me, mat, bevel=0, segs=3, smooth=True):
    o = bpy.data.objects.new(name, me); root.objects.link(o); me.materials.append(M[mat] if isinstance(mat, str) else mat)
    if bevel: b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = segs; b.limit_method = "ANGLE"
    if smooth:
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=rad(40))
    return o
def box(x0, x1, y0, y1, z0, z1, mat, bevel=.012, name="box", segs=2):
    """Vertices stay in world metres, so projected textures run on from one piece to the next."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = ((x0 + x1) / 2 + v.co.x * (x1 - x0), (y0 + y1) / 2 + v.co.y * (y1 - y0), (z0 + z1) / 2 + v.co.z * (z1 - z0))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return add(name, me, mat, min(bevel, (x1 - x0) / 3, (y1 - y0) / 3, (z1 - z0) / 3), segs)
def cyl(x, y, z0, z1, r, mat, n=32, r2=None, name="cyl"):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=z1 - z0); bmesh.ops.translate(bm, verts=bm.verts, vec=(x, y, (z0 + z1) / 2)); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return add(name, me, mat, min(.004, r / 4), 2)
def cushion(x0, x1, y0, y1, z0, z1, mat, r=.09, rot=None):
    o = box(x0, x1, y0, y1, z0, z1, mat, 0, "cushion"); o.data.set_sharp_from_angle(angle=pi)
    b = o.modifiers.new("b", "BEVEL"); b.width = r; b.segments = 6; s = o.modifiers.new("s", "SUBSURF"); s.levels = s.render_levels = 2; tx = bpy.data.textures.new("c", "CLOUDS"); tx.noise_scale = .35; d = o.modifiers.new("d", "DISPLACE"); d.texture = tx; d.strength = .035; d.texture_coords = "GLOBAL"
    if rot: o.matrix_world = Matrix.Translation(rot[0]) @ Matrix.Rotation(rot[1], 4, rot[2]) @ Matrix.Translation(-Vector(rot[0]))
    return o
def curtain(x0, x1, y, z0, z1, axis="x", mat="sheer", folds=9, amp=.055):
    bm = bmesh.new(); n = int(folds * 14); V = []
    for i in range(n + 1):
        u = i / n; a = u * folds * 2 * pi; w = x0 + (x1 - x0) * u; d = amp * (sin(a) + .35 * sin(a * .37 + 1.3)); col = []
        for k in range(9): q = k / 8; e = d * (.75 + .45 * (1 - q)) ; p = (w + .01 * sin(a * 2 + q * 3), y + e) ; col.append(bm.verts.new((p[0], p[1], z0 + (z1 - z0) * q) if axis == "x" else (p[1], p[0], z0 + (z1 - z0) * q)))
        V.append(col)
    for A_, B_ in zip(V, V[1:]):
        for k in range(8): bm.faces.new((A_[k], B_[k], B_[k + 1], A_[k + 1]))
    me = bpy.data.meshes.new("curtain"); bm.to_mesh(me); bm.free(); return add("curtain", me, mat)
LIB = {}
# Most plant files hold several plants side by side, each at several levels of detail: pick one.
PICK = {"decorative_book_set_01": ["magazine_01_cover8", "magazine_01_cover7"], "pachira_aquatica_01": ["pachira_aquatica_01_leaves_d", "pachira_aquatica_01_bark_d"], "calathea_orbifolia_01": ["calathea_orbifolia_01_a"], "anthurium_botany_01": ["anthurium_botany_01_a"],
        "island_tree_01": ["island_tree_01_LOD1"], "quiver_tree_01": ["quiver_tree_01_LOD1"], "fern_02/a": ["fern_02_b"], "fern_02/b": ["fern_02_c"], "shrub_02/a": ["shrub_02_a_LOD0"], "shrub_02/b": ["shrub_02_b_LOD0"], "shrub_02/c": ["shrub_02_c_LOD0"], "shrub_02/d": ["shrub_02_d_LOD0"]}
def asset(name):
    """A scanned or modelled CC0 piece from Poly Haven, as a collection that can be placed many times."""
    if name in LIB: return LIB[name]
    f = name.split("/")[0]; p = f"{R}/models/{f}/{f}.blend"; c = bpy.data.collections.new("lib_" + name)
    if not os.path.exists(p): print("missing", name); LIB[name] = (c, Vector((0, 0, 0)), Vector((1, 1, 1))); return LIB[name]
    with bpy.data.libraries.load(p, link=False) as (src, dst): dst.objects = [q for q in src.objects if name not in PICK or any(q.startswith(w) for w in PICK[name])]
    obs = [o for o in dst.objects if o and o.type in ("MESH", "EMPTY", "CURVE")]
    for o in obs: c.objects.link(o)
    tmp = bpy.data.scenes.new("tmp"); tmp.collection.children.link(c); tmp.view_layers[0].update(); lo = Vector((1e9,) * 3); hi = -lo
    for o in obs:
        if o.type != "MESH": continue
        for q in o.bound_box: w = o.matrix_world @ Vector(q); lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
    bpy.data.scenes.remove(tmp); LIB[name] = (c, lo, hi); print("asset", name, [round(x, 2) for x in hi - lo], len(obs), "polys", sum(len(o.data.polygons) for o in obs if o.type == "MESH"), flush=True); return LIB[name]
def put(name, x, y, z, rot=0, scale=1, height=None, only=None):
    c, lo, hi = asset(name); s = scale if height is None else height / max(.001, (hi - lo).z); e = bpy.data.objects.new(name, None); e.instance_type = "COLLECTION"; e.instance_collection = c; root.objects.link(e)
    mid = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z)); e.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rad(rot), 4, "Z") @ Matrix.Scale(s, 4) @ Matrix.Translation(-mid); return e

# ── lights, in the groups the app can switch ───────────────────────────────
GROUP = {k: [] for k in ("living", "bed", "roof", "garden", "pool")}
def strip(g, x0, x1, y0, y1, z0, z1, e=18): o = box(x0, x1, y0, y1, z0, z1, emit(f"e_{g}_{len(GROUP[g])}", e), 0, "strip"); GROUP[g].append(o); return o
def lamp(g, kind, loc, power, size=.1, to=None, angle=70, blend=.6):
    l = bpy.data.lights.new("l", kind); l.energy = power
    if kind == "SPOT": l.spot_size = rad(angle); l.spot_blend = blend; l.shadow_soft_size = size
    elif kind == "AREA": l.size = size
    else: l.shadow_soft_size = size
    o = bpy.data.objects.new("l", l); root.objects.link(o); o.location = loc; o.rotation_euler = ((Vector(to) if to else Vector(loc) - Vector((0, 0, 1))) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); GROUP[g].append(o); return o
def downlight(g, x, y, z, power=35, angle=85): cyl(x, y, z - .012, z + .004, .055, "black"); o = cyl(x, y, z - .014, z - .011, .04, emit(f"e_{g}_d{len(GROUP[g])}", 30)); GROUP[g].append(o); lamp(g, "SPOT", (x, y, z - .03), power, .04, None, angle, .8)

# ── ground, garden walls, pool ─────────────────────────────────────────────
px0, px1, py0, py1 = 1.2, 5.4, -10.2, -3.4                       # pool opening
def ring(mat, x0, x1, y0, y1, z0, z1, **k):
    box(x0, px0, y0, y1, z0, z1, mat, **k); box(px1, x1, y0, y1, z0, z1, mat, **k); box(px0, px1, y0, py0, z0, z1, mat, **k); box(px0, px1, py1, y1, z0, z1, mat, **k)
box(-60, -1.4, -60, 40, -.6, -.06, "lawn", 0); box(7.6, 60, -60, 40, -.6, -.06, "lawn", 0); box(-1.4, 7.6, -60, -12.2, -.6, -.06, "lawn", 0); box(-1.4, 7.6, 6, 40, -.6, -.06, "lawn", 0)
ring("deck", -1.4, 7.6, -12.2, -2.4, -.3, .0, bevel=.006); box(-7.2, 7.6, -2.4, 6.2, -.3, .02, "tile", .006)
box(-7.2, -1.4, -4.6, -2.4, -.3, .0, "tile", .006)
box(px0 - .28, px1 + .28, py0 - .28, py0, .0, .035, "tile", .01); box(px0 - .28, px1 + .28, py1, py1 + .28, .0, .035, "tile", .01); box(px0 - .28, px0, py0, py1, .0, .035, "tile", .01); box(px1, px1 + .28, py0, py1, .0, .035, "tile", .01)
d = -1.5
box(px0, px1, py0, py1, d - .1, d, "mosaic", 0); box(px0 - .1, px0, py0, py1, d, 0, "mosaic", 0); box(px1, px1 + .1, py0, py1, d, 0, "mosaic", 0); box(px0, px1, py0 - .1, py0, d, 0, "mosaic", 0); box(px0, px1, py1, py1 + .1, d, 0, "mosaic", 0)
for i in range(3): box(px0, px1, py1 - .35 * (i + 1), py1 - .35 * i, d, -.3 - .28 * i, "mosaic", .01)
w = box(px0, px1, py0, py1, d - .05, -.085, "water", 0, "water")
for y in (-4.9, -6.4, -7.9, -9.3):
    for x, s in ((px0 + .012, 1), (px1 - .012, -1)):
        bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=32, radius=.085); bm.transform(Matrix.Translation((x, y, -.62)) @ Matrix.Rotation(rad(90 * s), 4, "Y")); me = bpy.data.meshes.new("pl"); bm.to_mesh(me); bm.free(); o = add("pl", me, emit(f"e_pool{y}{s}", 60, (.75, .97, 1))); GROUP["pool"].append(o)
        l = lamp("pool", "AREA", (x + .03 * s, y, -.62), 75, .2, (x + s, y, -.75)); l.data.color = (.62, .95, 1)
# garden wall, clad and lit, with planting in front
box(-13, 14, -24.3, -24, -.1, 2.1, "plaster"); box(-13.3, -13, -24, 12, -.1, 2.3, "plaster"); box(13.7, 14, -24, 12, -.1, 2.3, "plaster"); box(-13, 14, 11.7, 12, -.1, 2.6, "plaster")
for i in range(9): box(-4.3, -2.5, -5.5 - 1.02 * i - .82, -5.5 - 1.02 * i, -.14, -.02, "tile", .012)

# ── ground floor ───────────────────────────────────────────────────────────
Z0, Z1 = .02, 3.3
box(-6.2, 5.2, -1.6, 5.4, .02, .05, "floor", .002)
box(-6.2, 5.2, 5.4, 5.7, 0, Z1, "plaster"); box(4.9, 5.2, 1.6, 5.4, 0, Z1, "conc")
box(-6.5, -6.15, -2.3, 5.7, 0, Z1, "stone", .02); box(-3.4, -3.05, 3.1, 5.4, 0, Z1, "stone", .02)
box(-7.0, 6.9, -3.3, 6.1, Z1, 3.68, "conc", .03, segs=3); box(-6.1, 4.9, -1.5, 5.4, Z1 - .03, Z1, "plaster", 0)
box(-6.15, 4.88, -1.64, -1.56, .05, .12, "black", .004); box(-6.15, 4.88, -1.64, -1.56, Z1 - .09, Z1 - .01, "black", .004)
for x in (-6.13, -3.95, -1.75, .45, 2.65, 4.84): box(x - .028, x + .028, -1.65, -1.55, .05, Z1, "black", .004)
for a, b_ in ((-6.1, -3.98), (-3.92, -1.78), (2.68, 4.81)): box(a, b_, -1.606, -1.594, .12, Z1 - .09, "glass", 0, "glass")
box(-.0, 2.62, -1.566, -1.554, .12, Z1 - .09, "glass", 0, "glass")                          # one leaf slid open
box(4.86, 4.9, -1.55, 1.6, .05, .12, "black", .004); box(4.875, 4.887, -1.55, 1.6, .12, Z1, "glass", 0, "glass"); box(4.85, 4.91, .0, .06, .05, Z1, "black", .004)
for x in (6.5, 3.1): box(x - .06, x + .06, -3.06, -2.94, 0, Z1, "black", .006)
curtain(-6.0, -4.9, -1.32, .07, Z1 - .04, folds=8); curtain(3.9, 4.78, -1.32, .07, Z1 - .04, folds=7)
# living room
box(-3.0, 2.3, .1, 3.7, .05, .075, "rug", .01)
put("sofa_02", -2.55, 1.5, .05, 90, 1.0); put("mid_century_lounge_chair", 1.55, .35, .05, -60); put("modern_arm_chair_01", -.6, 3.35, .05, 8)
put("modern_coffee_table_01", -.85, 1.5, .075, 90)
put("ceramic_vase_03", -.85, 1.75, .46, 0, height=.2); put("pachira_aquatica_01", -2.55, 4.7, .05, 40, height=2.1); put("potted_plant_04", -5.55, -.9, .05, 0, height=.85); put("calathea_orbifolia_01", 4.4, .5, .05, 10, height=.95)
box(.3, 4.0, 5.0, 5.4, .32, .74, "walnut", .008)
for i in range(4): box(.32 + .92 * i, 1.2 + .92 * i, 4.985, 5.0, .345, .72, "walnut", .004)
put("ceramic_vase_01", .8, 5.2, .74, 0, height=.42); put("ceramic_vase_03", 1.15, 5.18, .74, 0, height=.28); put("hanging_picture_frame_01", 2.5, 5.37, 1.35, 0, height=1.1)
for i in range(38): box(-3.0 + .078 * i, -2.96 + .078 * i, 5.34, 5.4, .05, Z1 - .03, "slat", .004)
# dining, further in
box(-5.9, -3.9, 1.3, 2.35, .74, .78, "walnut", .01, segs=3); box(-5.5, -5.4, 1.45, 2.2, .05, .74, "black", .006); box(-4.4, -4.3, 1.45, 2.2, .05, .74, "black", .006); put("ceramic_vase_03", -4.9, 1.8, .78, 0, height=.3)
for x in (-5.4, -4.9, -4.4): cyl(x, 1.82, 1.72, 1.98, .11, "brass", r2=.03); cyl(x, 1.82, 1.98, Z1, .004, "black", 8); o = cyl(x, 1.82, 1.715, 1.725, .085, emit(f"e_din{x}", 25)); GROUP["living"].append(o); lamp("living", "SPOT", (x, 1.82, 1.70), 30, .06, None, 120)
strip("living", -6.1, 4.85, 5.28, 5.30, Z1 - .06, Z1 - .05, 30); strip("living", .35, 3.95, 5.05, 5.07, .30, .31, 25)
for x in (-2.4, -.5, 1.4, 3.4):
    for y in (.0, 2.2, 4.2): downlight("living", x, y, Z1 - .03, 38)
lamp("living", "AREA", (-.4, 1.9, Z1 - .1), 60, 2.5); lamp("living", "AREA", (-.4, 1.9, 2.3), 55, 4, (-.4, 1.9, 3)).visible_glossy = False

# ── first floor: a concrete frame, hung over the terrace ───────────────────
a0, a1, b0, b1, c0, c1 = -2.6, 6.7, -3.6, 5.2, 3.68, 7.0
box(a0, a1, b0, b1, c0, c0 + .28, "conc", .025, segs=3); box(a0, a1, b0, b1, c1 - .28, c1, "conc", .025, segs=3); box(a0, a0 + .28, b0, b1, c0 + .28, c1 - .28, "conc", 0); box(a1 - .28, a1, b0, b1, c0 + .28, c1 - .28, "conc", 0); box(a0 + .28, a1 - .28, b1 - .2, b1, c0 + .28, c1 - .28, "plaster")
f = c0 + .28; h1 = c1 - .28
box(a0 + .28, a1 - .28, -2.2, b1 - .2, f, f + .03, "floor", .002); box(a0 + .28, a1 - .28, b0 + .1, -2.25, f, f + .03, "deck", .002)
for i in range(6): x = a0 + .3 + 1.742 * i; box(x - .024, x + .024, -2.27, -2.19, f, h1, "black", .004)
box(a0 + .28, a1 - .28, -2.27, -2.19, h1 - .07, h1, "black", .004); box(a0 + .28, a1 - .28, -2.27, -2.19, f + .03, f + .09, "black", .004); box(a0 + .3, a1 - .3, -2.236, -2.224, f + .09, h1 - .07, "glass", 0, "glass")
for i in range(17): box(3.2 + .19 * i, 3.245 + .19 * i, b0 + .12, b0 + .34, f + .02, h1 - .02, "slat", .005)
box(a0 + .3, 3.1, b0 + .09, b0 + .104, f - .02, f + 1.02, "glass", 0, "glass"); box(a0 + .3, 3.1, b0 + .075, b0 + .12, f + 1.02, f + 1.05, "black", .004)
curtain(a0 + .35, a0 + 1.5, -1.95, f + .04, h1 - .02, folds=9); curtain(2.2, 3.5, -1.95, f + .04, h1 - .02, folds=9)
box(-.75, 1.95, 4.86, 5.0, f, f + 1.35, "walnut", .01); cushion(-.45, 1.65, 2.7, 4.85, f + .16, f + .44, "linen", .07); cushion(-.5, 1.7, 2.6, 4.1, f + .36, f + .54, "boucle", .07); box(-.5, 1.7, 2.65, 4.86, f + .04, f + .2, "walnut", .01)
for x in (-.3, .68): cushion(x, x + .85, 4.3, 4.75, f + .46, f + .72, "linen", .08, ((x, 4.5, f + .5), rad(-25), "X"))
for x in (-.98, 2.18): box(x - .22, x + .22, 4.5, 4.95, f + .05, f + .48, "walnut", .008); cyl(x, 4.72, f + .48, f + .74, .03, "brass"); o = cyl(x, 4.72, f + .74, f + .98, .13, emit(f"e_bed{x}", 10), r2=.10); GROUP["bed"].append(o); lamp("bed", "POINT", (x, 4.6, f + 1.1), 25, .12)
strip("bed", a0 + .4, a1 - .4, b1 - .3, b1 - .28, h1 - .05, h1 - .04, 30); strip("bed", a0 + .4, a1 - .4, b0 + .45, b0 + .47, h1 - .012, h1 - .002, 26)
for x in (-1.5, .6, 2.7, 4.8):
    for y in (-1.2, 1.6): downlight("bed", x, y, h1, 32)
put("hanging_picture_frame_01", 4.2, 4.96, f + 1.0, 0, height=1.0)

# ── roof: stone tower, lounge, pergola, solar ──────────────────────────────
box(-6.5, -3.4, 1.0, 5.7, 3.68, 9.9, "stone", .025); box(-6.7, -3.2, .8, 5.9, 9.9, 10.06, "conc", .02)
box(-5.3, -4.6, .985, 1.0, 5.2, 9.0, "black", .004); box(-5.25, -4.65, .975, .985, 5.25, 8.95, "glass", 0, "glass")
box(-6.9, -2.7, -3.2, .95, 3.68, 3.72, "deck", .004)
box(-6.9, -2.65, -3.22, -3.206, 3.68, 4.72, "glass", 0, "glass"); box(-6.9, -2.65, -3.235, -3.19, 4.72, 4.75, "black", .004); box(-6.91, -6.896, -3.2, 1.0, 3.68, 4.72, "glass", 0, "glass"); box(-6.925, -6.88, -3.2, 1.0, 4.72, 4.75, "black", .004)
g0 = c1
box(a0 + .05, a1 - .05, b0 + .05, b1 - .05, g0, g0 + .05, "gravel", 0)
box(a0, a1, b0, b0 + .18, g0, g0 + .34, "conc", .015); box(a0, a1, b1 - .18, b1, g0, g0 + .34, "conc", .015); box(a0, a0 + .18, b0 + .18, b1 - .18, g0, g0 + .34, "conc", .015); box(a1 - .18, a1, b0 + .18, b1 - .18, g0, g0 + .34, "conc", .015)
box(-2.3, 1.7, -3.3, 2.2, g0 + .05, g0 + .1, "deck", .004)
for x in (-2.2, 1.6):
    for y in (-3.1, 2.0): box(x - .05, x + .05, y - .05, y + .05, g0 + .1, g0 + 2.7, "black", .005)
for y in (-3.1, 2.0): box(-2.4, 1.8, y - .05, y + .05, g0 + 2.6, g0 + 2.76, "black", .005)
for i in range(22): box(-2.35 + .192 * i, -2.30 + .192 * i, -3.35, 2.25, g0 + 2.76, g0 + 2.9, "slat", .005)
for (x0, x1, y0, y1) in ((-2.0, .9, 1.0, 1.85), (-2.0, -1.15, -1.1, 1.0)):
    box(x0, x1, y0, y1, g0 + .12, g0 + .3, "walnut", .01); cushion(x0, x1, y0, y1, g0 + .3, g0 + .5, "boucle", .07)
cushion(-2.0, .9, 1.62, 1.86, g0 + .46, g0 + .86, "boucle", .09); cushion(-2.02, -1.8, -1.05, 1.0, g0 + .46, g0 + .86, "boucle", .09)
for x, y, r_ in ((-1.4, 1.5, 12), (.45, 1.5, -10), (-1.7, -.6, 80)): cushion(x - .22, x + .22, y - .07, y + .07, g0 + .5, g0 + .9, "linen", .07, ((x, y, g0 + .5), rad(r_), "Z"))
put("coffee_table_round_01", -.2, .1, g0 + .1); put("potted_plant_01", 1.25, 1.5, g0 + .1, 0, height=1.0); put("anthurium_botany_01", 1.25, -2.8, g0 + .1, 0, height=.7)
strip("roof", -2.15, 1.55, -3.03, -3.01, g0 + 2.585, g0 + 2.598, 40); strip("roof", -2.15, 1.55, 1.93, 1.95, g0 + 2.585, g0 + 2.598, 40); strip("roof", -1.95, .85, .97, .985, g0 + .11, g0 + .12, 25)
lamp("roof", "AREA", (-.3, -.5, g0 + 2.55), 90, 2.4)
for r_ in range(3):
    for k in range(3):
        x = 2.25 + 1.42 * k; y = -2.9 + 2.35 * r_; o = box(0, 1.34, 0, 2.0, 0, .04, "solar", .003); fr = box(-.02, 1.36, -.02, 2.02, -.02, .03, "steel", .004)
        for q in (o, fr): q.matrix_world = Matrix.Translation((x, y, g0 + .18)) @ Matrix.Rotation(rad(14), 4, "X")
        for lx in (.1, 1.24): box(x + lx - .02, x + lx + .02, y + 1.86, y + 1.9, g0 + .04, g0 + .62, "steel", .003)

# ── garden ─────────────────────────────────────────────────────────────────
def lounger(x, y, r_):
    P = [box(-.36, .36, -1.0, 1.0, .2, .26, "walnut", .01)] + [box(sx - .03, sx + .03, sy - .03, sy + .03, 0, .2, "black", .004) for sx in (-.3, .3) for sy in (-.9, .9)] + [cushion(-.35, .35, -1.0, .25, .26, .38, "linen", .05), cushion(-.35, .35, .2, 1.0, .26, .38, "linen", .05, ((0, .22, .3), rad(34), "X"))]
    for o in P: o.matrix_world = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rad(r_), 4, "Z") @ o.matrix_world
lounger(6.5, -6.2, 90); lounger(6.5, -7.7, 90); put("outdoor_table_chair_set_01", -4.2, -3.3, .0, 20)
for (n, x, y, hgt, r_) in (("island_tree_01", -9.2, -5.5, 7.5, 20), ("island_tree_01", 10.6, 1.5, 8.5, 130), ("quiver_tree_01", 9.6, -11.5, 4.2, 0), ("island_tree_01", -10, 7.5, 9, 60), ("island_tree_01", 3, 15, 10, 200), ("island_tree_01", -8, 17, 11, 250), ("island_tree_01", 12.5, 9.5, 9, 10), ("island_tree_01", -16, -2, 9, 80), ("island_tree_01", 18, -8, 9, 300)):
    put(n, x, y, -.08, r_, height=hgt)
for i in range(110):
    s = random.random(); x, y = random.choice(((-12.2 + random.random() * 1.6, -13 + 23 * s), (12.2 + random.random() * 1.2, -23 + 33 * s), (-12 + 25 * s, 10.3 + random.random()), (-6.9 + random.random() * .3, -1.5 + 7 * s)))
    put(random.choice(("shrub_02/a", "shrub_02/b", "shrub_02/c", "shrub_02/d", "fern_02/a")), x, y, -.08, random.random() * 360, height=.7 + random.random() * .9)
for i in range(16): put(random.choice(("shrub_02/b", "fern_02/a", "fern_02/b")), 7.95 + random.random() * .5, -12 + 9.4 * i / 15, -.08, random.random() * 360, height=.55 + random.random() * .4)
for i in range(12): put(random.choice(("fern_02/a", "fern_02/b", "shrub_02/d")), -1.9 + random.random() * .3, -12 + 7 * i / 11, -.08, random.random() * 360, height=.4 + random.random() * .3)
# real blades where a camera can see them: one dense square metre and a half, laid like turf
def green(m):
    """The scans are late-summer grass; an irrigated lawn is greener."""
    if not m or m.get("green"): return m
    m["green"] = 1; t = m.node_tree
    for b in [n for n in t.nodes if n.type == "BSDF_PRINCIPLED"]:
        k = b.inputs["Base Color"]
        if not k.links: continue
        x = t.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs["Factor"].default_value = 1; x.inputs["B"].default_value = (.60, .92, .46, 1); src = k.links[0].from_socket; t.links.new(src, x.inputs["A"]); t.links.new(x.outputs["Result"], k)
    return m
def turf(size=1.5, tufts=1500):
    src = []
    for f in ("grass_medium_01", "grass_bermuda_01"):
        with bpy.data.libraries.load(f"{R}/models/{f}/{f}.blend") as (a, b_): b_.objects = [q for q in a.objects if "LOD" not in q or q.endswith("LOD1")]
        src += [o for o in b_.objects if o and o.type == "MESH" and 5 < len(o.data.polygons) < 90 and o.dimensions.z < .3]
    c = bpy.data.collections.new("turf"); obs = []
    for o in src:
        # every kind of tuft becomes one mesh holding all its copies
        bm = bmesh.new(); k = max(1, tufts // len(src))
        for _ in range(k):
            t_ = bmesh.new(); t_.from_mesh(o.data); t_.transform(Matrix.Translation((random.uniform(-size / 2, size / 2), random.uniform(-size / 2, size / 2), 0)) @ Matrix.Rotation(random.random() * 2 * pi, 4, "Z") @ Matrix.Scale(random.uniform(.4, .75), 4)); me = bpy.data.meshes.new("t"); t_.to_mesh(me); t_.free(); bm.from_mesh(me); bpy.data.meshes.remove(me)
        me = bpy.data.meshes.new("turf"); bm.to_mesh(me); bm.free()
        for q in o.data.materials: me.materials.append(green(q))
        n = bpy.data.objects.new("turf", me); c.objects.link(n)
    return c
if A.grass:
    tc_ = turf()
    for i in range(-9, 9):
        for k in range(-14, -2):
            x, y = i * 1.5, k * 1.5
            if -2.1 < x < 8.3 and y > -12.9: continue
            e = bpy.data.objects.new("turf", None); e.instance_type = "COLLECTION"; e.instance_collection = tc_; root.objects.link(e); e.location = (x, y, -.065); e.rotation_euler.z = random.randrange(4) * pi / 2
for y in (-5.9, -8.0, -10.1, -12.2):
    for x in (-4.65, -2.15): cyl(x, y, -.1, .42, .028, "black", 20); o = cyl(x, y, .40, .455, .034, emit(f"e_g{x}{y}", 40), 20); GROUP["garden"].append(o); cyl(x, y, .455, .47, .05, "black", 24); lamp("garden", "POINT", (x, y, .36), 9, .03)
for x, y, to in ((-8.6, -6.3, (-9.2, -5.5, 5)), (10.1, .6, (10.6, 1.5, 6)), (9.2, -12.3, (9.6, -11.5, 3)), (-7.1, -2.7, (-6.5, 0, 3)), (-6.0, -4.5, (-5.6, 1, 8))): lamp("garden", "SPOT", (x, y, .05), 130, .05, to, 60)
for i in range(7): lamp("garden", "SPOT", (-11 + 4 * i, 10.9, .1), 45, .05, (-11 + 4 * i, 11.7, 1.6), 90)
strip("garden", -6.9, 6.8, -3.16, -3.14, Z1 - .012, Z1 - .002, 22)

# ── views, skies, render ───────────────────────────────────────────────────
VIEW = {  # camera, target, vertical field of view
    "home": ((-9.4, -22.2, 1.9), (.1, 0, 2.3), 57), "living": ((4.1, 4.5, 1.62), (-2.3, -.1, -.55), 74), "pool": ((4.9, -14.4, 1.35), (1.6, -1.0, 2.0), 62), "energy": ((9.6, -9.8, 13.2), (1.2, .6, 6.2), 52)}
SKY = {  # panorama, compass angle the sun should shine from (0 = +X, -90 = the garden side), strength
    "day": ("kloofendal_48d_partly_cloudy_puresky", -118, 1.0), "gold": ("qwantani_late_afternoon_puresky", -38, 1.0), "sunset": ("belfast_sunset_puresky", -72, 1.0), "dusk": ("qwantani_dusk_2_puresky", -84, 1.0), "night": ("qwantani_moon_noon_puresky", -60, 1.0)}
def sun_at(im):
    """Compass angle of the brightest part of a panorama."""
    w, h = im.size; x = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(x); g = x.reshape(h, w, 4)[h // 2:, :, 1]; cs = 32; k = (h // 2 // cs, w // cs); q = g[:k[0] * cs, :k[1] * cs].reshape(k[0], cs, k[1], cs).mean((1, 3)); u = (np.unravel_index(q.argmax(), q.shape)[1] + .5) / k[1]; a = (u - .5) * 2 * pi
    return math.degrees(math.atan2(-sin(a), cos(a)))
W, H = int(960 * A.scale), int(2078 * A.scale)
r = sc.render; r.engine = "CYCLES"; pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "OPTIX"; pr.refresh_devices()
for q in pr.devices: q.use = q.type == "OPTIX"
c = sc.cycles; c.device = "CPU" if A.cpu else "GPU"; r.threads_mode = "FIXED" if A.cpu else "AUTO"; r.threads = 6; c.samples = A.samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .015; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 9; c.diffuse_bounces = 5; c.transparent_max_bounces = 24; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 8
try: c.texture_limit_render = "2048"
except Exception: pass
r.use_persistent_data = True; r.resolution_x, r.resolution_y = W, H; r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_depth = "16"; r.image_settings.color_mode = "RGB"
wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True; wt = wd.node_tree; bg = wt.nodes["Background"]; env = wt.nodes.new("ShaderNodeTexEnvironment"); wm = wt.nodes.new("ShaderNodeMapping"); tc = wt.nodes.new("ShaderNodeTexCoord"); wt.links.new(tc.outputs["Generated"], wm.inputs[0]); wt.links.new(wm.outputs[0], env.inputs[0]); wt.links.new(env.outputs[0], bg.inputs[0])
cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); root.objects.link(co); sc.camera = co; cam.sensor_fit = "VERTICAL"; cam.clip_end = 500
# the soft bounce a photographer adds indoors by day, never seen itself
GROUP["bounce"] = []; FILL = lamp("bounce", "AREA", (-.4, 1.9, 1.9), 420, 4.5, (-.4, 1.9, 3))
FILL.visible_glossy = FILL.visible_camera = False; GROUP.pop("bounce"); FILL.hide_render = True
def fill(k): FILL.hide_render = k not in ("day", "gold") or not (A.views.startswith("walk") or A.views == "living")
def light(on):
    for g, obs in GROUP.items():
        for o in obs: o.hide_render = g != on
def view(v):
    l, t_, fov = VIEW[v]; co.location = l; co.rotation_euler = (Vector(t_) - Vector(l)).to_track_quat("-Z", "Y").to_euler(); cam.angle_y = rad(fov)
def mask_material(white):
    m = bpy.data.materials.new("mask"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new("ShaderNodeEmission"); e.inputs[1].default_value = white; o = t.nodes.new("ShaderNodeOutputMaterial"); t.links.new(e.outputs[0], o.inputs[0]); return m
def depth_material():
    m = bpy.data.materials.new("z"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); cd = t.nodes.new("ShaderNodeCameraData"); dv = t.nodes.new("ShaderNodeMath"); dv.operation = "DIVIDE"; dv.inputs[0].default_value = 1; t.links.new(cd.outputs["View Z Depth"], dv.inputs[1]); e = t.nodes.new("ShaderNodeEmission"); t.links.new(dv.outputs[0], e.inputs[1]); o = t.nodes.new("ShaderNodeOutputMaterial"); t.links.new(e.outputs[0], o.inputs[0]); return m
os.makedirs(A.out, exist_ok=True); vl = bpy.context.view_layer

# ── the walk: the camera leaves one view, goes through the house and arrives exactly at the next ──
def aim(v, turns=0): l, t_, fov = VIEW[v]; d_ = Vector(t_) - Vector(l); return (*l, math.atan2(d_.y, d_.x) + turns * 2 * pi, math.atan2(d_.z, math.hypot(d_.x, d_.y)), fov)
def deg(x, y, z, yaw, pitch, fov): return (x, y, z, rad(yaw), rad(pitch), fov)
WALK = {  # frames, then the stops on the way: place, compass heading, tilt, field of view
    "home-living": (72, [aim("home"), deg(-4.4, -14.0, 1.75, 66, 1, 60), deg(-1.5, -6.6, 1.62, 82, 0, 64), deg(-.86, -1.7, 1.55, 84, -3, 68), deg(.5, 1.1, 1.54, 112, -7, 72), deg(2.5, 3.1, 1.58, 168, -11, 74), aim("living", 1)]),
    "living-pool": (72, [aim("living", 1), deg(2.3, 2.9, 1.56, 226, -8, 72), deg(.1, .7, 1.55, 250, -4, 68), deg(-.86, -2.0, 1.55, 275, -4, 66), deg(-.3, -6.5, 1.55, 330, -8, 64), deg(1.6, -12.2, 1.5, 400, -6, 63), aim("pool", 1)]),
    "pool-energy": (48, [aim("pool"), deg(6.8, -15.4, 4.2, 112, 0, 60), deg(9.0, -13.6, 9.2, 120, -18, 55), aim("energy")])}
def along(P, u):
    u = min(.99999, max(0, u)); u = u * u * (3 - 2 * u) * .75 + u * .25
    D = [0]
    for a_, b_ in zip(P, P[1:]): D.append(D[-1] + math.dist(a_[:3], b_[:3]) + 1.9 * abs(b_[3] - a_[3]))
    x = u * D[-1]; i = next(k for k in range(len(P) - 1) if D[k + 1] >= x); h = D[i + 1] - D[i]; t = (x - D[i]) / h; o = []
    for k in range(6):      # monotone-ish cubic through the stops
        m = lambda j: 0 if j in (0, len(P) - 1) else ((P[j + 1][k] - P[j - 1][k]) / (D[j + 1] - D[j - 1]))
        m0 = m(i) if i else (P[1][k] - P[0][k]) / h; m1 = m(i + 1) if i + 1 < len(P) - 1 else (P[i + 1][k] - P[i][k]) / h
        o.append((2 * t**3 - 3 * t * t + 1) * P[i][k] + (t**3 - 2 * t * t + t) * h * m0 + (3 * t * t - 2 * t**3) * P[i + 1][k] + (t**3 - t * t) * h * m1)
    return o
def stand(q):
    x, y, z, yaw, pitch, fov = q; co.location = (x, y, z); co.rotation_euler = Vector((cos(yaw) * cos(pitch), sin(yaw) * cos(pitch), sin(pitch))).to_track_quat("-Z", "Y").to_euler(); cam.angle_y = rad(fov)
def gains(seg, u, y):   # how far the lens opens for sky and lamps: the same numbers as develop.py and the app
    G = {"home": (1, 3), "living": (1.7, 4), "pool": (1, 2.6), "energy": (1, 3)}; (s0, l0), (s1, l1) = (G[q] for q in seg.split("-"))
    if "living" in seg: u = min(1, max(0, (y + 5.5) / 6.5)); u = u * u * (3 - 2 * u); u = u if seg.endswith("living") else 1 - u
    return s0 + (s1 - s0) * u, l0 + (l1 - l0) * u
if A.fast: c.denoiser = "OPTIX"; c.max_bounces = 6; c.diffuse_bounces = 3; c.adaptive_threshold = .04
if A.views.startswith("walk:"):
    seg = A.views[5:]; n_, P = WALK[seg]; od = f"{A.out}/{seg}"; os.makedirs(od, exist_ok=True)
    def sky(k): n, turn, st = SKY[k]; env.image = bpy.data.images.load(f"{R}/hdri/{n}.exr", check_existing=True); wm.inputs["Rotation"].default_value = (0, 0, rad(sun_at(env.image) - turn)); bg.inputs[1].default_value = st; fill(k)
    json.dump([(lambda q: (q[1], q[2]))(along(P, i / (n_ - 1))) for i in range(n_)], open(f"{od}/path.json", "w"))
    for k in A.layers.split(","):
        if k in ("eve", "mix"):       # the app's evening: what is left of the sunset over a dusk sky
            light(None); sky("dusk"); bg.inputs[1].default_value = .376
            e2 = wt.nodes.new("ShaderNodeTexEnvironment"); e2.image = bpy.data.images.load(f"{R}/hdri/{SKY['sunset'][0]}.exr"); m2 = wt.nodes.new("ShaderNodeMapping"); m2.inputs["Rotation"].default_value = (0, 0, rad(sun_at(e2.image) - SKY["sunset"][1])); b2 = wt.nodes.new("ShaderNodeBackground"); b2.inputs[1].default_value = .21; ad = wt.nodes.new("ShaderNodeAddShader"); wo = next(q for q in wt.nodes if q.type == "OUTPUT_WORLD")
            wt.links.new(tc.outputs["Generated"], m2.inputs[0]); wt.links.new(m2.outputs[0], e2.inputs[0]); wt.links.new(e2.outputs[0], b2.inputs[0]); wt.links.new(bg.outputs[0], ad.inputs[0]); wt.links.new(b2.outputs[0], ad.inputs[1]); wt.links.new(ad.outputs[0], wo.inputs[0])
        elif k in SKY: light(None); sky(k)
        if k in ("lamps", "mix"):                # every lamp in the house, in the colours the app gives them
            fill("")
            if k == "lamps":
                bg.inputs[1].default_value = 0
                if "b2" in dir(): b2.inputs[1].default_value = 0
            for g, obs in GROUP.items():
                tint = (1, .752, .51) if g in ("living", "bed") else (1, .72, .42)
                for o in obs:
                    o.hide_render = False
                    if g == "pool": continue
                    if o.type == "LIGHT": o.data.color = tint
                    else:
                        for q in o.data.materials:
                            for nd in q.node_tree.nodes:
                                if nd.type == "EMISSION": nd.inputs[0].default_value = (*tint, 1)
        for i in range(0, n_, A.step):
            p = f"{od}/{k}-{i:03d}.exr"
            if os.path.exists(p): continue
            s = time.time(); q = along(P, i / (n_ - 1)); stand(q)
            if k == "mix": a_, b_ = gains(seg, i / (n_ - 1), q[1]); bg.inputs[1].default_value = .376 * a_ / b_; b2.inputs[1].default_value = .21 * a_ / b_
            r.filepath = p; bpy.ops.render.render(write_still=True); print("T", seg, k, i, round(time.time() - s, 1), flush=True)
    sys.exit()
for v in A.views.split(","):
    view(v)
    for k in A.layers.split(","):
        p = f"{A.out}/{v}-{k}.exr"; fill("")
        if os.path.exists(p): continue
        s = time.time(); vl.material_override = None; c.samples = A.samples; c.use_denoising = True
        gl = [o for o in root.objects if o.name.startswith(("glass", "water", "curtain"))]
        for o in gl: o.hide_render = k == "depth" or k == "water" and not o.name.startswith("water")
        pool_ = bpy.data.objects["water"]; pool_.data.materials[0] = mask_material(1) if k == "water" else M["water"]
        if k in SKY:
            n, turn, st = SKY[k]; light(None); env.image = bpy.data.images.load(f"{R}/hdri/{n}.exr", check_existing=True); wm.inputs["Rotation"].default_value = (0, 0, rad(sun_at(env.image) - turn)); bg.inputs[1].default_value = st; fill(k)
        elif k == "depth": light(None); bg.inputs[1].default_value = 0; vl.material_override = depth_material(); c.samples = 4; c.use_denoising = False
        elif k == "water":      # where the pool shows, so its surface can move: everything else is held out
            light(None); bg.inputs[1].default_value = 0; c.samples = 8; c.use_denoising = False
        else: light(k); bg.inputs[1].default_value = 0
        r.filepath = p; bpy.ops.render.render(write_still=True); print("T", v, k, round(time.time() - s, 1), flush=True)
