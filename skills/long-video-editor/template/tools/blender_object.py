"""A glossy 3D object with an empty background for thumbnails, from an SVG icon or a short word. Needs Blender 4.2 or newer (free).
  node tools/icon.mjs ShieldExclamationPoint work/shield.svg
  blender -b --factory-startup -P tools/blender_object.py -- --svg work/shield.svg --out public/media/shield.png --colour "#ff3b30" --tile "#ffffff"
  blender -b --factory-startup -P tools/blender_object.py -- --text "₹0" --out public/media/zero.png --colour "#ffd23d" """
import argparse, math, re, sys
import xml.etree.ElementTree as ET
import bpy

p = argparse.ArgumentParser(); p.add_argument("--svg"); p.add_argument("--text"); p.add_argument("--font"); p.add_argument("--out", required=True)
p.add_argument("--colour", default="#ffd23d"); p.add_argument("--tile", help="colour of a rounded block behind the icon"); p.add_argument("--size", type=int, default=1400); p.add_argument("--turn", type=float, default=-24); p.add_argument("--samples", type=int, default=96)
a = p.parse_args(sys.argv[sys.argv.index("--") + 1:])
bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene


def paint(hexa, rough=0.22, coat=0.6):
    m = bpy.data.materials.new("paint"); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); n = int(hexa.lstrip("#"), 16)
    line = lambda v: (v / 255 / 12.92) if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4
    b.inputs["Base Color"].default_value = (line(n >> 16 & 255), line(n >> 8 & 255), line(n & 255), 1); b.inputs["Roughness"].default_value = rough
    if "Coat Weight" in b.inputs: b.inputs["Coat Weight"].default_value = coat
    return m


def strokes(svg):
    """The icon's lines as lists of points, 24 x 24 units, read with Blender's own path reader through a small curve sampler."""
    out = []; num = lambda e, k, d=0.0: float(e.get(k, d))
    def arc(x1, y1, rx, ry, phi, big, sweep, x2, y2):
        if not rx or not ry or (x1, y1) == (x2, y2): return [(x2, y2)]
        phi = math.radians(phi); c, s = math.cos(phi), math.sin(phi); dx, dy = (x1 - x2) / 2, (y1 - y2) / 2; x, y = c * dx + s * dy, -s * dx + c * dy; rx, ry = abs(rx), abs(ry); k = x * x / rx ** 2 + y * y / ry ** 2
        if k > 1: rx *= math.sqrt(k); ry *= math.sqrt(k)
        q = math.sqrt(max(0, (rx * rx * ry * ry - rx * rx * y * y - ry * ry * x * x) / (rx * rx * y * y + ry * ry * x * x))) * (-1 if big == sweep else 1); cx, cy = q * rx * y / ry, -q * ry * x / rx
        t1 = math.atan2((y - cy) / ry, (x - cx) / rx); t2 = math.atan2((-y - cy) / ry, (-x - cx) / rx); d = t2 - t1
        if sweep and d < 0: d += 2 * math.pi
        if not sweep and d > 0: d -= 2 * math.pi
        n = max(4, int(abs(d) * 12)); mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        return [(c * (cx + rx * math.cos(t1 + d * i / n)) - s * (cy + ry * math.sin(t1 + d * i / n)) + mx, s * (cx + rx * math.cos(t1 + d * i / n)) + c * (cy + ry * math.sin(t1 + d * i / n)) + my) for i in range(1, n + 1)]
    def path(d):
        need = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "T": 2, "A": 7, "Z": 0}; x = y = sx = sy = 0.0; last = None; line = []
        for cmd, body in re.findall(r"([MLHVCSQTAZmlhvcsqtaz])([^MLHVCSQTAZmlhvcsqtaz]*)", d):
            up = cmd.upper(); rel = cmd != up
            if up == "A":  # The two flags of an arc may be written without spaces.
                v = []; rest = body.strip()
                while rest:
                    k = len(v) % 7; m = re.match(r"[\s,]*([01])" if k in (3, 4) else r"[\s,]*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)", rest); v.append(float(m.group(1))); rest = rest[m.end():].strip()
            else: v = [float(z) for z in re.findall(r"[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?", body)]
            if up == "Z": line.append((sx, sy)); x, y = sx, sy; out.append((line, True)); line = []; last = None; continue
            for i in range(0, len(v), need[up]):
                w = v[i:i + need[up]]; ox, oy = (x, y) if rel else (0, 0)
                if up == "M" and i == 0:
                    if len(line) > 1: out.append((line, False))
                    x, y = w[0] + ox, w[1] + oy; sx, sy = x, y; line = [(x, y)]; continue
                if not line: line = [(x, y)]
                if up in "MLT" : x, y = w[0] + ox, w[1] + oy; line.append((x, y))
                elif up == "H": x = w[0] + ox; line.append((x, y))
                elif up == "V": y = w[0] + oy; line.append((x, y))
                elif up == "A": e = (w[5] + ox, w[6] + oy); line += arc(x, y, w[0], w[1], w[2], bool(w[3]), bool(w[4]), *e); x, y = e
                else:
                    if up == "S": c1 = (2 * x - last[0], 2 * y - last[1]) if last else (x, y); c2, e = (w[0] + ox, w[1] + oy), (w[2] + ox, w[3] + oy)
                    elif up == "Q": q = (w[0] + ox, w[1] + oy); e = (w[2] + ox, w[3] + oy); c1 = (x + 2 / 3 * (q[0] - x), y + 2 / 3 * (q[1] - y)); c2 = (e[0] + 2 / 3 * (q[0] - e[0]), e[1] + 2 / 3 * (q[1] - e[1]))
                    else: c1, c2, e = (w[0] + ox, w[1] + oy), (w[2] + ox, w[3] + oy), (w[4] + ox, w[5] + oy)
                    line += [tuple((1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3 for p0, p1, p2, p3 in zip((x, y), c1, c2, e)) for t in (k / 14 for k in range(1, 15))]; last = c2; x, y = e; continue
                last = None
        if len(line) > 1: out.append((line, False))
    for e in ET.parse(svg).getroot().iter():
        t = e.tag.split("}")[-1]
        if t == "path": path(e.get("d"))
        elif t == "line": out.append(([(num(e, "x1"), num(e, "y1")), (num(e, "x2"), num(e, "y2"))], False))
        elif t in ("polyline", "polygon"): z = [float(q) for q in re.findall(r"[-\d.]+", e.get("points"))]; out.append((list(zip(z[::2], z[1::2])), t == "polygon"))
        elif t in ("circle", "ellipse"): rx, ry = num(e, "rx", num(e, "r")), num(e, "ry", num(e, "r")); out.append(([(num(e, "cx") + rx * math.cos(k / 24 * math.pi), num(e, "cy") + ry * math.sin(k / 24 * math.pi)) for k in range(48)], True))
        elif t == "rect":
            x, y, w, h = (num(e, k) for k in ("x", "y", "width", "height")); r = num(e, "rx", num(e, "ry")); pts = []
            for cx, cy, s in ((x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)): pts += [(cx + r * math.cos(math.radians(s + k * 15)), cy + r * math.sin(math.radians(s + k * 15))) for k in range(7)] if r else [(cx, cy)]
            out.append((pts, True))
    return out


top = bpy.data.objects.new("all", None); scene.collection.objects.link(top)
if a.text:
    c = bpy.data.curves.new("word", "FONT"); c.body = a.text; c.extrude = 0.16; c.bevel_depth = 0.045; c.bevel_resolution = 6; c.align_x = "CENTER"; c.align_y = "CENTER"
    if a.font: c.font = bpy.data.fonts.load(a.font)
    o = bpy.data.objects.new("word", c); scene.collection.objects.link(o); bpy.context.view_layer.update(); o.scale = [2.5 / max(o.dimensions[:2])] * 3
else:
    c = bpy.data.curves.new("icon", "CURVE"); c.dimensions = "3D"; c.bevel_depth = 0.135; c.bevel_resolution = 8; c.use_fill_caps = True
    for pts, closed in strokes(a.svg):
        pts = [q for i, q in enumerate(pts) if not i or math.dist(q, pts[i - 1]) > 0.02]
        if closed and math.dist(pts[0], pts[-1]) < 0.05: pts = pts[:-1]
        if len(pts) < 2: pts = [pts[0], (pts[0][0] + 0.01, pts[0][1])]
        s = c.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = closed
        for q, (x, y) in zip(s.points, pts): q.co = ((x - 12) / 8, (12 - y) / 8, 0, 1)
        if not closed:  # Round ends, like the icon's own.
            for x, y in (pts[0], pts[-1]):
                bpy.ops.mesh.primitive_uv_sphere_add(radius=0.135, location=((x - 12) / 8, (12 - y) / 8, 0), segments=32, ring_count=16); b = bpy.context.object; b.data.materials.append(paint(a.colour)); b.parent = top; bpy.ops.object.shade_smooth()
    o = bpy.data.objects.new("icon", c); scene.collection.objects.link(o)
o.data.materials.append(paint(a.colour)); o.parent = top
if a.tile:
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.42)); b = bpy.context.object; b.scale = (3.3, 3.3, 0.5); bpy.ops.object.transform_apply(scale=True)
    m = b.modifiers.new("round", "BEVEL"); m.width = 0.28; m.segments = 10; bpy.ops.object.shade_smooth(); b.data.materials.append(paint(a.tile, 0.5, 0.15)); b.parent = top
