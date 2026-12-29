import sys
from PIL import Image, ImageDraw
out, *ts = sys.argv[1:]
S = Image.new('RGB', (1610, len(ts) * 436), (255, 0, 255))
d = ImageDraw.Draw(S)
for i, t in enumerate(ts):
    n = int(round(float(t) * 30)) + 1
    S.paste(Image.open(f'/home/claude/rect/{n:04d}.png').resize((800, 416)), (0, i * 436 + 20))
    S.paste(Image.open(f'/home/claude/shots/{t}.png').resize((800, 416)), (810, i * 436 + 20))
    d.text((4, i * 436 + 4), f'VIDEO t={t}', fill='white'); d.text((814, i * 436 + 4), 'BUILD', fill='white')
S.save(out)
