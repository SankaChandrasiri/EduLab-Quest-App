#!/usr/bin/env python3
"""Writes www/data/version.json: a version number and the list of lesson files.
The version goes up only when a lesson file changes. Phone apps compare it with the
central copy (content.url in www/app-config.js) to know when to download new lessons.
Run after changing anything in www/data/: python3 tools/data-version.py"""
import hashlib, json, pathlib, time
d = pathlib.Path(__file__).resolve().parent.parent / 'www/data'
files = sorted(p.name for p in d.glob('*.json') if p.name != 'version.json')
h = hashlib.sha256(b''.join(hashlib.sha256((d / f).read_bytes()).digest() for f in files)).hexdigest()[:16]
vf = d / 'version.json'
old = json.loads(vf.read_text()) if vf.exists() else {}
if old.get('hash') == h and old.get('files') == files:
    print('data unchanged, version', old['v'])
else:
    v = int(time.strftime('%Y%m%d%H%M'))
    vf.write_text(json.dumps({'v': max(v, old.get('v', 0) + 1), 'hash': h, 'files': files}) + '\n')
    print('data version', json.loads(vf.read_text())['v'])
