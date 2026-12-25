"""
The five objects that float around the home page's opening, modelled and rendered here.

    blender -b --factory-startup -P docs/concepts/objects/objects.py -- <out-dir> [name ...] [--draft]

Every object is a PNG on transparency. Convert to WebP for src/content/objects.
"""

import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

args = sys.argv[sys.argv.index("--") + 1 :]
DRAFT = "--draft" in args
args = [a for a in args if a != "--draft"]
OUT, ONLY = args[0], args[1:]

EMBER = "#e2321c"
AMBER = "#ff8a1f"
AZURE = "#2f63f2"
MOSS = "#12a06b"
ACCENT = "#b42318"
WHITE = "#ffffff"
INK = "#1b1b1a"


# --------------------------------------------------------------------------- helpers


def linear(hex_colour):
    channels = [int(hex_colour[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels] + [1.0]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def shader(name):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    return material, material.node_tree.nodes["Principled BSDF"], material.node_tree


def plastic(colour, roughness=0.22, coat=1.0, glow=0.0):
    material, bsdf, _ = shader("plastic")
    bsdf.inputs["Base Color"].default_value = linear(colour)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Coat Weight"].default_value = coat
    bsdf.inputs["Coat Roughness"].default_value = 0.04
    bsdf.inputs["Emission Color"].default_value = linear(colour)
    bsdf.inputs["Emission Strength"].default_value = glow
    return material


def metal(colour="#d9d6cf", roughness=0.2):
    material, bsdf, _ = shader("metal")
    bsdf.inputs["Base Color"].default_value = linear(colour)
    bsdf.inputs["Metallic"].default_value = 1.0
    bsdf.inputs["Roughness"].default_value = roughness
    return material


def glass(colour, density=1.0, roughness=0.03, tint=0.0, glow=0.0):
    """Clear glass whose colour comes from its depth, so thin edges stay bright."""
    material, bsdf, tree = shader("glass")
    base = linear(colour)
    bsdf.inputs["Base Color"].default_value = [1 - tint * (1 - c) for c in base[:3]] + [1]
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Transmission Weight"].default_value = 1.0
    bsdf.inputs["IOR"].default_value = 1.42
    bsdf.inputs["Coat Weight"].default_value = 1.0
    bsdf.inputs["Emission Color"].default_value = base
    bsdf.inputs["Emission Strength"].default_value = glow
    if density:
        absorb = tree.nodes.new("ShaderNodeVolumeAbsorption")
        absorb.inputs["Color"].default_value = base
        absorb.inputs["Density"].default_value = density
        out = tree.nodes["Material Output"]
        tree.links.new(absorb.outputs[0], out.inputs["Volume"])
    return material


def add(name, mesh_or_curve, material, parent=None, smooth=True):
    obj = bpy.data.objects.new(name, mesh_or_curve)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    if smooth and hasattr(mesh_or_curve, "polygons"):
        mesh_or_curve.shade_smooth()
    if parent:
        obj.parent = parent
    return obj


def root():
    empty = bpy.data.objects.new("root", None)
    bpy.context.collection.objects.link(empty)
    return empty


def rounded_box(name, size, radius, material, parent, at=(0, 0, 0), segments=10):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=radius, segments=segments, profile=0.5, affect="EDGES")
    bm.to_mesh(mesh)
    bm.free()
    obj = add(name, mesh, material, parent)
    obj.location = at
    return obj


def bevelled(name, footprint, corner, edge, material, parent, at=(0, 0, 0)):
    """A box from its two ends, (half width, half height, z, shift), with round corners and a round rim."""
    (w0, h0, z0, s0), (w1, h1, z1, s1) = footprint
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2)
    for v in bm.verts:
        w, h, z, s = (w1, h1, z1, s1) if v.co.z > 0 else (w0, h0, z0, s0)
        v.co = Vector((v.co.x * w, v.co.y * h + s, z))
    sides = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 1e-3]
    bmesh.ops.bevel(bm, geom=sides, offset=min(corner, min(w0, h0, w1, h1) * 0.985), segments=18, profile=0.5, affect="EDGES")
    bm.normal_update()
    rims = [e for e in bm.edges if len(e.link_faces) == 2 and sorted(abs(f.normal.z) > 0.98 for f in e.link_faces) == [False, True]]
    bmesh.ops.bevel(bm, geom=rims, offset=edge, segments=10, profile=0.5, affect="EDGES")
    bm.to_mesh(mesh)
    bm.free()
    obj = add(name, mesh, material, parent)
    obj.location = at
    return obj


def slab(name, width, height, depth, corner, edge, material, parent, at=(0, 0, 0)):
    """A rounded rectangle with depth: big corners in the plane, a small round edge."""
    half = (width / 2, height / 2)
    return bevelled(name, ((*half, -depth / 2, 0), (*half, depth / 2, 0)), corner, edge, material, parent, at)


