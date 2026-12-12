#!/usr/bin/env python3
"""Tablet screenshots for Google Play: store/play/en/tablet7-*.png (1200 x 1920) and tablet10-*.png (1600 x 2560)."""
import os, subprocess, sys, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = ROOT / 'store/play/en'
FAKE = open(ROOT / 'tools/play-assets.py').read().split('FAKE = """', 1)[1].split('"""', 1)[0]
sv = subprocess.Popen([sys.executable, '-m', 'http.server', '8842', '-d', str(ROOT / 'www')], stdout=-3, stderr=-3); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for name, w, h in [('tablet7', 600, 960), ('tablet10', 800, 1280)]:
            c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, service_workers='block')
            c.add_init_script("localStorage.setItem('edulab-quest-1',JSON.stringify({lang:'en',grade:10,ok:1,snd:false,sj:'m'}))")
            g = c.new_page(); g.goto('http://localhost:8842/#home'); g.wait_for_timeout(4000); g.screenshot(path=str(OUT / f'{name}-1.png'))
            g.evaluate("location.hash='game-heart'"); g.wait_for_function("P&&P.phase==='playing'", timeout=30000); g.wait_for_timeout(4000); g.screenshot(path=str(OUT / f'{name}-2.png'))
            g.evaluate(FAKE); g.evaluate("location.hash='home'"); g.wait_for_timeout(600); g.evaluate("location.hash='scores'"); g.wait_for_timeout(2000)
            g.evaluate("document.getElementById('pv-ar').scrollIntoView({block:'start'})"); g.wait_for_timeout(1500); g.screenshot(path=str(OUT / f'{name}-3.png'))
            c.close()
        b.close()
finally:
    sv.kill()
from PIL import Image
for f in OUT.glob('tablet*.png'): Image.open(f).convert('RGB').save(f)
print('done')
