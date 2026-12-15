#!/usr/bin/env python3
"""Google Play store graphics for EduLab Quest, in English, Sinhala and Tamil.
Writes store/play/<lang>/: phone-1..5.png (1080 x 1920, captioned), feature-graphic.png (1024 x 500),
and store/play/icon-512.png. Needs Pillow and Playwright with Chrome.  Usage: python3 tools/play-assets.py"""
import os, subprocess, sys, time, shutil, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'store/play'
PORT = '8841'
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
CAP = {  # caption above each screenshot
    'en': ['Sail between topic islands', 'Every answer explained step by step', '3D science you can turn and touch', 'See your progress by area and day', 'Pick your colours, day or night'],
    'si': ['මාතෘකා දූපත් අතර යාත්‍රා කරන්න', 'සෑම පිළිතුරක්ම පියවරෙන් පියවර', 'කරකවා ස්පර්ශ කළ හැකි ත්‍රිමාණ විද්‍යාව', 'අංශය හා දිනය අනුව ඔබේ ප්‍රගතිය', 'දිවා හෝ රාත්‍රී, ඔබේ වර්ණ තෝරන්න'],
    'ta': ['தலைப்புத் தீவுகளிடையே பயணியுங்கள்', 'ஒவ்வொரு விடையும் படிப்படியாக', 'சுழற்றித் தொடக்கூடிய 3D விஞ்ஞானம்', 'பகுதி, நாள் வாரியாக முன்னேற்றம்', 'பகல் அல்லது இரவு, உமது நிறங்கள்'],
}
FEAT = {
    'en': ['EduLab Quest', 'O/L Maths and Science games', 'English · සිංහල · தமிழ்'],
    'si': ['EduLab Quest', 'සා/පෙළ ගණිතය සහ විද්‍යාව ක්‍රීඩා', 'English · සිංහල · தமிழ்'],
    'ta': ['EduLab Quest', 'சா/த கணிதம், விஞ்ஞான விளையாட்டுகள்', 'English · සිංහල · தமிழ்'],
}
FAKE = """()=>{const S=secs({});st.sec={};S.forEach((s,i)=>{if(i%3===2)return;const x=8+i%5*2,m=Math.round(x*((i*37)%100)/100);st.sec[s.id]={m,x,L:[.2,.5,.8,.97][i%4],d:i%4==3?['a','b','c']:['a']}});const ev=[];for(let k=0;k<80;k++){if(k%3==1)continue;const D=new Date(Date.now()-k*864e5),d=`${D.getFullYear()}-${D.getMonth()+1}-${D.getDate()}`,s=S[(k*7)%S.length];for(let j=0;j<(k*13)%34;j++)ev.push([d,s.id,1+j%2,2,1])}st.ev=ev.reverse();st.hist=[40,55,62,70,58,81];save()}"""
FONT = "@font-face{font-family:Cav;src:url(/fonts/caveat-700.woff2)}@font-face{font-family:G;src:url(/fonts/gabarito.woff2)}@font-face{font-family:S;font-weight:700;src:url(/fonts/noto-sans-sinhala-sinhala-700-normal.woff2)}@font-face{font-family:T;font-weight:700;src:url(/fonts/noto-sans-tamil-tamil-700-normal.woff2)}body{margin:0;font-family:G,S,T,sans-serif}"
BG = 'linear-gradient(160deg,#E4F2FF,#A9D0FF)'

def frame(b, shot, cap, path):
    g = b.new_page(viewport={'width': 1080, 'height': 1920})
    g.goto(f'http://localhost:{PORT}/index.html')  # same origin, so fonts load
    g.set_content(f"""<style>{FONT}.f{{width:1080px;height:1920px;background:{BG};display:flex;flex-direction:column;align-items:center;box-sizing:border-box;padding-top:110px}}
    h1{{color:#173A8A;font-size:66px;line-height:1.2;text-align:center;margin:0 70px 70px;font-weight:800}}img{{width:780px;border-radius:56px;box-shadow:0 30px 80px #173A8A44;border:10px solid #173A8A}}</style>
    <div class="f"><h1>{cap}</h1><img src="data:image/png;base64,{__import__('base64').b64encode(open(shot,'rb').read()).decode()}"></div>""")
    g.wait_for_timeout(600); g.screenshot(path=path); g.close()

