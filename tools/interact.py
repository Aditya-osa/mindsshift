import sys
from playwright.sync_api import sync_playwright
url='http://localhost:4173'
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1366,'height':768}); errs=[]
    pg.on('console',lambda m: m.type in('error','warning') and errs.append(m.text)); pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(2500)
    y=lambda: pg.evaluate('scrollY')
    pg.mouse.move(600,400)
    for _ in range(4): pg.mouse.wheel(0,500); pg.wait_for_timeout(200)
    pg.wait_for_timeout(1200); print('wheel scroll ->',round(y()))
    pg.click('.pill--menu'); pg.wait_for_timeout(1200); pg.screenshot(path='/home/claude/shots/menu.png'); print('menu open', pg.locator('.menu.is-open').count())
    pg.keyboard.press('Escape'); pg.wait_for_timeout(900); print('closed by Esc', pg.locator('.menu.is-open').count()==0)
    pg.click('.pill--menu'); pg.wait_for_timeout(1000); pg.click('.menu button:has-text("Work")'); pg.wait_for_timeout(2800); print('menu->Work y',round(y()))
    pg.hover('.tile >> nth=8'); pg.wait_for_timeout(800); print('hover caption:',pg.inner_text('.work__info h2'))
    pg.hover('.footbar li >> nth=0'); pg.wait_for_timeout(600); pg.screenshot(path='/home/claude/shots/work-hover.png')
    pg.click('.theme'); pg.wait_for_timeout(700); pg.screenshot(path='/home/claude/shots/toggle.png')
    pg.click('.logo'); pg.wait_for_timeout(2800); print('logo->top y',round(y()))
    pg.evaluate('window.scrollTo(0,document.body.scrollHeight)'); pg.wait_for_timeout(2500); pg.screenshot(path='/home/claude/shots/end.png')
    for _ in range(40): pg.mouse.wheel(0,-600); pg.wait_for_timeout(60)
    pg.wait_for_timeout(2000); print('scroll back y',round(y())); pg.screenshot(path='/home/claude/shots/back.png')
    print('console:',errs or 'clean')
    for name,w,h in [('laptop',1366,768),('tablet',820,1180),('mobile',390,844),('land',844,390)]:
        c=b.new_page(viewport={'width':w,'height':h}); e=[]
        c.on('pageerror',lambda x:e.append(str(x)))
        for t in [1.53,3.3,5.33,10.6,18.5]:
            c.goto(f'{url}/?t={t}'); c.wait_for_timeout(1100); c.screenshot(path=f'/home/claude/shots/{name}-{t}.png')
        print(name,'overflow-x',c.evaluate('document.documentElement.scrollWidth>innerWidth'),'errors',e)
        c.close()
    b.close()
