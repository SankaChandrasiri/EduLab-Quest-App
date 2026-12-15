"""App icon and splash for Android and iOS. Run after cap add: python3 tools/native-icons.py (needs Pillow and Playwright)."""
import os,glob,re
from PIL import Image
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
svg=open('www/icons/icon.svg').read(); art=re.search(r'<defs>.*?</defs>',svg,re.S).group(0)+re.search(r'<g id="art">.*</g>',svg,re.S).group(0)  # the picture without its background
W='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">'
# art sits in the 66/108 safe zone
fg=W+'<g transform="translate(512 512) scale(.8) translate(-512 -513)">'+art+'</g></svg>'
# monochrome (themed Android icons): www/icons/icon-mono.svg (white shield, flask cut out), else all white
mono=(W+'<g transform="translate(512 512) scale(.8) translate(-512 -513)">'+re.search(r'<defs>.*?</defs>',open('www/icons/icon-mono.svg').read(),re.S).group(0)+re.search(r'<g id="art">.*</g>',open('www/icons/icon-mono.svg').read(),re.S).group(0)+'</g></svg>') if os.path.exists('www/icons/icon-mono.svg') else re.sub(r'(fill|stroke)="(?!none)[^"]+"',r'\1="#fff"',fg.replace('r="138" fill="url(#n)"','r="132" fill="none" stroke="#fff" stroke-width="26"'))
def shot(b,s,n,f):
    g=b.new_page(viewport={'width':n,'height':n}); g.set_content(f'<style>body{{margin:0;background:transparent}}svg{{display:block;width:{n}px;height:{n}px}}</style>'+s); g.screenshot(path=f,omit_background=True); g.close()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome') if os.path.exists('/usr/bin/google-chrome') else p.chromium.launch()
    R='android/app/src/main/res/'
    for d,s in dict(mdpi=48,hdpi=72,xhdpi=96,xxhdpi=144,xxxhdpi=192).items():
        m=R+'mipmap-'+d+'/'
        shot(b,svg.replace('<svg ','<svg style="border-radius:22%" ',1),s,m+'ic_launcher.png'); shot(b,svg.replace('<svg ','<svg style="border-radius:50%" ',1),s,m+'ic_launcher_round.png')
        shot(b,fg,s*108//48,m+'ic_launcher_foreground.png'); shot(b,mono,s*108//48,m+'ic_launcher_monochrome.png')
    for x in glob.glob(R+'mipmap-anydpi-v26/*.xml'):
        open(x,'w').write('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n  <background android:drawable="@color/ic_launcher_background"/>\n  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n  <monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>\n</adaptive-icon>\n')
    open(R+'values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <color name="ic_launcher_background">#D6EBFF</color>\n</resources>\n')
    shot(b,svg,1024,'/tmp/i.png'); Image.open('/tmp/i.png').convert('RGB').save('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
    shot(b,fg,1024,'/tmp/fg.png')
    for f in glob.glob(R+'drawable*/splash.png')+glob.glob('ios/App/App/Assets.xcassets/Splash.imageset/*.png'):
        w,h=Image.open(f).size; o=Image.new('RGB',(w,h),'#D6EBFF'); k=int(min(w,h)*.5); a=Image.open('/tmp/fg.png').resize((k,k)); o.paste(a,((w-k)//2,(h-k)//2),a); o.save(f)
