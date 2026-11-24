# Boom Arena (not shipped): full-resolution texture sets for the first-person gun (weapons/hd/), from the original
# Sketchfab downloads. python3 tools/make-gun-hd.py <dir with the unzipped downloads>
# base + normal at the source's full size (4096 where the author made it), metal/roughness at 2048, JPEG.
import sys, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
src = sys.argv[1]; out = os.path.join(os.path.dirname(__file__), '..', 'weapons', 'hd')
JOBS = [  # (unzipped folder, texture prefix, game file base, material name in the game GLB)
  ('m16_assault_rifle', 'M16A3', 'm16-wolinski', 'M16A3'),
  ('beretta_m9', 'BerettaM9', 'm9-bayati', 'BerettaM9'),
  ('g18', 'g18.001', 'g18-iva', 'g18.001'),
  ('mp5_submachine_gun', 'material', 'mp5-rotuma', 'material'),
  ('mp5_submachine_gun', 'Maglow', 'mp5-rotuma', 'Maglow'),
  ('r870', 'R870', 'm870-8siandude', 'R870'),
  ('sniper_rifle_m24', 'material', 'm24-konrad', 'material'),
  ('python', 'Revolver', 'python-erai', 'Revolver'),
]
def find(d, pre, kind):
  for f in os.listdir(os.path.join(src, d, 'textures')):
    if f.startswith(pre + '_' + kind): return os.path.join(src, d, 'textures', f)
def m24_sticker(im):   # paint the cartoon sticker out of the scope (same spot as the 2048 game map, scaled)
  s = im.size[0]/2048; box = tuple(int(v*s) for v in (1472, 756, 1598, 892)); dx = int(128*s)
  im.paste(im.crop((box[0] - dx, box[1], box[2] - dx, box[3])), box[:2]); return im
for d, pre, game, mat in JOBS:
  key = game + '_' + ''.join(c if c.isalnum() else '_' for c in mat.lower())
  for kind, tag, cap in (('baseColor', 'b', 4096), ('normal', 'n', 4096), ('metallicRoughness', 'r', 2048)):
    p = find(d, pre, kind); im = Image.open(p).convert('RGB')
    if im.size[0] > cap: im = im.resize((cap, cap), Image.LANCZOS)
    if game == 'm24-konrad': im = m24_sticker(im)
    o = os.path.join(out, f'{key}_{tag}.jpg'); im.save(o, quality=90 if tag != 'r' else 88, optimize=True)
    print(o, im.size, os.path.getsize(o)//1024, 'KB')
