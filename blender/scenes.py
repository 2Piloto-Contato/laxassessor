"""Laxassessor: renderiza os cenários de fundo do Lax no Blender (bpy).
A câmera é a mesma do Lax 3D (lax3d.js), só que com o campo de visão K vezes maior:
o centro da imagem é o centro da caixa do Lax e o chão fica em z = 0, onde ele pisa.
Uso: python3 scenes.py <cena> <saida.png> [amostras] [largura]"""
import bpy, bmesh, math, random, sys
from mathutils import Vector

NAME = sys.argv[1]; OUT = sys.argv[2]
SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 64
W = int(sys.argv[4]) if len(sys.argv) > 4 else 1200
K = 3.2  # a imagem mostra K vezes a altura da caixa do Lax
random.seed(7)
EXPO = [0.0]; DISC = [False]; ROT = float(sys.argv[5]) if len(sys.argv) > 5 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1.0]

def mat(name, color, rough=0.5, metal=0.0, emit=None, strength=0.0, bump=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = lin(emit); b.inputs["Emission Strength"].default_value = strength
    if bump:
        scale, amt = bump
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 8
        tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = amt
        nt.links.new(n.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m

def tint_noise(m, c2, scale=4.0):
    """mistura duas cores com ruído (variação natural)"""
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 6
    tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs[6].default_value = b.inputs["Base Color"].default_value[:]
    mix.inputs[7].default_value = lin(c2)
    nt.links.new(n.outputs["Fac"], mix.inputs[0]); nt.links.new(mix.outputs[2], b.inputs["Base Color"])
    return m

def obj(mesh_obj, m):
    mesh_obj.data.materials.append(m); return mesh_obj

def plane(size, loc, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=size, location=loc, rotation=rot); return obj(bpy.context.object, m)

def cube(loc, dim, m, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.scale = (dim[0] / 2, dim[1] / 2, dim[2] / 2)
    if bevel:
        bpy.ops.object.transform_apply(scale=True)
        md = o.modifiers.new("b", "BEVEL"); md.width = bevel; md.segments = 3
    return obj(o, m)

def cyl(loc, r, depth, m, rot=(0, 0, 0), verts=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); return obj(o, m)

def torus(loc, R, r, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=96, minor_segments=16)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); return obj(o, m)

def sphere(loc, r, m, seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); return obj(o, m)

def area(loc, target, power, size, color="#ffffff", shape="RECTANGLE", sy=None):
    bpy.ops.object.light_add(type="AREA", location=loc); l = bpy.context.object
    l.data.energy = power; l.data.color = lin(color)[:3]; l.data.shape = shape; l.data.size = size
    if sy: l.data.size_y = sy
    d = Vector(target) - Vector(loc); l.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); return l

def point(loc, power, color="#ffffff", radius=0.2):
    bpy.ops.object.light_add(type="POINT", location=loc); l = bpy.context.object
    l.data.energy = power; l.data.color = lin(color)[:3]; l.data.shadow_soft_size = radius; return l

def sun(rot, power, color="#ffffff", angle=2.0):
    bpy.ops.object.light_add(type="SUN"); l = bpy.context.object
    l.rotation_euler = [math.radians(a) for a in rot]; l.data.energy = power; l.data.color = lin(color)[:3]
    l.data.angle = math.radians(angle); return l

def world(color, strength=1.0):
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = lin(color); bg.inputs[1].default_value = strength
    return w

def world_gradient(top, bottom, strength=1.0):
    w = world(top, strength); nt = w.node_tree; bg = nt.nodes["Background"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = lin(bottom); ramp.color_ramp.elements[1].color = lin(top)
    ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[1].position = 0.45
    nt.links.new(tc.outputs["Generated"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs[0])

def world_sky(elev_deg, rot_deg, strength=1.0):
    w = world("#88aadd"); nt = w.node_tree; bg = nt.nodes["Background"]
    sky = nt.nodes.new("ShaderNodeTexSky")
    for t in ("NISHITA", "MULTIPLE_SCATTERING", "SINGLE_SCATTERING"):
        try: sky.sky_type = t; break
        except Exception: pass
    try: sky.sun_elevation = math.radians(elev_deg); sky.sun_rotation = math.radians(rot_deg)
    except Exception: pass
    try: sky.sun_disc = DISC[0]
    except Exception: pass
    try: sky.air_density = 1.2; sky.dust_density = 2.5
    except Exception: pass
    nt.links.new(sky.outputs["Color"], bg.inputs[0]); bg.inputs[1].default_value = strength

def cyclorama(m, back=7.0, radius=4.0, width=80, height=30):
    """chão que vira parede numa curva suave, como estúdio fotográfico"""
    bm = bmesh.new(); prof = [(-30, 0)]
    prof += [(back - radius + radius * math.sin(a * math.pi / 2 / 16), radius - radius * math.cos(a * math.pi / 2 / 16)) for a in range(17)]
    prof += [(back, height)]
    rows = []
    for x in (-width / 2, width / 2):
        rows.append([bm.verts.new((x, y, z)) for y, z in prof])
    for i in range(len(prof) - 1):
        bm.faces.new((rows[0][i], rows[1][i], rows[1][i + 1], rows[0][i + 1]))
    me = bpy.data.meshes.new("cyc"); bm.to_mesh(me); o = bpy.data.objects.new("cyc", me); sc.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    return obj(o, m)

# ---------------------------------------------------------------- cenas
def studio():
    world("#9fb3a6", 0.12)
    cyclorama(mat("cyc", "#a9bfb0", 0.8))
    area((-5, -5, 7), (0, 0, 1), 900, 5, "#fff3e6")
    area((6, -3, 4), (0, 0, 1), 250, 6, "#eef6ff")
    area((0, 3, 10), (0, 6, 0), 1400, 3, "#fff8ee", "DISK")
    EXPO[0] = -0.3

def vault():
    world("#0a0f0d", 0.2)
    floor = mat("floor", "#18201c", 0.16, bump=(3, 0.02)); tint_noise(floor, "#0f1513", 0.4)
    plane(80, (0, 0, 0), floor)
    wall = mat("wall", "#1b2621", 0.7); plane(80, (0, 11, 0), wall, (math.radians(90), 0, 0))
    # pilastras
    for x in (-7.5, -3.9, 3.9, 7.5):
        cube((x, 10.6, 8), (0.8, 0.8, 16), mat("pil", "#202d27", 0.55), 0.05)
    steel = mat("steel", "#b9c0c4", 0.28, 1.0); dark = mat("dsteel", "#4b5357", 0.35, 1.0)
    cz = 4.4; y = 10.2
    cyl((0, y, cz), 3.4, 0.6, steel, (math.radians(90), 0, 0))
    torus((0, y - 0.35, cz), 3.25, 0.14, dark, (math.radians(90), 0, 0))
    torus((0, y - 0.35, cz), 2.3, 0.07, dark, (math.radians(90), 0, 0))
    cyl((0, y - 0.45, cz), 0.55, 0.5, dark, (math.radians(90), 0, 0))
    for a in range(3):
        cyl((0, y - 0.8, cz), 0.09, 2.4, steel, (0, a * math.pi / 3 + 0.3, 0), 24)
    for i in range(24):
        ang = i * math.pi * 2 / 24
        cyl((math.cos(ang) * 2.85, y - 0.4, cz + math.sin(ang) * 2.85), 0.11, 0.3, dark, (math.radians(90), 0, 0), 20)
    gold = mat("gold", "#e3b043", 0.22, 1.0)
    def bars(cx, cy, n_rows):
        for r in range(n_rows):
            for i in range(4 - r % 2):
                cube((cx + (i - (3 - r % 2) / 2) * 0.62, cy, 0.16 + r * 0.3), (0.56, 1.1, 0.28), gold, 0.03)
    for side in (-1, 1):
        cube((side * 6.2, 8.6, 1.6), (3.4, 2.2, 0.12), mat("sh", "#2a3530", 0.4), 0.02)
        bars(side * 6.2, 8.6, 0)
        for r in range(4):
            for i in range(4 - r % 2):
                cube((side * 6.2 + (i - (3 - r % 2) / 2) * 0.62, 8.6, 1.82 + r * 0.3), (0.56, 1.1, 0.28), gold, 0.03)
        for r in range(3):
            for i in range(4 - r % 2):
                cube((side * 6.2 + (i - (3 - r % 2) / 2) * 0.62, 8.6, 0.14 + r * 0.3), (0.56, 1.1, 0.28), gold, 0.03)
    area((0, 2, 12), (0, 6, 3), 2600, 6, "#ffe2b0")
    area((-4, -6, 6), (0, 0, 1), 500, 4, "#ffeccc")
    area((0, 6, 9), (0, 10, 4), 900, 3, "#fff1d8", "DISK")
    for side in (-1, 1): point((side * 6.2, 6.5, 4.5), 250, "#ffd27a", 0.5)

def beach():
    DISC[0] = True; world_sky(3, ROT if ROT is not None else -14, 0.55)
    EXPO[0] = -0.4
    linen = mat("linen", "#efe6d6", 0.9); wood = mat("teak", "#8a5a36", 0.55)
    cyl((-4.6, 6.5, 2.0), 0.05, 4.0, wood)
    bpy.ops.mesh.primitive_cone_add(radius1=2.6, radius2=0.05, depth=0.9, location=(-4.6, 6.5, 4.1), vertices=10)
    obj(bpy.context.object, linen)
    cube((4.8, 7.2, 0.45), (1.6, 3.6, 0.12), wood, 0.03); cube((4.8, 8.7, 1.0), (1.6, 0.12, 1.2), wood, 0.03)
    for dx in (-0.7, 0.7):
        for dy in (5.6, 8.6): cube((4.8 + dx, dy, 0.22), (0.1, 0.1, 0.44), wood)
    cube((4.8, 7.0, 0.56), (1.5, 3.0, 0.1), linen, 0.04)
    sand = mat("sand", "#d9bf8f", 0.85, bump=(9, 0.25)); tint_noise(sand, "#c4a26d", 0.6)
    plane(200, (0, -80, 0), sand)
    wet = mat("wet", "#a88b5f", 0.75, bump=(6, 0.05)); plane(1, (0, 0, 0.004), wet).scale = (200, 3.2, 1)
    bpy.context.object.location = (0, 18.4, 0.004)
    foam = mat("foam", "#f6f2ea", 0.6); f = plane(1, (0, 20.1, 0.01), foam); f.scale = (200, 0.35, 1)
    sea = mat("sea", "#1c5f72", 0.3, bump=(0.8, 0.08)); s = plane(1, (0, 2520, 0), sea); s.scale = (8000, 5000, 1)
    sun((84, 0, 200), 3.0, "#ffbf80", 3)
    area((-5, -6, 6), (0, 0, 1), 300, 6, "#fff2e0")

def garden():
    world_sky(22, 150, 0.45)
    EXPO[0] = -0.5
    moss = mat("moss", "#3f7a2e", 0.95, bump=(40, 0.6)); tint_noise(moss, "#2a5520", 1.2)
    plane(200, (0, 0, 0), moss)
    path = mat("stone", "#cfc6b5", 0.8, bump=(18, 0.2))
    leaf = [tint_noise(mat("l%d" % i, c, 0.75, bump=(9, 1.0)), "#1d3f1c", 2.5) for i, c in enumerate(["#2f6b2c", "#3f8a35", "#557d2a", "#2a5b30"])]
    tex = bpy.data.textures.new("cl", "CLOUDS"); tex.noise_scale = 0.18; tex.noise_depth = 4
    for i in range(70):
        x = random.uniform(-26, 26); y = random.uniform(9, 22); r = random.uniform(1.6, 3.4)
        bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=5, location=(x, y, r * 0.7 + random.uniform(-0.5, 1.5)))
        o = bpy.context.object; md = o.modifiers.new("d", "DISPLACE"); md.texture = tex; md.strength = r * 0.5
        bpy.ops.object.shade_smooth(); obj(o, random.choice(leaf))
    petals = [mat("p%d" % i, c, 0.5) for i, c in enumerate(["#ffffff", "#f7c6d0", "#ffe08a"])]
    for i in range(260):
        x = random.uniform(-24, 24); y = random.uniform(8, 18); z = random.uniform(0.3, 5)
        sphere((x, y, z), random.uniform(0.07, 0.14), random.choice(petals), 10)
    sun((55, 0, 150), 3.5, "#fff1d6", 2)
    area((-5, -6, 6), (0, 0, 1), 300, 6, "#fff8ea")

def night():
    world("#0b1022", 0.3)
    wood = mat("wood", "#3b2a20", 0.35, bump=(4, 0.03)); tint_noise(wood, "#2a1d16", 1.5)
    nt = wood.node_tree; n = [x for x in nt.nodes if x.type == "TEX_NOISE"][-1]
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (0.3, 6, 1)
    tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs["Vector"])
    plane(80, (0, 0, 0), wood)
    wallm = mat("wall", "#1a1f2e", 0.8)
    # parede com janelão
    cube((0, 12, 0.6), (60, 0.4, 1.2), wallm); cube((0, 12, 16), (60, 0.4, 8), wallm)
    cube((-17, 12, 6), (20, 0.4, 12), wallm); cube((17, 12, 6), (20, 0.4, 12), wallm)
    frame = mat("frame", "#11141c", 0.4)
    for x in (-7, -2.33, 2.33, 7): cube((x, 11.9, 6.4), (0.14, 0.3, 10.4), frame)
    for z in (1.2, 11.9): cube((0, 11.9, z), (14.2, 0.3, 0.16), frame)
    skym = mat("skyp", "#000000", 1, emit="#1b2a5a", strength=1.0)
    ns = skym.node_tree; b = ns.nodes["Principled BSDF"]; tc = ns.nodes.new("ShaderNodeTexCoord"); sp = ns.nodes.new("ShaderNodeSeparateXYZ")
    rp = ns.nodes.new("ShaderNodeValToRGB"); rp.color_ramp.elements[0].color = lin("#3a3f73"); rp.color_ramp.elements[1].color = lin("#0b1230")
    ns.links.new(tc.outputs["Generated"], sp.inputs[0]); ns.links.new(sp.outputs["Z"], rp.inputs["Fac"]); ns.links.new(rp.outputs["Color"], b.inputs["Emission Color"])
    plane(1, (0, 90, 30), skym, (math.radians(90), 0, 0)).scale = (200, 70, 1)
    bld = mat("bld", "#0a0d18", 0.9)
    lights = [mat("c%d" % i, "#000000", 1, emit=c, strength=s) for i, (c, s) in enumerate([("#ffd08a", 25), ("#fff2d8", 20), ("#9fc4ff", 18), ("#ffb36b", 22)])]
    for i in range(46):
        x = random.uniform(-40, 40); y = random.uniform(40, 70); h = random.uniform(6, 26); w = random.uniform(3, 7)
        cube((x, y, h / 2), (w, 4, h), bld)
        for j in range(random.randint(4, 14)):
            sphere((x + random.uniform(-w / 2, w / 2), y - 2.1, random.uniform(1, h - 0.5)), random.uniform(0.12, 0.2), random.choice(lights), 8)
    moon = mat("moon", "#000000", 1, emit="#f4f1e6", strength=12); sphere((9, 85, 34), 2.2, moon)
    point((-7, 2, 5), 900, "#ffc98a", 1.2)
    area((-4, -6, 6), (0, 0, 1), 220, 5, "#ffe2c0")
    area((0, 10, 8), (0, 0, 1), 300, 8, "#8fa6ff")

{"padrao": studio, "cofre": vault, "praia": beach, "jardim": garden, "noite": night}[NAME]()

# ---------------------------------------------------------------- câmera = câmera do Lax 3D
bpy.ops.object.camera_add(location=(0, -7.3, 1.75)); cam = bpy.context.object; sc.camera = cam
d = Vector((0, 0, 1.12)) - cam.location; cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
cam.data.sensor_fit = "VERTICAL"
cam.data.angle_y = 2 * math.atan(K * math.tan(math.radians(15)))
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = d.length
cam.data.dof.aperture_fstop = 0.09
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4
sc.render.resolution_x = W; sc.render.resolution_y = int(W * 1.5); sc.render.resolution_percentage = 100
sc.view_settings.view_transform = "AgX"
try: sc.view_settings.look = "AgX - Medium High Contrast"
except Exception: pass
sc.view_settings.exposure = EXPO[0]
sc.render.filepath = OUT; sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
print("ok", OUT)