def fused(name, parts, voxel, material, parent):
    """Joins overlapping parts into one skin, so glass has no walls inside it."""
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    for part in parts:
        mesh = bpy.data.meshes.new_from_object(part.evaluated_get(depsgraph))
        mesh.transform(part.matrix_local)
        bm.from_mesh(mesh)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for part in parts:
        bpy.data.objects.remove(part)
    obj = add(name, mesh, material, parent)
    remesh = obj.modifiers.new("skin", "REMESH")
    remesh.mode, remesh.voxel_size, remesh.use_smooth_shade = "VOXEL", voxel, True
    soften = obj.modifiers.new("soften", "SMOOTH")
    soften.factor, soften.iterations = 0.5, 14
    return obj


def lathe(name, profile, material, parent, at=(0, 0, 0), steps=160, soften=0):
    """Spins (radius, z) points about the z axis."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0, z)) for r, z in profile]
    edges = [bm.edges.new(pair) for pair in zip(verts, verts[1:])]
    bmesh.ops.spin(bm, geom=verts + edges, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=steps)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = add(name, mesh, material, parent)
    obj.location = at
    return obj


def round_corners(points, radius, steps=6):
    """Replaces each inner corner of a profile with a short arc."""
    out = [points[0]]
    for before, corner, after in zip(points, points[1:], points[2:]):
        a, c, b = Vector(before), Vector(corner), Vector(after)
        reach = min(radius, (a - c).length / 2, (b - c).length / 2)
        start, end = c + (a - c).normalized() * reach, c + (b - c).normalized() * reach
        for i in range(steps + 1):
            t = i / steps
            p = (1 - t) ** 2 * start + 2 * t * (1 - t) * c + t**2 * end
            out.append((p.x, p.y))
    out.append(points[-1])
    return out


def tube(name, points, radius, material, parent, at=(0, 0, 0), cyclic=False, resolution=16):
    """A round tube through points; each is (co, handle_left, handle_right) or a plain co."""
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 14
    curve.resolution_u = resolution
    curve.use_fill_caps = True
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for point, value in zip(spline.bezier_points, points):
        if len(value) == 3 and hasattr(value[0], "__len__"):
            point.co, point.handle_left, point.handle_right = value
        else:
            point.co = value
            point.handle_left_type = point.handle_right_type = "AUTO"
    spline.use_cyclic_u = cyclic
    obj = add(name, curve, material, parent)
    obj.location = at
    return obj


def ball(name, radius, material, parent, at, squash=(1, 1, 1)):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=radius)
    bm.to_mesh(mesh)
    bm.free()
    obj = add(name, mesh, material, parent)
    obj.location = at
    obj.scale = squash
    return obj


# --------------------------------------------------------------------------- objects


def window():
    """Interface: an app window, its panels standing proud of the glass."""
    r = root()
    slab("body", 3.1, 2.35, 0.46, 0.42, 0.16, glass("#ff9d45", 0.85, tint=0.5, glow=0.08), r)
    slab("bar", 2.74, 0.4, 0.2, 0.2, 0.08, plastic(EMBER, glow=0.16), r, (0, 0.8, 0.27))
    for i, x in enumerate((-1.13, -0.9, -0.67)):
        ball(f"dot{i}", 0.075, plastic(WHITE), r, (x, 0.8, 0.37), (1, 1, 0.6))
    slab("card", 1.22, 1.14, 0.2, 0.2, 0.08, plastic(EMBER, glow=0.16), r, (-0.76, -0.15, 0.27))
    # The picture in the card: a sun over a hill.
    ball("sun", 0.15, plastic("#ffd35c"), r, (-0.5, 0.12, 0.36), (1, 1, 0.55))
    for y, w, x in ((0.29, 1.3, 0.72), (-0.04, 1.3, 0.72), (-0.37, 0.8, 0.47)):
        slab("line", w, 0.17, 0.16, 0.085, 0.06, plastic(WHITE), r, (x, y, 0.27))
    slab("cta", 0.8, 0.25, 0.22, 0.125, 0.08, plastic(INK), r, (0.47, -0.68, 0.28))
    hill = [((-1.24, -0.55, 0), (-1.24, -0.55, 0), (-1.05, -0.2, 0)), ((-0.72, -0.3, 0), (-0.9, -0.2, 0), (-0.6, -0.36, 0)),
            ((-0.28, -0.5, 0), (-0.45, -0.32, 0), (-0.28, -0.5, 0))]
    tube("hill", hill, 0.075, plastic(WHITE), r, (0, 0, 0.36))
    r.rotation_euler = (math.radians(58), math.radians(-6), math.radians(-24))
    return r


def braces():
    """API: a pair of braces in one bend of glass each."""
    r = root()
    material = glass("#3f7dff", 0.8, tint=0.6, glow=0.06)
    radius = 0.29

    def brace(s, x):
        # Half of it, from the end down to the point; the other half is its mirror.
        half = [
            ((0.5, 1.36), (0.7, 1.36), (0.2, 1.36)),
            ((0.02, 0.9), (0.02, 1.2), (0.02, 0.62)),
            ((-0.42, 0.0), (0.02, 0.1), (-0.42, 0.0)),
        ]
        parts = []
        for flip in (1, -1):
            points = [[(x + s * px, 0, flip * pz) for px, pz in point] for point in half]
            parts.append(tube("half", points, radius, material, r, resolution=48))
            parts.append(ball("cap", radius, material, r, (x + s * 0.5, 0, flip * 1.36)))
        parts.append(ball("point", radius, material, r, (x - s * 0.42, 0, 0)))
        fused("brace", parts, 0.03, material, r)

    brace(1, -0.98)
    brace(-1, 0.98)
    for i, x in enumerate((-0.46, 0.0, 0.46)):
        ball(f"dot{i}", 0.18, plastic("#ff8a1f", glow=0.2), r, (x, 0, 0))
    r.rotation_euler = (math.radians(-8), math.radians(9), math.radians(24))
    return r


def database():
    """Data: three discs of green glass, a light on each."""
    r = root()
    material = glass("#2fdc98", 0.42, tint=0.5, glow=0.04)
    rim = plastic(WHITE)
    for z in (-0.86, 0.0, 0.86):
        profile = round_corners([(0, -0.34), (1.25, -0.34), (1.25, 0.34), (0, 0.34)], 0.2, 10)
        lathe("disc", profile, material, r, (0, 0, z))
        lathe("core", round_corners([(0, -0.16), (0.86, -0.16), (0.86, 0.16), (0, 0.16)], 0.1), plastic("#0fae72", glow=0.22), r, (0, 0, z))
        for a, c in ((-68, WHITE), (-52, "#ffd35c")):
            angle = math.radians(a)
            ball("light", 0.085, plastic(c), r, (1.24 * math.cos(angle), 1.24 * math.sin(angle), z), (1, 1, 1))
    lathe("gap1", [(0, -0.12), (1.0, -0.12), (1.0, 0.12), (0, 0.12)], rim, r, (0, 0, 0.43))
    lathe("gap2", [(0, -0.12), (1.0, -0.12), (1.0, 0.12), (0, 0.12)], rim, r, (0, 0, -0.43))
    r.rotation_euler = (math.radians(24), math.radians(-12), math.radians(4))
    return r


def phin():
    """A phin dripping onto condensed milk: how the work gets done."""
    r = root()
    steel = metal("#e4e1da", 0.16)
    # The glass: thick base, slight flare.
    lathe(
        "glass",
        round_corners([(0, -1.62), (0.72, -1.62), (0.9, 0.3), (0.83, 0.3), (0.66, -1.36), (0, -1.36)], 0.06),
        glass("#ffffff", 0),
        r,
    )
    # Milk under coffee, a hair inside the glass wall.
    lathe("milk", round_corners([(0, -1.35), (0.655, -1.35), (0.7, -0.86), (0, -0.86)], 0.05), plastic("#ffdc9a", 0.5, 0.0, 0.3), r)
    lathe("coffee", [(0, -0.86), (0.7, -0.86), (0.785, -0.1), (0, -0.1)], plastic("#5b2a10", 0.6, 0.0, 0.3), r)
    # The filter: saucer, body, lid and knob.
    lathe("saucer", round_corners([(0, 0.33), (1.24, 0.33), (1.3, 0.47), (1.22, 0.47), (1.17, 0.4), (0, 0.4)], 0.03), steel, r)
    lathe("body", round_corners([(0, 0.38), (0.78, 0.38), (0.82, 1.3), (0.9, 1.34), (0.9, 1.4), (0.76, 1.4), (0, 1.4)], 0.05), steel, r)
    lathe("lid", round_corners([(0, 1.4), (0.86, 1.4), (0.88, 1.5), (0.8, 1.56), (0.3, 1.62), (0, 1.63)], 0.05), steel, r)
    lathe("neck", [(0, 1.6), (0.09, 1.6), (0.07, 1.72), (0, 1.72)], steel, r)
    ball("knob", 0.17, plastic(ACCENT), r, (0, 0, 1.83), (1, 1, 0.85))
    # Ears on the filter.
    for s in (-1, 1):
        tube("ear", [(0.78 * s, 0, 1.18), (1.12 * s, 0, 1.16), (1.12 * s, 0, 0.8), (0.79 * s, 0, 0.74)], 0.055, steel, r)
    r.rotation_euler = (math.radians(14), math.radians(9), math.radians(-28))
    return r


def key():
    """The P key: this site's own."""
    r = root()
    # Skirt to top: the sides lean in, and the top sits a little back.
    bevelled("cap", ((1.3, 1.3, -0.72, 0), (1.0, 1.0, 0.72, 0.05)), 0.36, 0.17, glass("#ff5a3c", 0.62, tint=0.55, glow=0.06), r)
    core = rounded_box("core", (1.45, 1.45, 0.7), 0.25, plastic("#d42410", glow=0.2), r, (0, 0, -0.12))
    core.name = "core"
    curve = bpy.data.curves.new("P", "FONT")
    curve.body = "P"
    curve.font = bpy.data.fonts.load("C:/Windows/Fonts/arialbd.ttf")
    curve.size = 1.75
    curve.offset = 0.02
    curve.extrude = 0.05
    curve.bevel_depth = 0.035
    curve.bevel_resolution = 6
    curve.align_x = curve.align_y = "CENTER"
    letter = add("P", curve, plastic(WHITE), r)
    letter.location = (0.0, 0.03, 0.76)
    r.rotation_euler = (math.radians(54), math.radians(-10), math.radians(14))
    return r


