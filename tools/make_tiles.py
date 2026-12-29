"""Generates the 12 placeholder project tiles (original artwork, 800x492)."""
import base64, math, random, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
def font(p): return base64.b64encode((root/'node_modules/@fontsource'/p).read_bytes()).decode()
css = f"""<style>@font-face{{font-family:S;src:url(data:font/woff2;base64,{font('inter-tight/files/inter-tight-latin-500-normal.woff2')})}}
@font-face{{font-family:R;src:url(data:font/woff2;base64,{font('instrument-serif/files/instrument-serif-latin-400-normal.woff2')})}}
body{{margin:0}}text{{font-family:S;letter-spacing:-1.5px;fill:#fff}}.r{{font-family:R;letter-spacing:-.5px}}</style>"""
random.seed(7)
def grad(i, stops, d=(0,0,0,1)):
    s=''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in stops)
    return f'<linearGradient id="{i}" x1="{d[0]}" y1="{d[1]}" x2="{d[2]}" y2="{d[3]}">{s}</linearGradient>'
def rect(f,x=0,y=0,w=800,h=492,r=0,o=1): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" opacity="{o}"/>'
def txt(x,y,s,t,c='#fff',cls='',a='start'): return f'<text x="{x}" y="{y}" font-size="{s}" class="{cls}" text-anchor="{a}" style="fill:{c}">{t}</text>'
def circ(x,y,r,f,o=1,extra=''): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" opacity="{o}" {extra}/>'
def chrome(c='#fff'): return circ(30,28,8,c)+''.join(rect(c,330+i*52,25,34,6,3,.7) for i in range(4))+rect(c,710,16,66,24,12,.9)
def para(x,y,c='#fff',n=3,w=170): return ''.join(rect(c,x,y+i*13,w-(i%2)*30,5,2,.65) for i in range(n))
def ridge(y,amp,c):
    pts=[(0,492)]+[(x,y+random.uniform(-amp,amp)) for x in range(0,840,50)]+[(800,492)]
    return f'<polygon points="{" ".join(f"{a},{b:.0f}" for a,b in pts)}" fill="{c}"/>'
