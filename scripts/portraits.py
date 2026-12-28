"""Offline studio for the game's own 3D figures. Requires ModernGL and EGL."""
from array import array
from pathlib import Path
import json
import subprocess
import sys
import moderngl as gl

root = Path(sys.argv[1])
ctx = gl.create_standalone_context(backend="egl")
vs = (root / "vertex").read_text().replace("attribute", "in").replace("varying", "out")
fs = (root / "fragment").read_text().replace("varying", "in").replace("gl_FragColor", "fragColor").replace("texture2D", "texture")
program = ctx.program(vertex_shader="#version 330\n" + vs,
                      fragment_shader="#version 330\nout vec4 fragColor;\n" + fs)
program["time"].value = 1.52
program["solar"].value = (0.28, 0.9, 0.12, 0)
program["climate"].value = (0, 0, 0, 1)
program["avatar"].value = (0, 0, -16)
blank = ctx.texture((1, 1), 4, bytes(4))
blank.use(0)
frame = ctx.simple_framebuffer((320, 320), components=3, samples=4)
resolve = ctx.simple_framebuffer((320, 320), components=3)
ctx.enable(gl.DEPTH_TEST)
views = json.loads((root / "views.json").read_text())
for start in range(0, len(views), 15):
    pixels = bytearray()
    for i, pose in enumerate(views[start:start + 15], start):
        frame.use()
        frame.clear(.083, .148, .186)
        program["eye"].value = pose["eye"]
        for name, key in [("world", "world"), ("worldViewProjection", "wvp"), ("jointPose", "palette")]:
            program[name].write(array("f", pose[key]))
        data = ctx.buffer((root / f"{i}.bin").read_bytes())
        vao = ctx.vertex_array(program, [(data, "3f 2f 4f", "position", "normal", "color")])
        vao.render(gl.TRIANGLES)
        ctx.copy_framebuffer(resolve, frame)
        pixels.extend(resolve.read(components=3))
        vao.release()
        data.release()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                    "-s", "320x320", "-i", "-", "-vf", "vflip,scale=160:160:flags=lanczos,tile=5x3",
                    "-frames:v", "1", "-c:v", "libwebp", "-quality", "89",
                    f"assets/folk{start // 15}.webp"], input=pixels, check=True)