top.rotation_euler = (math.radians(-14), math.radians(a.turn), math.radians(4))
for at, power, size in (((-4, 4, 6), 520, 3.5), ((5, 1, 4), 260, 2.5), ((0, -4, 3), 130, 4), ((2, 5, -3), 420, 3)):
    l = bpy.data.lights.new("light", "AREA"); l.energy = power; l.size = size; q = bpy.data.objects.new("light", l); q.location = at; scene.collection.objects.link(q); t = q.constraints.new("TRACK_TO"); t.target = top; t.track_axis = "TRACK_NEGATIVE_Z"; t.up_axis = "UP_Y"
world = bpy.data.worlds.new("sky"); scene.world = world; world.use_nodes = True; next(n for n in world.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (0.75, 0.82, 1, 1); next(n for n in world.node_tree.nodes if n.type == "BACKGROUND").inputs[1].default_value = 0.45
cam = bpy.data.cameras.new("eye"); cam.lens = 70; e = bpy.data.objects.new("eye", cam); e.location = (0, 0, 10.2 if a.tile else 8.4); scene.collection.objects.link(e); scene.camera = e
r = scene.render; r.engine = "CYCLES"; r.resolution_x = r.resolution_y = a.size; r.film_transparent = True; r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"; scene.view_settings.view_transform = "Standard"
scene.cycles.samples = a.samples; scene.cycles.use_denoising = True
prefs = bpy.context.preferences.addons["cycles"].preferences
for kind in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
    try: prefs.compute_device_type = kind; prefs.get_devices()
    except Exception: continue
    if any(d.type == kind for d in prefs.devices):
        for d in prefs.devices: d.use = d.type == kind
        scene.cycles.device = "GPU"; break
r.filepath = bpy.path.abspath(a.out) if a.out.startswith("//") else __import__("os").path.abspath(a.out); bpy.ops.render.render(write_still=True); print("made", r.filepath)