OBJECTS = {"window": window, "braces": braces, "database": database, "phin": phin, "key": key}


# --------------------------------------------------------------------------- studio


def panel(name, at, size, energy, colour=(1, 1, 1)):
    data = bpy.data.lights.new(name, "AREA")
    data.shape = "RECTANGLE"
    data.size, data.size_y = size
    data.energy = energy
    data.color = colour
    light = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(light)
    light.location = at
    light.rotation_euler = (Vector((0, 0, 0)) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    return light


def studio():
    scene = bpy.context.scene
    world = bpy.data.worlds.new("world")
    scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    background = nodes["Background"]
    # A pale room, darker below: edges of the glass find something to refract.
    coords = nodes.new("ShaderNodeTexCoord")
    split = nodes.new("ShaderNodeSeparateXYZ")
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[0].color = 0.25, (0.30, 0.31, 0.34, 1)
    ramp.color_ramp.elements[1].position, ramp.color_ramp.elements[1].color = 0.8, (1, 1, 1, 1)
    remap = nodes.new("ShaderNodeMapRange")
    remap.inputs["From Min"].default_value, remap.inputs["From Max"].default_value = -1, 1
    links.new(coords.outputs["Generated"], split.inputs[0])
    links.new(split.outputs["Z"], remap.inputs["Value"])
    links.new(remap.outputs[0], ramp.inputs[0])
    links.new(ramp.outputs[0], background.inputs[0])
    background.inputs[1].default_value = 1.0

    panel("key", (-4.5, -5, 6), (3, 3), 620)
    panel("rim", (5, 3.5, 4), (1.2, 5), 520)
    panel("fill", (5.5, -6, 0.5), (1.5, 5), 180)
    panel("under", (0, -3, -5), (5, 3), 90)


def camera(objects):
    """Square frame, long lens, fitted to the object with a small margin."""
    scene = bpy.context.scene
    data = bpy.data.cameras.new("camera")
    data.type = "PERSP"
    data.lens = 110
    cam = bpy.data.objects.new("camera", data)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam
    cam.rotation_euler = (math.radians(90), 0, 0)
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    points = []
    for obj in objects:
        if obj.type in {"MESH", "CURVE", "FONT"}:
            evaluated = obj.evaluated_get(depsgraph)
            mesh = evaluated.to_mesh()
            points += [evaluated.matrix_world @ v.co for v in mesh.vertices]
            evaluated.to_mesh_clear()
    xs, zs = [p.x for p in points], [p.z for p in points]
    centre = ((min(xs) + max(xs)) / 2, (min(zs) + max(zs)) / 2)
    reach = max(max(xs) - min(xs), max(zs) - min(zs)) / 2 * 1.08
    distance = reach * data.lens / (data.sensor_width / 2)
    cam.location = (centre[0], -distance, centre[1])


def render(name):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            for device in prefs.devices:
                device.use = device.type == backend
            scene.cycles.device = "GPU"
            break
        except TypeError:
            continue
    scene.cycles.samples = 96 if DRAFT else 320
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 24
    scene.cycles.transmission_bounces = 20
    scene.cycles.caustics_refractive = True
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = 400 if DRAFT else 800
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0
    scene.render.filepath = os.path.join(OUT, f"{name}.png")
    bpy.ops.render.render(write_still=True)


for name, build in OBJECTS.items():
    if ONLY and name not in ONLY:
        continue
    reset()
    build()
    studio()
    camera(list(bpy.context.scene.objects))
    render(name)
    print("RENDERED", name)