T=[]
# 1 feather light
T.append(grad('g',[(0,'#07030d'),(.55,'#2a0b55'),(1,'#d2204a')])+rect('url(#g)')+f'<g transform="rotate(-32 400 250)">'+grad('w',[(0,'#ffd8ff'),(.5,'#8b3df0'),(1,'#1b0a33')],(0,0,1,0))+rect('url(#w)',374,0,52,420,26)+rect('#ff9bb5',386,300,28,130,14,.9)+'</g>'+chrome()+txt(24,150,52,'FEATHER LIGHT,')+txt(776,262,52,'BUILT TO','#fff','','end')+txt(776,318,52,'LAST.','#fff','','end')+para(30,340)+rect('#fff',640,420,130,36,18))
# 2 switch light
T.append(grad('g',[(0,'#ff5a1f'),(.45,'#b3140c'),(1,'#120303')],(1,0,0,1))+rect('url(#g)')+chrome()+txt(70,110,48,'Time to switch')+txt(70,164,48,'the light in a new way')+rect('#d9d4d0',285,150,220,270,56)+rect('#130808',300,165,190,240,44)+circ(395,285,62,'#e0261a',.9)+circ(395,285,30,'#ff8a6a')+para(40,300)+para(590,320)+rect('#fff',60,420,110,34,17))
# 3 prism
rings=''.join(circ(400,190-0*i,120-i*11,'none',.95,f'stroke="{c}" stroke-width="10"') for i,c in enumerate(['#7ad7ff','#b58cff','#ff7ab8','#ffb45a','#e8ff8a','#5affc9']))
T.append(rect('#08070b')+rings+chrome()+txt(24,462,120,'Prisma')+para(24,120,'#fff',5,140)+para(620,190)+rect('#fff',650,420,120,34,17))
# 4 look further
dots=''.join(circ(random.uniform(0,800),random.uniform(300,492),random.uniform(1,5),random.choice(['#e9e4f2','#b9b3c9','#8a9568','#f5f2ff']),.85) for _ in range(900))
T.append(grad('g',[(0,'#9ec4d6'),(.6,'#e9ecd9')])+rect('url(#g)')+ridge(250,18,'#7f9a63')+ridge(300,14,'#4d5a3c')+dots+chrome()+txt(30,130,68,'<tspan class="r" font-style="italic">Look further</tspan>')+txt(100,190,56,'than the haze')+rect('#222',600,340,150,110,16,.55)+circ(675,395,32,'none',.9,'stroke="#fff" stroke-width="3"'))
# 5 iris
rays=''.join(f'<line x1="{420+math.cos(a)*r0:.0f}" y1="{230+math.sin(a)*r0:.0f}" x2="{420+math.cos(a+.25)*r1:.0f}" y2="{230+math.sin(a+.25)*r1:.0f}" stroke="{random.choice(["#1f6bff","#3aa0ff","#0b3bd1","#8fd0ff"])}" stroke-width="{random.uniform(.6,2.4):.1f}" opacity=".75"/>' for a,r0,r1 in [(random.uniform(0,6.28),random.uniform(42,70),random.uniform(90,185)) for _ in range(850)])
T.append(rect('#02040c')+rays+circ(420,230,44,'#000')+chrome()+txt(30,110,36,'A sharper way')+txt(30,150,36,'to see clearly')+rect('#2f7bff',30,175,90,26,13)+rect('#fff',690,70,86,62,12,.9)+txt(20,462,124,'Iris Nova'))
# 6 dial
btn=''.join(circ(150+i*80,y,24,'#1d2638',1,'stroke="#5b6b8c"') for i in range(4) for y in (340,420))
pad=circ(545,350,112,'#141a2a')+circ(545,350,40,'#05070d',1,'stroke="#9fb4da" stroke-width="10"')+''.join(circ(545+78*math.cos(k*math.pi/4),350+78*math.sin(k*math.pi/4),13,'#e8eefc') for k in range(8))
T.append(rect('#030509')+rect('#111726',40,270,720,300,40)+rect('#2b7cff',56,310,56,90,26)+btn+pad+txt(80,100,62,'Small dial,')+txt(720,165,62,'big control','#fff','','end'))
# 7 gold
T.append(rect('#070504')+grad('g',[(0,'#fff0c2'),(.5,'#b98a3a'),(1,'#4c3311')])+'<polygon points="330,130 470,130 510,250 290,250" fill="#c9c9cf"/>'+rect('url(#g)',290,250,220,120,8)+'<path d="M340 130 C360 60 440 60 460 130" stroke="#8d8d96" stroke-width="10" fill="none"/>'+chrome()+txt(400,400,46,'AURUM ONE','#d9b56a','','middle')+txt(400,450,46,'GOLD EDITION','#d9b56a','','middle'))
# 8 cloud
spokes=''.join(rect('#fff',396,70,9,70,5,.85).replace('/>',f' transform="rotate({a} 400 215)"/>') for a in range(0,360,24))
T.append(grad('g',[(0,'#1347c9'),(.6,'#8fb2ff'),(.75,'#c9b7ee'),(1,'#27478f')])+rect('url(#g)')+ridge(320,40,'#5768b8')+ridge(385,22,'#1f2f73')+spokes+chrome()+txt(24,405,58,'<tspan class="r" font-style="italic">Weightless</tspan>')+txt(24,458,52,'cloud storage')+rect('#fff',650,430,120,32,16))
# 9 waypoint
T.append(grad('g',[(0,'#3f7ba6'),(.45,'#f3b35a'),(.7,'#f6cf7e')])+rect('url(#g)')+''.join(circ(random.uniform(180,800),random.uniform(20,190),random.uniform(20,55),random.choice(['#f0b878','#fbe0b0','#c98a62']),.55) for _ in range(70))+ridge(265,45,'#7b4a2c')+ridge(335,28,'#c4761f')+ridge(420,18,'#3a2a14')+rect('#ffe7ae',345,150,110,220,0,.55)+chrome()+txt(20,375,44,'Arrive somewhere new')+txt(20,423,44,'without starting over')+rect('#fff',24,448,70,24,12)+para(520,420,'#fff',3,240))
# 10 sunfield
panels=''.join(f'<polygon points="{400+s*a},{285} {400+s*(a+18)},285 {400+s*(a*5+190)},492 {400+s*(a*5)},492" fill="#1c2540" stroke="#d99a5a" stroke-width="2"/>' for s in (-1,1) for a in (12,50,100))
T.append(grad('g',[(0,'#5d5f9e'),(.45,'#f2b27c'),(.58,'#ffd9a0'),(.6,'#8a5a32'),(1,'#2c1c10')])+rect('url(#g)')+circ(410,262,30,'#fff3cf')+panels+chrome()+txt(400,130,34,'Hybrid solar fields','#fff','','middle')+para(315,150,'#fff',2,170)+circ(560,380,13,'#c8ff3d')+rect('#222',548,392,26,40,8))
# 11 one look
cat='<g fill="#c99255"><ellipse cx="475" cy="430" rx="92" ry="120"/><circle cx="465" cy="285" r="66"/><polygon points="405,262 408,192 458,226"/><polygon points="478,224 532,194 524,268"/></g><ellipse cx="465" cy="315" rx="30" ry="22" fill="#f2dfc0"/>'+circ(442,278,7,'#2b1b0d')+circ(490,278,7,'#2b1b0d')
T.append(grad('g',[(0,'#3f8fce'),(1,'#a9d3ee')])+rect('url(#g)')+cat+chrome()+txt(24,118,64,'<tspan class="r" font-style="italic">A home starts</tspan>')+txt(24,176,54,'WITH ONE SMALL LOOK')+para(40,240)+rect('#fff',620,330,130,34,17))
# 12 small numbers
T.append(grad('g',[(0,'#bcc4e6'),(1,'#f1d9bd')])+rect('url(#g)')+'<g fill="#e8c6a0"><ellipse cx="460" cy="190" rx="70" ry="86"/><rect x="430" y="255" width="60" height="60"/><path d="M300 492 C310 330 400 300 460 300 C540 300 620 340 630 492Z"/></g>'+chrome()+txt(30,110,46,'<tspan class="r" font-style="italic">Small numbers,</tspan>')+txt(30,160,46,'<tspan class="r" font-style="italic">big consequences</tspan>')+''.join(rect('#fff',60+i*230,330,200,90,10,.3) for i in range(3)))
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':800,'height':492})
    for i,body in enumerate(T):
        pg.set_content(css+f'<svg width="800" height="492" viewBox="0 0 800 492">{body}</svg>'); pg.evaluate('document.fonts.ready')
        pg.screenshot(path=str(root/f'src/assets/tiles/tile-{i+1:02d}.jpg'),type='jpeg',quality=82)
    b.close()
