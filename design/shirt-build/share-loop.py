"""Makes share-train.mp4, the moving version of share-train.png for link previews that play video (iMessage).
Usage: python3 design/shirt-build/share-loop.py   (needs Pillow and ffmpeg)"""
import math, os, subprocess, sys
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site-draft')
base = Image.open(os.path.join(D, 'share-train.png')).convert('RGB')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, 'share-train.mp4')
TOP, N, FPS, LOOPS = 108, 192, 30, 3          # scene starts at cell row 108 (3px cells); 192 frames = one seamless loop
W, H = 400, 210
src = base.load()
C = [[src[x*3, y*3] for x in range(W)] for y in range(H)]
BLACK, CREAM = C[TOP+1][5], C[185][5]
NAVY, GOLD = C[180][252], C[176][252]
LAV = (211, 192, 255)
# take the drawn smoke out; the sun is symmetric, and its dither repeats every 16 cells
right = lambda y: max((x for x in range(300, W) if C[y][x] != BLACK), default=0)
CX2 = None
for y in range(117, 119):                      # rows above the smoke's reach give the sun's centre
    xs = [x for x in range(295, W) if C[y][x] != BLACK]
    if xs: CX2 = min(xs) + max(xs)
for y in range(TOP, 134):
    for x in range(255, 292):
        c = C[y][x]
        r = right(y)
        inside = r and x >= CX2 - r
        if inside: C[y][x] = C[y][x+16] if x+16 >= 292 else C[y][x+32]
        else: C[y][x] = BLACK
# under the connecting rod: mirror the wheel rims from below
for y in range(172, 176):
    for x in range(252, 269): C[y][x] = C[352-y][x]
ground = [[C[y][x] for x in range(384)] for y in range(H)]
def disc(p, cx, cy, r, col):
    for y in range(-7, 8):
        for x in range(-7, 8):
            if x*x+y*y <= r*r: p[cx+x, cy+y] = col
def frame(f):
    im = Image.new('RGB', (W, H)); p = im.load()
    for y in range(TOP, H):
        for x in range(W): p[x, y] = ground[y][(x+f*2) % 384] if y >= 187 else C[y][x]
    for k, x0 in enumerate((96, 139, 182)):    # the blocks hop as the cars roll over a joint
        if 0 <= (f - k*9) % 96 < 5:
            for y in range(138, 163):
                for x in range(x0, x0+31): p[x, y] = C[y+1][x]
    a = 2*math.pi*8*f/N
    for cx in (252, 268):
        disc(p, cx, 176, 5.2, NAVY)
        for q in range(4):
            for r in range(5):
                t = a+q*math.pi/2; p[cx+round(r*math.cos(t)), 176+round(r*math.sin(t))] = GOLD if r < 2 else CREAM
    dx, dy = round(3*math.cos(a)), round(3*math.sin(a))
    for x in range(252, 269):
        for e, col in ((-1, BLACK), (1, BLACK), (0, CREAM)): p[x+dx, 176+dy+e] = col
    s = f//4 % 2
    for cx in (235, 283, 293):
        for y in range(-1, 2):
            for x in range(-1, 2): p[cx+x, 179+y] = GOLD if (x == 0 and y == 0) or ((x*y == 0) == (s == 0)) else NAVY
    for cx in (101, 121, 144, 164, 187, 207):
        for y in range(-1, 2):
            for x in range(-1, 2): p[cx+x, 180+y] = GOLD if (x == 0 and y == 0) or ((x*y == 0) == (s == 0)) else NAVY
    for k in range(4):                         # smoke puffs drift back and thin out
        t = ((f + k*24) % 96)/96
        cx, cy, r = 284-62*t, 131-17*t**.7, 1.6+6*t**.6
        for y in range(int(cy-r)-1, int(cy+r)+2):
            for x in range(int(cx-r)-1, int(cx+r)+2):
                if y > 133 or y < TOP or (x-cx)**2+(y-cy)**2 > r*r: continue
                keep = 1 if t < .12 else (x+y) % 2 == 0 if t < .55 else (x % 2 == 0 and y % 2 == 0) if t < .8 else (x % 4 == 0 and y % 4 == 0)
                if keep: p[x, y] = CREAM if t < .12 else LAV
    out = base.copy(); out.paste(im.crop((0, TOP, W, H)).resize((1200, (H-TOP)*3), 0), (0, TOP*3))
    return out
if __name__ == '__main__':
    F = [frame(f) for f in range(N)]
    ff = subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1200x630','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','slow','-crf','20','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',OUT], stdin=subprocess.PIPE)
    for _ in range(LOOPS):
        for im in F: ff.stdin.write(im.tobytes())
    ff.stdin.close(); sys.exit(ff.wait())
