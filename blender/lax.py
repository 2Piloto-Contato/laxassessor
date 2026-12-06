"""Laxassessor: modelo ANTIGO do Lax no Blender (bpy), da primeira versão (geleia com saia).
O Lax atual (gota de goma com moeda e bracinhos) é feito em lax3d.js, e as imagens
(art/lax-3d.png, ícones, splash) saem dele, com blender/compose.js.
Uso: python3 lax.py <saida_dir> [amostras]"""
import bpy, math, sys, os
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 96
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [a]

def mat(name, color, rough=0.3, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexc(color); b.inputs["Roughness"].default_value = rough
    for k, v in kw.items(): b.inputs[k].default_value = v
    return m

# ---------- corpo: gota esculpida (superfície de revolução + saia ondulada) ----------
import bmesh
SEG = 128
prof = [(0.0, 0.03)]
for i in range(1, 7):                                   # base que "derrete" no chão
    a = math.pi / 2 * i / 6
    prof.append((1.22 + 0.18 * math.sin(a), 0.14 - 0.12 * math.cos(a)))
for i in range(1, 9):                                   # parede mole que afina subindo
    t = i / 8
    prof.append((1.40 - 0.30 * t ** 0.7, 0.14 + 0.56 * t))
for i in range(1, 25):                                  # cúpula arredondada
    a = math.pi / 2 * i / 24
    prof.append((1.10 * math.cos(a) ** 0.8, 0.70 + 1.32 * math.sin(a)))
prof[-1] = (0.0, prof[-1][1])
bm = bmesh.new(); rings = []
for (r, z) in prof:
    ring = []
    for j in range(SEG):
        th = 2 * math.pi * j / SEG
        w = max(0.0, 1 - z / 1.0) ** 1.4                  # lóbulos irregulares só embaixo
        f = 1 + w * (0.09 * math.sin(5 * th + 0.4) + 0.05 * math.sin(9 * th + 1.3) + 0.035 * math.sin(3 * th + 2.1))
        rr = r * f if r > 0 else 0
        lean = 0.05 * (z / 2.0) ** 2                       # leve inclinação, mais vivo
        ring.append(bm.verts.new((rr * math.cos(th) + lean, rr * math.sin(th) * 0.92, z)))
    rings.append(ring)
for k in range(len(rings) - 1):
    A, B = rings[k], rings[k + 1]
    for j in range(SEG):
        j2 = (j + 1) % SEG
        vs = [A[j], A[j2], B[j2], B[j]]
        if len(set(vs)) >= 3:
            try: bm.faces.new(vs)
            except ValueError: pass
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new("Lax"); bm.to_mesh(me); bm.free()
lax = bpy.data.objects.new("Lax", me); sc.collection.objects.link(lax)
for p in me.polygons: p.use_smooth = True
lax.modifiers.new("sub", 'SUBSURF').levels = 1
lax.modifiers["sub"].render_levels = 2
tex = bpy.data.textures.new("goo", 'CLOUDS'); tex.noise_scale = 0.9
dsp = lax.modifiers.new("goo", 'DISPLACE'); dsp.texture = tex; dsp.strength = 0.06; dsp.mid_level = 0.5
bpy.context.view_layer.update()

gel = mat("Gel", "#0a7034", 0.28)
gb = gel.node_tree.nodes["Principled BSDF"]
gb.inputs["Subsurface Weight"].default_value = 0.3
gb.inputs["Subsurface Radius"].default_value = (0.3, 1.0, 0.35)
gb.inputs["Subsurface Scale"].default_value = 0.35
gb.inputs["Transmission Weight"].default_value = 0.08
gb.inputs["IOR"].default_value = 1.36
gb.inputs["Coat Weight"].default_value = 0.35
gb.inputs["Coat Roughness"].default_value = 0.2
gb.inputs["Specular IOR Level"].default_value = 0.35
lax.data.materials.append(gel)

# ---------- rosto ----------
def surface_y(x, z):
    """encontra a frente da superfície do corpo (eixo -Y) por raycast"""
    dg = bpy.context.evaluated_depsgraph_get()
    ok, loc, nor, *_ = sc.ray_cast(dg, Vector((x, -5, z)), Vector((0, 1, 0)))
    return (loc, nor) if ok else (Vector((x, -0.9, z)), Vector((0, -1, 0)))

def sphere(name, loc, scale, m, rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    if rot: o.rotation_euler = rot
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

eye_m = mat("Olho", "#1a1230", 0.15, **{"Coat Weight": 1.0, "Coat Roughness": 0.02})
white = mat("Brilho", "#ffffff", 0.2, **{"Emission Strength": 3.0})
white.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (1, 1, 1, 1)
cheek = mat("Bochecha", "#ff7f9c", 0.5, **{"Alpha": 0.75})
mouth_m = mat("Boca", "#1a1230", 0.3)

def decal(name, loc, nor, sx, sy, depth, m, spin=0.0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = (sx, sy, depth)
    q = nor.to_track_quat('Z', 'Y'); o.rotation_euler = q.to_euler()
    o.rotation_euler.rotate_axis('Z', spin)
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
for sx in (-1, 1):
    loc, nor = surface_y(0.40 * sx + 0.03, 1.28)
    decal("Olho", loc, nor, 0.15, 0.21, 0.07, eye_m)
    decal("Brilho", loc + nor * 0.06 + Vector((0.05, 0, 0.08)), nor, 0.055, 0.055, 0.02, white)
    decal("Brilho2", loc + nor * 0.06 + Vector((-0.05, 0, -0.08)), nor, 0.025, 0.025, 0.01, white)
    cl, cn = surface_y(0.72 * sx + 0.02, 0.98)
    decal("Bochecha", cl + cn * 0.005, cn, 0.17, 0.10, 0.02, cheek)

# boca: curva sorridente com espessura
cv = bpy.data.curves.new("Boca", 'CURVE'); cv.dimensions = '3D'; cv.bevel_depth = 0.03; cv.bevel_resolution = 6
sp = cv.splines.new('BEZIER'); sp.bezier_points.add(2)
for i, x in enumerate((-0.17, 0, 0.17)):
    z = 1.03 if i != 1 else 0.95
    loc, nor = surface_y(x + 0.02, z)
    p = sp.bezier_points[i]; p.co = loc + nor * 0.01; p.handle_left_type = p.handle_right_type = 'AUTO'
mo = bpy.data.objects.new("Boca", cv); sc.collection.objects.link(mo); cv.materials.append(mouth_m)

# gotinha que escorreu do lado
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=(1.42, -0.72, 0.08))
d = bpy.context.active_object; d.scale = (0.2, 0.18, 0.1); bpy.ops.object.shade_smooth(); d.data.materials.append(gel)

# ---------- chão que só pega sombra ----------
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
floor = bpy.context.active_object; floor.is_shadow_catcher = True

# ---------- luzes de estúdio ----------
def area(name, loc, energy, size, color="#ffffff", target=(0, 0, 0.9)):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = energy; l.size = size; l.color = hexc(color)[:3]
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    d = Vector(target) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
area("Key", (-3.2, -4.0, 4.2), 900, 7, "#fff6ee")
area("Fill", (4.0, -3.0, 1.8), 280, 4, "#e9e0ff")
area("Rim", (1.5, 3.8, 3.6), 900, 6, "#d8ffe4")
area("Top", (0, 0, 6), 250, 5)
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = hexc("#efe8ff")
w.node_tree.nodes["Background"].inputs[1].default_value = 0.6

# ---------- câmera ----------
cam = bpy.data.cameras.new("Cam"); cam.lens = 70
co = bpy.data.objects.new("Cam", cam); sc.collection.objects.link(co); sc.camera = co
def aim(loc, target):
    co.location = loc; d = Vector(target) - Vector(loc); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True; sc.render.film_transparent = True
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'

def render(name, w, h, loc, target, lens=70):
    cam.lens = lens; aim(loc, target)
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.filepath = os.path.join(OUT, name); bpy.ops.render.render(write_still=True)
    print("ok", name)

jobs = sys.argv[3].split(",") if len(sys.argv) > 3 else ["lax"]
if "lax" in jobs: render("lax-3d.png", 1024, 1024, (0, -8.0, 2.4), (0, 0, 1.0))
if "splash" in jobs: render("lax-splash-src.png", 1080, 1080, (0, -9.0, 2.6), (0, 0, 0.95))