def feature(b, lang, path):
    a, s, l = FEAT[lang]; icon = (ROOT / 'www/icons/icon.svg').read_text()
    g = b.new_page(viewport={'width': 1024, 'height': 500}); g.goto(f'http://localhost:{PORT}/index.html')
    g.set_content(f"""<style>{FONT}.f{{width:1024px;height:500px;background:{BG};display:flex;align-items:center;gap:56px;padding:0 70px;box-sizing:border-box;color:#173A8A}}
    .i svg{{width:260px;height:260px;border-radius:58px;box-shadow:0 20px 60px #173A8A33}}h1{{font:700 104px/1 Cav,G,S,T,sans-serif;margin:0}}p{{font-size:34px;margin:14px 0 0;font-weight:700}}small{{display:block;margin-top:22px;font-size:28px;opacity:.85}}</style>
    <div class="f"><div class="i">{icon}</div><div><h1>{a}</h1><p>{s}</p><small>{l}</small></div></div>""")
    g.wait_for_timeout(600); g.screenshot(path=path); g.close()

def shots(b, lang, tmp):
    c = b.new_context(viewport={'width': 360, 'height': 640}, device_scale_factor=3, service_workers='block')
    c.add_init_script("if(!localStorage.getItem('edulab-quest-1'))localStorage.setItem('edulab-quest-1',JSON.stringify({lang:'%s',grade:10,ok:1,snd:false,sj:'m'}))" % lang)
    g = c.new_page(); g.goto(f'http://localhost:{PORT}/'); g.wait_for_timeout(2500); out = []
    def snap(n): f = f'{tmp}/{lang}{n}.png'; g.screenshot(path=f); out.append(f)
    g.evaluate("location.hash='home'"); g.wait_for_timeout(3000); snap(1)
    g.evaluate("location.hash='game-sper_sling'"); g.wait_for_function("P&&P.phase==='playing'", timeout=15000); g.wait_for_timeout(1500)
    g.evaluate("()=>{P.ctx.reveal();const b=document.getElementById('go');b.disabled=false;b.click()}"); g.wait_for_timeout(1200)
    g.evaluate("document.getElementById('fb').scrollIntoView({block:'center'})"); g.wait_for_timeout(500); snap(2)
    g.evaluate("location.hash='game-heart'"); g.wait_for_function("P&&P.phase==='playing'", timeout=15000); g.wait_for_timeout(3500); snap(3)
    g.evaluate(FAKE); g.evaluate("location.hash='home'"); g.wait_for_timeout(500); g.evaluate("location.hash='scores'"); g.wait_for_timeout(1500)
    g.evaluate("document.getElementById('pv-ar').scrollIntoView({block:'start'})"); g.wait_for_timeout(1300); snap(4)
    g.evaluate("()=>{st.theme='night';applyTheme();save()}"); g.evaluate("location.hash='me'"); g.wait_for_timeout(1500)
    g.evaluate("document.querySelector('.themes').scrollIntoView({block:'center'})"); g.wait_for_timeout(500); snap(5)
    c.close(); return out

def main():
    tmp = '/tmp/play-shots'; os.makedirs(tmp, exist_ok=True)
    sv = subprocess.Popen([sys.executable, '-m', 'http.server', PORT, '-d', str(ROOT / 'www')], stdout=-3, stderr=-3); time.sleep(1)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
            for lang in ['en', 'si', 'ta']:
                d = OUT / lang; d.mkdir(parents=True, exist_ok=True)
                for i, s in enumerate(shots(b, lang, tmp)): frame(b, s, CAP[lang][i], str(d / f'phone-{i + 1}.png'))
                feature(b, lang, str(d / 'feature-graphic.png')); print(lang, 'done')
            b.close()
    finally:
        sv.kill()
    shutil.copy(ROOT / 'www/icons/icon-512.png', OUT / 'icon-512.png')
    from PIL import Image
    for f in OUT.rglob('*.png'):  # Play wants 24-bit PNG or JPEG for screenshots and the feature graphic
        im = Image.open(f); im.convert('RGB').save(f, optimize=True)

if __name__ == '__main__':
    main()
