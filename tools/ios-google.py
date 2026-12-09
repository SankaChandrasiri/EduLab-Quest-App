#!/usr/bin/env python3
"""Lets Google sign-in return to the iOS app.
Reads google.iOSClientId from www/auth-config.js and adds its reversed form
(com.googleusercontent.apps.<id>) as a URL scheme in ios/App/App/Info.plist.
Safe to run many times. Does nothing while the iOS client ID is empty."""
import plistlib, re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
cfg = (root / 'www/auth-config.js').read_text()
m = re.search(r"iOSClientId\s*:\s*['\"]([^'\"]*)['\"]", cfg)
cid = m.group(1).strip() if m else ''
if not cid:
    print('ios-google: no iOSClientId in www/auth-config.js yet, Info.plist left as it is'); sys.exit(0)
if not cid.endswith('.apps.googleusercontent.com'):
    sys.exit('ios-google: iOSClientId should end with .apps.googleusercontent.com')
scheme = 'com.googleusercontent.apps.' + cid[:-len('.apps.googleusercontent.com')]
p = root / 'ios/App/App/Info.plist'
d = plistlib.loads(p.read_bytes())
types = d.setdefault('CFBundleURLTypes', [])
types[:] = [t for t in types if t.get('CFBundleURLName') != 'google-sign-in']
types.append({'CFBundleURLName': 'google-sign-in', 'CFBundleURLSchemes': [scheme]})
d['GIDClientID'] = cid
p.write_bytes(plistlib.dumps(d))
print('ios-google: URL scheme', scheme, 'added to Info.plist')
