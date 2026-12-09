"""Adds step-by-step explanations for the science questions to www/data/*.json. Run after extract.py.
Each question gets: p = the lesson point that explains it (tools/points.json, from EduLab OL), w = extra working or reason (below)."""
import json, re, os
H = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(f'{H}/points.json'))          # {lang: {lesson: [points]}}
# working that reads the same in every language
N = {
's10-2-1.3': '5 + 5 = 10 km, 5 − 5 = 0', 's10-2-5.4': '40 ÷ 8 = 5 m s⁻¹', 's10-2-6.4': '10 × 6 = 60 m', 's10-3-2.1': '2 + 8 + 6 = 16', 's10-3-2.3': 'O (2, 6)', 's10-3-3.4': '10 + 7 = 17', 's10-3-4.3': '37 − 17 = 20',
's10-3-7.0': 'Mg²⁺ + 2Cl⁻ → MgCl₂', 's10-3-7.1': 'Ca²⁺ + 2OH⁻ → Ca(OH)₂', 's10-3-7.4': 'H 2 + S 1 + O 4 = 7', 's10-4-2.0': 'F = ma = 4 × 3 = 12 N', 's10-4-2.1': 'a = F ÷ m: F/2 = 3 × F/6', 's10-4-2.3': 'a = F ÷ m, so 2F ÷ m = 2a'.replace(', so ', ' ⇒ '),
's10-4-5.2': 'W = mg = 2 × 1.6 = 3.2 N', 's10-7-1.4': '40 ÷ 12 = 3.3', 's10-7-2.0': '40 + 12 + 3 × 16 = 100', 's10-7-2.1': '14 + 3 × 1 = 17', 's10-7-2.2': '2 × 1 + 32 + 4 × 16 = 98', 's10-7-2.3': '23 + 16 + 1 = 40',
's10-7-4.0': 'n = m ÷ M = 36 ÷ 18 = 2', 's10-7-4.1': 'm = n × M = 0.5 × 58.5 = 29.25 g', 's10-7-4.2': 'n = m ÷ M = 88 ÷ 44 = 2', 's10-8-2.2': 'C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂',
's10-9-1.0': '8 − 5 = 3 N', 's10-9-1.1': '120 + 80 = 200 N', 's10-9-1.2': '500 − 500 = 0 N', 's10-9-1.3': '10 − 4 = 6 N', 's10-9-2.0': '4 + 6 = 10 N', 's10-9-2.1': '10 − 4 = 6 N', 's10-9-2.2': '3 × 0.5 = 3 × 0.5', 's10-9-2.4': '2 + 8 = 10 N',
's10-9-3.0': 'R² = 3² + 4² = 25 ⇒ R = 5 N', 's10-9-3.3': '5 + 12 = 17 N', 's10-10-1.0': 'Mg (2, 8, 2) → Mg²⁺ (2, 8) + 2e⁻', 's10-10-1.2': 'Na (2, 8, 1) → Na⁺ (2, 8) + e⁻', 's10-10-1.3': 'Cl (2, 8, 7) + e⁻ → Cl⁻ (2, 8, 8)',
's10-10-2.0': 'N (2, 5): 8 − 5 = 3', 's10-10-2.2': 'O (2, 6): 8 − 6 = 2', 's10-10-2.4': 'O (2, 6): 8 − 6 = 2', 's10-11-2.1': 'M = F × d = 15 × 0.4 = 6 N m', 's10-11-2.4': 'M = F × d = 20 × 0.3 = 6 N m', 's10-12-2.0': '100 ÷ 2 = 50 N', 's10-12-2.1': '200 ÷ 2 = 100 N',
's10-15-1.4': 'P = F ÷ A, F ÷ (A/2) = 2 × F/A', 's10-15-2.0': 'P = hρg = 5 × 1000 × 10 = 50 000 Pa', 's10-15-2.3': 'P = hρg = 2 × 800 × 10 = 16 000 Pa', 's10-15-3.0': 'P = 50 ÷ 0.01 = 5000 Pa, F = 5000 × 0.5 = 2500 N', 's10-15-3.4': 'P = F ÷ A = 20 ÷ 2 = 10 N cm⁻²', 's10-15-5.0': '10 − 6 = 4 N',
's10-16-2.0': '2Mg + O₂ → 2MgO: Mg 2 = 2, O 2 = 2', 's10-16-2.1': '2H₂ + O₂ → 2H₂O: H 4 = 4, O 2 = 2', 's10-16-2.4': 'CH₄ + 2O₂ → CO₂ + 2H₂O: C 1 = 1, H 4 = 4, O 4 = 4', 's10-16-3.1': 'Zn + CuSO₄ → ZnSO₄ + Cu', 's10-16-4.4': '2Na + 2H₂O → 2NaOH + H₂', 's10-16-5.0': 'Zn + CuSO₄ → ZnSO₄ + Cu', 's10-16-5.1': 'K > Na > Ca > Mg > Al > Zn > Fe > Pb > H > Cu > Ag > Au',
's10-18-1.2': 'W = F × d = F × 0 = 0 J', 's10-19-2.4': 'I = Q ÷ t = 30 ÷ 10 = 3 A', 's10-19-3.0': 'R = V ÷ I = 12 ÷ 2 = 6 Ω', 's10-19-3.1': 'I = V ÷ R = 10 ÷ 5 = 2 A', 's10-19-4.0': 'R ∝ l ⇒ 2l → 2R', 's10-19-5.0': '4, 7, × 1000 → 47 000 Ω', 's10-19-5.4': '2, 2, × 10 → 220 Ω', 's10-19-6.2': '2 + 3 + 5 = 10 Ω', 's10-19-6.3': '6 × 6 ÷ (6 + 6) = 3 Ω', 's10-20-4.4': '46 ÷ 2 = 23',
's11-2-1.4': '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', 's11-3-2.1': 'n = m ÷ M = 2 ÷ 40 = 0.05 mol', 's11-3-2.2': '20 ÷ 200 = 0.1', 's11-4-1.0': 'v = fλ = 5 × 2 = 10 m s⁻¹', 's11-5-1.0': 'r = i = 35°', 's11-5-1.3': '2 + 2 = 4 m', 's11-5-2.4': 'f = r ÷ 2', 's11-5-4.4': 'P = 1 ÷ f = 1 ÷ 0.5 = 2 D',
's11-7-1.1': 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂', 's11-7-3.0': 'H₂SO₄ + 2KOH → K₂SO₄ + 2H₂O', 's11-7-3.4': 'HNO₃ + NaOH → NaNO₃ + H₂O', 's11-9-2.0': 'Q = mcθ = 2 × 4200 × 5 = 42 000 J', 's11-10-1.0': 'I = P ÷ V = 1150 ÷ 230 = 5 A', 's11-10-1.3': '60 W = 60 J s⁻¹', 's11-10-2.1': '400 ÷ 500 × 100 = 80%', 's11-10-2.4': '5 × 30 = Rs. 150', 's11-12-1.0': 'Zn → Zn²⁺ + 2e⁻', 's11-12-2.0': '2H⁺ + 2e⁻ → H₂', 's11-14-2.4': 'C₂H₅–OH',
's10-2-2.0': 'v = d ÷ t = 120 ÷ 2 = 60 km h⁻¹', 's10-2-3.1': '50 ÷ 25 = 2 m s⁻¹', 's10-2-3.4': '300 ÷ 20 = 15 m s⁻¹', 's10-2-7.0': 'v = gt = 10 × 3 = 30 m s⁻¹', 's10-3-2.0': '2 + 8 + 2 = 12', 's10-3-2.2': '2 + 8 + 8 + 1 = 19', 's10-4-2.2': 'a = F ÷ m = 30 ÷ 6 = 5 m s⁻²', 's10-4-4.0': 'p = mv = 1500 × 20 = 30 000 kg m s⁻¹', 's10-4-5.0': 'W = mg = 50 × 10 = 500 N', 's10-7-2.4': '24 + 2 × (16 + 1) = 58', 's10-7-3.2': 'H₂O: 2 + 1 = 3', 's10-7-3.3': '0.5 × 6.022 × 10²³ = 3.011 × 10²³', 's10-7-4.3': 'm = n × M = 3 × 16 = 48 g', 's10-11-1.0': 'M = F × d = 20 × 0.5 = 10 N m', 's10-14-4.1': '28 ÷ 2 = 14', 's10-15-1.0': 'P = F ÷ A = 600 ÷ 2 = 300 Pa', 's10-15-1.3': 'P = F ÷ A = 200 ÷ 0.5 = 400 Pa', 's10-18-1.0': 'W = F × d = 30 × 4 = 120 J', 's10-18-1.3': 'W = F × d = 50 × 2 = 100 J', 's10-18-1.4': 'W = F × d = 1 N × 1 m = 1 J', 's10-18-2.0': 'E = ½mv² = ½ × 2 × 3² = 9 J', 's10-18-2.1': 'E = mgh = 5 × 10 × 2 = 100 J', 's10-18-3.0': 'P = W ÷ t = 3000 ÷ 10 = 300 W', 's10-18-3.1': 'E = P × t = 60 × 10 = 600 J', 's10-18-3.3': 'W = 500 × 4 = 2000 J, P = 2000 ÷ 5 = 400 W', 's10-19-3.3': 'V = IR = 4 × 3 = 12 V', 's11-3-2.0': '500 cm³ = 0.5 dm³, 20 ÷ 0.5 = 40 g dm⁻³', 's11-3-2.3': '0.5 ÷ 2 = 0.25 mol dm⁻³', 's11-3-2.4': '10 cm × 10 cm × 10 cm = 1000 cm³', 's11-8-2.0': 'Q = mcθ = 100 × 4.2 × 5 = 2100 J', 's11-8-2.2': 'Q = mcθ = 50 × 4.2 × 10 = 2100 J', 's11-9-1.0': '27 + 273 = 300 K', 's11-9-1.4': '373 − 273 = 100 °C', 's11-9-2.3': 'Q = mcθ = 0.5 × 900 × 20 = 9000 J', 's11-10-1.1': 'P = VI = 12 × 2 = 24 W', 's11-10-1.2': 'P = I²R = 4² × 50 = 800 W', 's11-10-2.0': '100 W = 0.1 kW, 0.1 × 10 = 1 kWh', 's11-10-2.2': '30 min = 0.5 h, 2 × 0.5 = 1 kWh', 's11-13-3.0': '230 × 20 ÷ 100 = 46 V',
}
# reasons the lesson point does not give: [English, Sinhala, Tamil]
T = {
's10-1-2.1': ['Carbohydrates have only C, H and O. Proteins also have nitrogen.', 'කාබොහයිඩ්‍රේටවල C, H, O පමණි. ප්‍රෝටීනවල නයිට්‍රජන් ද ඇත.', 'காபோவைதரேற்றில் C, H, O மட்டுமே. புரதத்தில் நைதரசனும் உண்டு.'],
's10-1-2.4': ['Kwashiorkor: a swollen belly and poor growth when food has too little protein.', 'ක්වෝෂියෝකෝර්: ප්‍රෝටීන් මඳ වූ විට උදරය ඉදිමී වර්ධනය අඩු වේ.', 'குவாசியோக்கர்: புரதம் குறைந்தால் வயிறு வீங்கி வளர்ச்சி குறையும்.'],
's10-1-4.0': ['The base pairs are always A–T and C–G.', 'භෂ්ම යුගල සැමවිටම A–T සහ C–G වේ.', 'மூலச்சோடிகள் எப்போதும் A–T, C–G.'],
's10-1-4.1': ['Nucleic acids contain phosphate groups, so they have phosphorus.', 'න්‍යෂ්ටික අම්ලවල පොස්පේට් කාණ්ඩ ඇති නිසා පොස්පරස් ඇත.', 'கருவமிலத்தில் பொசுபேற்றுக் கூட்டம் இருப்பதால் பொசுபரசு உண்டு.'],
's10-1-4.4': ['The base pairs are always A–T and C–G.', 'භෂ්ම යුගල සැමවිටම A–T සහ C–G වේ.', 'மூலச்சோடிகள் எப்போதும் A–T, C–G.'],
's10-1-5.1': ['Oxygen pulls the shared electrons closer, so it is slightly negative.', 'ඔක්සිජන් හවුල් ඉලෙක්ට්‍රෝන තමා වෙත ඇද ගන්නා නිසා මඳක් සෘණ වේ.', 'ஒட்சிசன் பங்கிட்ட இலத்திரன்களை இழுப்பதால் சற்று எதிரேற்றம் பெறும்.'],
's10-1-5.3': ['Evaporating sweat takes a lot of heat from the skin.', 'දහඩිය වාෂ්ප වීමේදී සමෙන් විශාල තාපයක් ලබා ගනී.', 'வியர்வை ஆவியாகும்போது தோலிலிருந்து அதிக வெப்பம் எடுக்கும்.'],
's10-1-5.4': ['Water expands when it freezes: same mass, more volume, so lower density.', 'ජලය මිදෙන විට ප්‍රසාරණය වේ: එකම ස්කන්ධය, වැඩි පරිමාව, අඩු ඝනත්වය.', 'நீர் உறையும்போது விரியும்: ஒரே திணிவு, கூடிய கனவளவு, குறைந்த அடர்த்தி.'],
's10-2-4.4': ['Acceleration has both size and direction.', 'ත්වරණයට විශාලත්වයක් හා දිශාවක් ඇත.', 'ஆர்முடுகலுக்குப் பருமனும் திசையும் உண்டு.'],
's10-2-5.3': ['A steeper line means a larger velocity. Velocity is growing, so the body accelerates.', 'බෑවුම වැඩි නම් ප්‍රවේගය වැඩියි. ප්‍රවේගය වැඩි වන නිසා ත්වරණයකි.', 'சாய்வு கூடினால் வேகம் கூடும். வேகம் கூடுவதால் ஆர்முடுகல்.'],
's10-2-6.3': ['The velocity gets smaller with time. That is retardation.', 'කාලය සමඟ ප්‍රවේගය අඩු වේ. එය මන්දනයයි.', 'நேரத்துடன் வேகம் குறைகிறது. அது அமர்முடுகல்.'],
's10-2-7.2': ['With no air there is no air resistance, so both fall with the same g.', 'වාතය නැති නිසා ප්‍රතිරෝධයක් නැත. දෙකම එකම g ත්වරණයෙන් වැටේ.', 'வளி இல்லாததால் தடை இல்லை. இரண்டும் ஒரே g உடன் விழும்.'],
's10-2-7.3': ['It slows going up and stops for a moment before it falls back.', 'ඉහළ යද්දී මන්දනය වී, ආපසු වැටීමට පෙර මොහොතක් නවතී.', 'மேலே செல்லும்போது மெதுவாகி, விழுமுன் கணநேரம் நிற்கும்.'],
's10-3-2.4': ['8 electrons fill the second shell, so it does not gain, lose or share any.', 'දෙවන කවචය ඉලෙක්ට්‍රෝන 8කින් පිරී ඇති නිසා ඉලෙක්ට්‍රෝන ගැනීම, දීම හෝ හවුල් කිරීම නොකරයි.', 'இரண்டாம் ஓட்டில் 8 இலத்திரன்கள் நிறைந்துள்ளதால் எடுக்கவோ கொடுக்கவோ பங்கிடவோ மாட்டாது.'],
's10-3-5.4': ['Group 17 becomes less reactive going down. Fluorine is at the top.', '17 කාණ්ඩයේ පහළට යන විට සක්‍රියතාව අඩු වේ. ෆ්ලුවොරීන් ඉහළින්ම ඇත.', '17 ஆம் கூட்டத்தில் கீழே செல்லத் தாக்குதிறன் குறையும். புளோரீன் மேலே உள்ளது.'],
's10-3-6.3': ['Ductile: drawn into wires. Malleable: beaten into sheets.', 'තන්‍ය: කම්බි ලෙස ඇදිය හැක. ආහන්‍ය: තහඩු ලෙස තැළිය හැක.', 'நீட்டற்தகவு: கம்பியாக இழுக்கலாம். அடித்து விரிதகவு: தகடாக்கலாம்.'],
's10-4-1.2': ['The more mass a body has, the harder it is to start or stop it.', 'ස්කන්ධය වැඩි වන තරමට එය චලනය කිරීම හෝ නැවැත්වීම අපහසුයි.', 'திணிவு கூடக்கூட, அதை அசைப்பதும் நிறுத்துவதும் கடினம்.'],
's10-4-1.3': ['A force can change speed, direction or shape. Mass stays the same.', 'බලයකින් වේගය, දිශාව, හැඩය වෙනස් කළ හැක. ස්කන්ධය වෙනස් නොවේ.', 'விசை கதி, திசை, வடிவத்தை மாற்றும். திணிவு மாறாது.'],
's10-4-3.1': ['Every action has an equal and opposite reaction: back on the water, forward on the swimmer.', 'සෑම ක්‍රියාවකටම සමාන ප්‍රතිවිරුද්ධ ප්‍රතික්‍රියාවක් ඇත: ජලය පසුපසට, පිහිනන්නා ඉදිරියට.', 'ஒவ்வொரு தாக்கத்திற்கும் சமமான எதிர்த்தாக்கம்: நீர் பின்னே, நீந்துபவர் முன்னே.'],
's10-4-3.3': ['The gun pushes the bullet forward, and the bullet pushes the gun back equally.', 'තුවක්කුව උණ්ඩය ඉදිරියට තල්ලු කරයි; උණ්ඩය තුවක්කුව සමාන බලයෙන් පසුපසට තල්ලු කරයි.', 'துப்பாக்கி குண்டை முன்னே தள்ளும்; குண்டு துப்பாக்கியைச் சமமாகப் பின்னே தள்ளும்.'],
's10-4-4.1': ['Force = change of momentum ÷ time. A longer time gives a smaller force.', 'බලය = ගම්‍යතා වෙනස ÷ කාලය. කාලය වැඩි නම් බලය අඩුයි.', 'விசை = உந்த மாற்றம் ÷ நேரம். நேரம் கூடினால் விசை குறையும்.'],
's10-4-5.3': ['A beam balance compares masses. A spring balance measures weight.', 'දඬු තරාදියෙන් ස්කන්ධ සසඳයි. දුනු තරාදියෙන් බර මනී.', 'துலாக்கோல் திணிவை ஒப்பிடும். விற்றராசு நிறையை அளக்கும்.'],
's10-5-1.1': ['Work done against friction turns into heat.', 'ඝර්ෂණයට එරෙහිව කරන කාර්යය තාපය බවට පත් වේ.', 'உராய்வுக்கு எதிரான வேலை வெப்பமாக மாறும்.'],
's10-5-1.3': ['Friction always acts against the motion, so it is to the left.', 'ඝර්ෂණය සැමවිටම චලිතයට විරුද්ධයි; එනිසා වමටයි.', 'உராய்வு எப்போதும் இயக்கத்திற்கு எதிர்; எனவே இடப்புறம்.'],
's10-5-1.4': ['Feet and fingers would slip: friction gives the grip.', 'පාද හා ඇඟිලි ලිස්සයි: ග්‍රහණය ලැබෙන්නේ ඝර්ෂණයෙනි.', 'கால், விரல்கள் வழுக்கும்: பிடிமானம் தருவது உராய்வே.'],
's10-5-3.1': ['The block presses harder on the surface (a larger normal force).', 'කුට්ටිය පෘෂ්ඨය මත වැඩියෙන් තෙරපේ (අභිලම්බ බලය වැඩි වේ).', 'குற்றி மேற்பரப்பை அதிகம் அழுத்தும் (செவ்வன் விசை கூடும்).'],
's10-5-4.3': ['Rolling friction is much smaller than sliding friction.', 'රෝලන ඝර්ෂණය ලිස්සන ඝර්ෂණයට වඩා බෙහෙවින් අඩුයි.', 'உருளல் உராய்வு வழுக்கல் உராய்விலும் மிகக் குறைவு.'],
's10-6-1.4': ['Amoeba is made of a single cell.', 'ඇමීබා එක් සෛලයකින් සෑදී ඇත.', 'அமீபா ஒரே கலத்தாலானது.'],
's10-6-2.3': ['Animal cells have no cell wall to hold a fixed shape.', 'සත්ත්ව සෛලවලට හැඩය රඳවන සෛල බිත්තියක් නැත.', 'விலங்குக் கலத்தில் வடிவத்தை நிலைநிறுத்தும் கலச்சுவர் இல்லை.'],
's10-6-4.1': ['Meta means middle: in metaphase chromosomes line up at the middle.', 'යෝග කලාවේදී වර්ණදේහ සෛලයේ මැද පෙළ ගැසේ.', 'அனுவவத்தையில் நிறமூர்த்தங்கள் நடுவில் வரிசையாகும்.'],
's10-6-4.4': ['Meiosis makes gametes (sperm and ova), so it is in the reproductive organs.', 'ඌනන විභාජනයෙන් ජන්මාණු සෑදේ. එය සිදුවන්නේ ප්‍රජනක අවයවවලයි.', 'ஒடுக்கற்பிரிவு புணரிகளை ஆக்கும்; எனவே இனப்பெருக்க உறுப்புகளில் நிகழும்.'],
's10-7-1.3': ['One atom is about 10⁻²⁴ g, so comparing is easier.', 'එක් පරමාණුවක ස්කන්ධය 10⁻²⁴ g පමණ වන නිසා සැසඳීම පහසුයි.', 'ஓர் அணு ஏறத்தாழ 10⁻²⁴ g; ஆகவே ஒப்பிடுவது எளிது.'],
's10-8-3.2': ['Geo means earth: geotropism is growth in response to gravity.', 'ගුරුත්වයට දක්වන වර්ධන ප්‍රතිචාරය ගුරුත්වාවර්තනයයි.', 'புவியீர்ப்புக்கான வளர்ச்சித் துலங்கல் புவித்திருப்பம்.'],
's10-8-4.1': ['One Amoeba splits into two: only one parent, no gametes.', 'එක් ඇමීබාවක් දෙකට බෙදේ: එක් ජනකයෙක් පමණි, ජන්මාණු නැත.', 'ஓர் அமீபா இரண்டாகும்: ஒரு பெற்றோர், புணரி இல்லை.'],
's10-8-4.4': ['Genes of two parents mix, so each young one is different.', 'දෙමාපියන් දෙදෙනාගේ ජාන මිශ්‍ර වන නිසා එකිනෙකා වෙනස් වේ.', 'இரு பெற்றோரின் பரம்பரையலகுகள் கலப்பதால் ஒவ்வொன்றும் வேறுபடும்.'],
's10-9-3.1': ['At 0° they add fully. At 180° they pull against each other.', '0° දී සම්පූර්ණයෙන් එකතු වේ. 180° දී එකිනෙකට විරුද්ධ වේ.', '0° இல் முழுதாகக் கூடும். 180° இல் ஒன்றையொன்று எதிர்க்கும்.'],
's10-10-1.1': ['The metal gives electrons and the non-metal takes them.', 'ලෝහය ඉලෙක්ට්‍රෝන දෙයි, අලෝහය ගනී.', 'உலோகம் இலத்திரன் தரும், அல்லுலோகம் பெறும்.'],
's10-10-3.0': ['H and Cl are different atoms, and Cl pulls the electrons more.', 'H සහ Cl වෙනස් පරමාණු; Cl ඉලෙක්ට්‍රෝන වැඩියෙන් ඇද ගනී.', 'H, Cl வெவ்வேறு அணுக்கள்; Cl இலத்திரனை அதிகம் இழுக்கும்.'],
's10-10-4.3': ['Ionic compounds usually dissolve in water. Sodium chloride is ionic.', 'අයනික සංයෝග සාමාන්‍යයෙන් ජලයේ දිය වේ. සෝඩියම් ක්ලෝරයිඩ් අයනිකයි.', 'அயன் சேர்வைகள் பொதுவாக நீரில் கரையும். சோடியம் குளோரைட்டு அயன் சேர்வை.'],
's10-10-4.4': ['Every carbon is held by four strong covalent bonds in all directions.', 'සෑම කාබනයක්ම ප්‍රබල සහසංයුජ බන්ධන හතරකින් බැඳී ඇත.', 'ஒவ்வொரு காபனும் நான்கு வலுவான பங்கீட்டுப் பிணைப்புகளால் பிணைந்துள்ளது.'],
's10-11-1.4': ['Moment = force × distance. A longer distance needs less force.', 'ඝූර්ණය = බලය × දුර. දුර වැඩි නම් අවශ්‍ය බලය අඩුයි.', 'திருப்பம் = விசை × தூரம். தூரம் கூடினால் விசை குறைவு.'],
's10-11-2.0': ['The two hands push with equal forces in opposite directions.', 'අත් දෙකෙන් සමාන බල ප්‍රතිවිරුද්ධ දිශාවලට යෙදේ.', 'இரு கைகளும் சம விசைகளை எதிர்த்திசைகளில் தரும்.'],
's10-12-1.2': ['In equilibrium the resultant is zero, so velocity does not change.', 'සමතුලිතතාවේදී සම්ප්‍රයුක්තය ශුන්‍යයි; ප්‍රවේගය වෙනස් නොවේ.', 'சமநிலையில் விளையுள் பூச்சியம்; வேகம் மாறாது.'],
's10-12-2.4': ['A uniform beam has the same weight on each side of its middle.', 'ඒකාකාර දණ්ඩක මැදින් දෙපස බර සමානයි.', 'சீரான கோலில் நடுவின் இருபுறமும் நிறை சமம்.'],
's10-13-5.1': ['The first word of a scientific name is the genus; the second is the species.', 'විද්‍යාත්මක නාමයේ පළමු වචනය ගණය, දෙවැන්න විශේෂයයි.', 'விஞ்ஞானப் பெயரின் முதற்சொல் சாதி, இரண்டாவது இனம்.'],
's10-14-1.3': ['Stock: the rooted plant. Scion: the piece joined on top.', 'ග්‍රාහකය: මුල් සහිත ශාකය. අනුජය: බද්ධ කරන කොටස.', 'ஒட்டுக்கட்டை: வேருள்ள தாவரம். ஒட்டுக்கிளை: மேலே இணைப்பது.'],
's10-14-2.3': ['Colour, scent and nectar attract insects.', 'වර්ණය, සුවඳ, මල් පැණි කෘමීන් ආකර්ෂණය කරයි.', 'நிறம், மணம், தேன் பூச்சிகளைக் கவரும்.'],
's10-15-1.2': ['P = F ÷ A: a larger area gives less pressure, so it does not sink in.', 'P = F ÷ A: වර්ගඵලය වැඩි නම් පීඩනය අඩුයි, එරෙන්නේ නැත.', 'P = F ÷ A: பரப்பு கூடினால் அழுக்கம் குறையும், புதையாது.'],
's10-15-2.1': ['P = hρg: the deeper the water, the greater the pressure.', 'P = hρg: ගැඹුර වැඩි වන විට පීඩනය වැඩි වේ.', 'P = hρg: ஆழம் கூட அழுக்கம் கூடும்.'],
's10-15-3.3': ['Liquids hardly compress, but air does, and the push is lost.', 'ද්‍රව සම්පීඩනය නොවේ. වාතය සම්පීඩනය වන නිසා බලය අඩු වේ.', 'திரவம் அமுங்காது; வளி அமுங்குவதால் விசை வீணாகும்.'],
's10-15-4.2': ['Sucking lowers the pressure in the straw. The air outside pushes the drink up.', 'උරන විට බටය තුළ පීඩනය අඩු වේ. පිටත වායුගෝල පීඩනය බීම ඉහළට තල්ලු කරයි.', 'உறிஞ்சும்போது குழாயுள் அழுக்கம் குறையும். வெளி வளியழுக்கம் பானத்தை மேலே தள்ளும்.'],
's10-15-5.2': ['A floating body: upthrust = its weight.', 'පාවෙන වස්තුවක: උඩුකුරු තෙරපුම = බර.', 'மிதக்கும் பொருளில்: மேலுதைப்பு = நிறை.'],
's10-16-3.2': ['Two substances join to make one.', 'ද්‍රව්‍ය දෙකක් එක් වී එකක් සෑදේ.', 'இரு பொருள்கள் சேர்ந்து ஒன்றாகின்றன.'],
's10-16-4.3': ['Potassium is at the top of the activity series.', 'පොටෑසියම් සක්‍රියතා ශ්‍රේණියේ ඉහළින්ම ඇත.', 'பொற்றாசியம் தாக்கத்தொடரின் உச்சியில் உள்ளது.'],
's10-16-6.4': ['It speeds up the reaction and is not used up.', 'එය ප්‍රතික්‍රියාව වේගවත් කරයි; වැය නොවේ.', 'அது தாக்கத்தை வேகமாக்கும்; செலவாகாது.'],
's10-17-1.3': ['No more gas forms, so one reactant is used up.', 'තවත් වායුව නොසෑදේ; ප්‍රතික්‍රියකයක් අවසන් වී ඇත.', 'மேலும் வாயு உருவாகாது; ஒரு தாக்கி முடிந்துவிட்டது.'],
's10-17-1.4': ['Rate = volume of gas ÷ time, so cm³ ÷ s.', 'ශීඝ්‍රතාව = වායු පරිමාව ÷ කාලය, එනම් cm³ ÷ s.', 'வீதம் = வாயுவின் கனவளவு ÷ நேரம், அதாவது cm³ ÷ s.'],
's10-17-2.2': ['Lower temperature: particles collide less often and more gently.', 'උෂ්ණත්වය අඩු විට අංශු අඩුවෙන් හා මෘදුව ගැටේ.', 'வெப்பநிலை குறைந்தால் துணிக்கைகள் குறைவாக, மெதுவாக மோதும்.'],
's10-17-2.3': ['More acid particles in the same space collide more often.', 'එකම පරිමාවේ අම්ල අංශු වැඩි නිසා ගැටුම් වැඩියි.', 'ஒரே இடத்தில் அமிலத் துணிக்கைகள் கூட மோதல் கூடும்.'],
's10-19-5.3': ['LDR: more light, less resistance.', 'LDR: ආලෝකය වැඩි නම් ප්‍රතිරෝධය අඩුයි.', 'LDR: ஒளி கூடினால் தடை குறையும்.'],
's10-19-1.3': ['Charge flows through the thick metal strip to the ground, not through the house.', 'ආරෝපණය නිවස හරහා නොව ලෝහ පටිය දිගේ පොළොවට ගලයි.', 'ஏற்றம் வீட்டினூடன்றி உலோகப் பட்டையூடாக நிலத்திற்குச் செல்லும்.'],
's10-20-1.3': ['A scar is not in the genes, so it is not inherited.', 'කැළලක් ජානවල නැත; එය උරුම නොවේ.', 'தழும்பு பரம்பரையலகில் இல்லை; கடத்தப்படாது.'],
's10-20-3.3': ['Dominant shows with one copy. Recessive needs two.', 'ප්‍රමුඛ: එක් පිටපතකින් පෙනේ. නිලීන: දෙකක් අවශ්‍යයි.', 'ஆட்சி: ஒரு பிரதி போதும். பின்னிடைவு: இரண்டு தேவை.'],
's10-20-4.0': ['The ovum always has X. The sperm has X or Y.', 'ඩිම්බයේ සැමවිටම X ඇත. ශුක්‍රාණුවේ X හෝ Y ඇත.', 'சூலில் எப்போதும் X. விந்தில் X அல்லது Y.'],
's11-1-1.4': ['Apical meristem: length. Cambium: thickness.', 'අග්‍රස්ථ විභාජක පටකය: දිග. කැම්බියම: මහත.', 'உச்சிப் பிரியிழையம்: நீளம். மாறிழையம்: தடிப்பு.'],
's11-2-2.1': ['Any starch found later must be new, so the test is fair.', 'පසුව හමුවන පිෂ්ටය අලුතින් සෑදුණු එකකි; එබැවින් පරීක්ෂාව නිවැරදියි.', 'பின்னர் காணும் மாப்பொருள் புதிதானதே; எனவே சோதனை சரியானது.'],
's11-2-3.0': ['Photosynthesis takes CO₂ out of the air.', 'ප්‍රභාසංස්ලේෂණයේදී වාතයෙන් CO₂ ලබා ගනී.', 'ஒளித்தொகுப்பு வளியிலிருந்து CO₂ ஐ எடுக்கும்.'],
's11-3-1.1': ['Opening the bottle lowers the pressure, and gases dissolve less at low pressure.', 'විවෘත කළ විට පීඩනය අඩු වේ. අඩු පීඩනයේදී වායු අඩුවෙන් දිය වේ.', 'திறந்தால் அழுக்கம் குறையும்; குறைந்த அழுக்கத்தில் வாயு குறைவாகக் கரையும்.'],
's11-3-1.4': ['No more solute can dissolve at that temperature: the solution is full.', 'එම උෂ්ණත්වයේදී තවත් ද්‍රාව්‍ය දිය නොවේ: ද්‍රාවණය පිරී ඇත.', 'அவ்வெப்பநிலையில் மேலும் கரையாது: கரைசல் நிரம்பியுள்ளது.'],
's11-3-3.3': ['Iron is magnetic; sulphur is not.', 'යකඩ චුම්බකයට ඇදේ; සල්ෆර් නොඇදේ.', 'இரும்பு காந்தத்தால் கவரப்படும்; கந்தகம் கவரப்படாது.'],
's11-4-2.3': ['X-rays pass through flesh but are stopped by bone.', 'X කිරණ මස් හරහා යයි, අස්ථිවලින් නවතී.', 'X கதிர் தசையூடு செல்லும், என்பால் தடுக்கப்படும்.'],
's11-5-3.2': ['Light bends away from the normal as it leaves the water, so the bottom looks nearer.', 'ජලයෙන් පිටවන ආලෝකය අභිලම්බයෙන් ඉවතට නැමේ; පතුල ළං වී පෙනේ.', 'நீரிலிருந்து வெளியேறும் ஒளி செவ்வனை விட்டு விலகும்; அடி அருகே தெரியும்.'],
's11-7-1.4': ['pH below 7 is acidic. The smaller the pH, the stronger the acid.', 'pH 7ට අඩු නම් ආම්ලිකයි. අගය කුඩා වන තරමට ප්‍රබලයි.', 'pH 7 க்குக் குறைந்தால் அமிலம். குறையக் குறைய வலிமை கூடும்.'],
's11-7-2.4': ['Soap has a pH a little above 7.', 'සබන්වල pH අගය 7ට මඳක් වැඩියි.', 'சவர்க்காரத்தின் pH 7 ஐ விடச் சற்று அதிகம்.'],
's11-8-1.3': ['Heat is taken in, so the products end with more energy.', 'තාපය උරා ගන්නා නිසා ඵලවල ශක්තිය වැඩියි.', 'வெப்பம் உறிஞ்சப்படுவதால் விளைவுகளின் சக்தி கூடும்.'],
's11-9-1.3': ['Mercury freezes at −39 °C. Alcohol stays liquid far below that.', 'රසදිය −39 °C දී මිදේ. මධ්‍යසාර ඊට පහළදීත් ද්‍රවයයි.', 'இரசம் −39 °C இல் உறையும். அற்ககோல் அதற்குக் கீழும் திரவமே.'],
's11-9-2.2': ['Water can take in a lot of heat with only a small temperature rise.', 'ජලයට උෂ්ණත්වය මඳක් පමණක් ඉහළ යමින් විශාල තාපයක් උරා ගත හැක.', 'நீர் சிறிதளவே சூடாகி அதிக வெப்பத்தை உறிஞ்சும்.'],
's11-9-3.4': ['More energy, more open surface and moving air all help particles escape.', 'වැඩි ශක්තිය, වැඩි පෘෂ්ඨය, සුළඟ අංශු පිටවීමට උදවු වේ.', 'அதிக சக்தி, பரப்பு, காற்று துணிக்கைகள் வெளியேற உதவும்.'],
's11-9-4.4': ['For the same rise: gases expand most, then liquids, then solids.', 'එකම උෂ්ණත්ව වැඩිවීමට: වායු වැඩියෙන්ම, පසුව ද්‍රව, පසුව ඝන.', 'ஒரே உயர்வுக்கு: வாயு அதிகம், பின் திரவம், பின் திண்மம்.'],
's11-10-3.2': ['The earth wire is an easy path, so a large current flows and the fuse blows.', 'භූගත වයරය පහසු මඟකි; විශාල ධාරාවක් ගලා විලායකය දැවේ.', 'புவிக்கம்பி எளிய பாதை; பெரிய ஓட்டம் பாய்ந்து உருகி உருகும்.'],
's11-11-1.4': ['Heat frees more electrons and holes to carry current.', 'තාපයෙන් ධාරාව ගෙනයන ඉලෙක්ට්‍රෝන හා කුහර වැඩි වේ.', 'வெப்பம் மேலும் இலத்திரன்களையும் துளைகளையும் விடுவிக்கும்.'],
's11-12-3.0': ['Rust needs both water and air. Boiling removes the air and oil keeps it out.', 'මලකෑමට ජලය හා වාතය අවශ්‍යයි. නැටවීමෙන් වාතය ඉවත් වේ, තෙල් එය වළක්වයි.', 'துருப்பிடிக்க நீரும் வளியும் தேவை. கொதித்தால் வளி நீங்கும், எண்ணெய் தடுக்கும்.'],
's11-13-3.1': ['The field through the coil is not changing, so no e.m.f.', 'දඟරය හරහා ක්ෂේත්‍රය වෙනස් නොවේ; වි.ගා.බ. නැත.', 'சுருளூடான புலம் மாறவில்லை; மி.இ.வி. இல்லை.'],
's11-13-3.3': ['More turns on the secondary give a higher voltage.', 'ද්විතීයිකයේ වට වැඩි නම් වෝල්ටීයතාව වැඩියි.', 'துணைச் சுருளில் சுற்று கூடினால் அழுத்தம் கூடும்.'],
's11-15-3.0': ['These gases dissolve in rain water and make acids.', 'මෙම වායු වැසි ජලයේ දිය වී අම්ල සාදයි.', 'இவ்வாயுக்கள் மழைநீரில் கரைந்து அமிலமாகும்.'],
's11-15-4.0': ['Sunlight does not run out; coal, oil and gas do.', 'සූර්යාලෝකය අවසන් නොවේ; ගල් අඟුරු, තෙල්, ගෑස් අවසන් වේ.', 'சூரியஒளி தீராது; நிலக்கரி, எண்ணெய், வாயு தீரும்.'],
}
strip = lambda x: re.sub('<[^>]+>', '', x)
SUB = str.maketrans('₀₁₂₃₄₅₆₇₈₉', '0123456789')
STOP = set('the and for are which what this that with from one its has have into than not does when they it is of to in a an be by at on as or'.split())
tok = lambda x: {re.sub(r'(ies|es|s|ing|ed|ion)$', '', w) for w in re.findall(r'[a-z0-9+\-–]+', strip(x).translate(SUB).lower()) if w not in STOP}
D = {l: json.load(open(f'{H}/../www/data/{l}.json')) for l in ('en', 'si', 'ta')}
used, show = set(), []
for ui, u in enumerate(D['en']):
    if u['sj'] != 's': continue
    for si, s in enumerate(u['s']):
        pts = P['en'][s['id']]
        for qi, q in enumerate(s['q']):
            k = f"{s['id']}.{qi}"; A, Q = tok(q['o'][q['a']]), tok(q['q'])
            j = max(range(len(pts)), key=lambda j: (2 * len(A & tok(pts[j])) / max(1, len(A)) + 2 * len(Q & tok(pts[j])) / max(1, len(Q)), -j))
            for n, l in enumerate(('en', 'si', 'ta')):
                x = D[l][ui]['s'][si]['q'][qi]; x['p'] = P[l][s['id']][j]
                if k in N: x['w'] = [N[k]]
                if k in T: x['w'] = [T[k][n]]
            used.add(k)
            if not q['w'] and re.search(r'\d', q['o'][q['a']]) and re.search(r'\d', q['q']): show.append((k, q['q'], q['o'][q['a']]))
print('unknown ids', [k for k in [*N, *T] if k not in used]); print('number questions with no working:', *show, sep='\n')
for l in D: open(f'{H}/../www/data/{l}.json', 'w').write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in D[l]) + '\n]\n')
