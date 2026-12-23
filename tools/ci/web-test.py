#!/usr/bin/env python3
"""Web test: opens the app at phone and tablet sizes with ?selftest=..., prints the SELFTEST lines,
saves screenshots, and exits 1 if anything failed. Usage: web-test.py <www dir> <out dir> [sample|all]"""
import sys, subprocess, time, pathlib, json
from playwright.sync_api import sync_playwright
www, out, mode = sys.argv[1], pathlib.Path(sys.argv[2]), (sys.argv[3] if len(sys.argv) > 3 else 'sample')
out.mkdir(parents=True, exist_ok=True)
sv = subprocess.Popen([sys.executable, '-m', 'http.server', '8790', '-d', www], stdout=-3, stderr=-3); time.sleep(1)
bad = 0; summary = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=__import__('os').environ.get('CHROME') or None, args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    # bypass_csp: Playwright waits by evaluating a string, which the app's own content security policy forbids
    for name, vp, m in [('phone', {'width': 360, 'height': 740}, mode), ('tablet', {'width': 820, 'height': 1180}, 'sample')]:
        c = b.new_context(viewport=vp, service_workers='block', bypass_csp=True); g = c.new_page(); errs = []
        g.on('console', lambda x: print(name, x.text) if x.text.startswith('SELFTEST') else None)
        g.on('pageerror', lambda e: errs.append(str(e)))
        g.goto(f'http://localhost:8790/?selftest={m}'); g.wait_for_timeout(2000)
        g.screenshot(path=str(out / f'web-{name}-home.png'))
        g.wait_for_function('window.SELFTEST_RESULT', timeout=3600000)
        r = g.evaluate('window.SELFTEST_RESULT'); g.screenshot(path=str(out / f'web-{name}-progress.png'))
        for h in ['games', 'me']:
            g.evaluate(f"location.hash='{h}'"); g.wait_for_timeout(1200); g.screenshot(path=str(out / f'web-{name}-{h}.png'))
        line = f"{name} {vp['width']}px ({m}): {r['pass']} of {r['total']} passed, {r['fail']} failed, {r['errors'] + len(errs)} script errors"
        print(line); summary.append(line)
        if r['fail'] or r['errors'] or errs: bad = 1; summary += ['  ' + f for f in r['fails'][:20] + r['errs'][:10] + errs[:10]]
        c.close()
    b.close()
sv.kill()
(out / 'web-summary.txt').write_text('\n'.join(summary) + '\n')
sys.exit(bad)
