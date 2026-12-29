"""Screenshots the build at reference timestamps. usage: shoot.py URL OUTDIR W H t..."""
import sys
from playwright.sync_api import sync_playwright
url, out, W, H, *ts = sys.argv[1:]
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': int(W), 'height': int(H)})
    errs = []
    pg.on('console', lambda m: m.type in ('error', 'warning') and errs.append(m.text))
    pg.on('pageerror', lambda e: errs.append(str(e)))
    for t in ts:
        pg.goto(f'{url}/?t={t}'); pg.wait_for_load_state('networkidle'); pg.wait_for_timeout(900)
        pg.screenshot(path=f'{out}/{t}.png')
    print('console errors/warnings:', errs or 'none')
    b.close()
