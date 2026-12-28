/* stefit v2 – glutes, fat loss, toned & fit.
   Morning: fixed, timed (no "how much time" choice). Gym: no stopwatch, set log + optional rest timer.
   Data lives under "stefit2"; v1 history ("stefit.app.v1") is copied once, never modified. */
(() => {
'use strict';
const VERSION = '2.4.3';
const KEY = 'stefit2', V1KEY = 'stefit.app.v1';
// The app runs at /stefit/ (main address) and still at /stefit/v2/; shared files live at the repo root.
const ROOT = /\/v2\/(index\.html)?$/.test(location.pathname) ? '../' : './';
const asset = u => /^\.\//.test(u) ? ROOT + u.slice(2) : u;

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const dk = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fromKey = k => new Date(k + 'T12:00:00');
const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return dk(d); };
const today = () => dk(new Date());
const wd = k => (fromKey(k).getDay() + 6) % 7;
const mondayOf = k => addDays(k, -wd(k));
const diffDays = (a, b) => Math.round((fromKey(a) - fromKey(b)) / 864e5);
const clock = s => { s = Math.max(0, Math.ceil(s)); return pad(Math.floor(s/60)) + ':' + pad(s % 60); };
const mins = s => Math.max(1, Math.round(s / 60));
const DAY_SHORT = ['Pr','An','Tr','Kt','Pn','Št','Sk'];
const DAY_ACC = ['pirmadienį','antradienį','trečiadienį','ketvirtadienį','penktadienį','šeštadienį','sekmadienį'];
const DAY_NAME = ['Pirmadienis','Antradienis','Trečiadienis','Ketvirtadienis','Penktadienis','Šeštadienis','Sekmadienis'];
const fmtDate = (k, o = {month:'long', day:'numeric'}) => fromKey(k).toLocaleDateString('lt-LT', o);
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const fmtKg = n => (Math.round(n * 10) / 10).toString().replace('.', ',');
const ICON = {
  walk: '<svg viewBox="0 0 24 24"><circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M8 12l2-4 4 1 2 4M12 9l-1 5"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.7-7 10-7 10z"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/></svg>'
};

/* ---------- state ---------- */
const defaults = () => ({ v: 1, start: today(), settings: { sound: true, voice: true, gymDays: [0, 3], walkDays: [1, 2, 4] },
  days: {}, measures: [], active: null, importedV1: false, foodOffsets: {} });
function load() {
  try {
    const x = JSON.parse(localStorage.getItem(KEY));
    if (x && x.v) return { ...defaults(), ...x, settings: { ...defaults().settings, ...(x.settings || {}) } };
  } catch {}
  return defaults();
}
let S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('Nepavyko išsaugoti – patikrink naršyklės saugyklą.'); } }
const day = k => (S.days[k] ||= {});
const peek = k => S.days[k] || {};

/* ---------- exercise library ---------- */
// cue: LT instructions; en: short English voice cue; inc: kg step for progression.
const INFO = {
  'Glute Bridge': { cue: 'Pėdos klubų plotyje, kulnais spausk grindis. Pakelk dubenį, viršuje 1 s stipriai suspausk sėdmenis. Šonkauliai žemyn, juosmens neriesk.', en: 'Drive through your heels. Squeeze your glutes at the top.' },
  'Dumbbell Reverse Lunges': { cue: 'Hanteliai prie šonų. Ženk atgal ir leiskis, kol galinis kelis beveik palies grindis. Atsistok spausdama per priekinės kojos kulną. Kojas keisk pakaitomis.', en: 'Step back and lower. Push through your front heel.', inc: 1 },
  'Goblet Squat': { cue: 'Hantelį laikyk prie krūtinės. Tūpk dubenį leisdama atgal ir žemyn, keliai seka pėdas. Kildama suspausk sėdmenis.', en: 'Sit back and down. Squeeze your glutes as you stand.', inc: 2 },
  'Dumbbell Romanian Deadlift': { cue: 'Minkšti keliai, dubenį stumk atgal, hanteliai slenka arti kojų. Nusileisk, kol jauti tempimą užpakalinėje šlaunų dalyje, ir atsitiesk suspausdama sėdmenis. Nugara tiesi.', en: 'Push your hips back. Squeeze your glutes to stand.', inc: 1 },
  'Supported Split Squat': { cue: 'Viena ranka laikykis atramos. Priekinę pėdą statyk toliau ir šiek tiek palink pirmyn – taip daugiau dirba sėdmuo. Leiskis vertikaliai, kelis seka pėdą.', en: 'Lean slightly forward. Lower and drive up through your front heel.', inc: 1 },
  'Side Plank': { cue: 'Petys virš alkūnės, dubuo aukštai, kūnas tiesus. Lengviau – sulenkti keliai.', en: 'Elbow under shoulder. Lift your hips and hold.' },
  'Dead Bug': { cue: 'Juosmuo prispaustas prie grindų. Tiesk priešingą ranką ir koją, grįžk ir keisk puses.', en: 'Reach opposite arm and leg. Keep your lower back down.' },
  'Bird Dog': { cue: 'Keturpėsčia. Tiesk priešingą ranką ir koją, dubuo nejuda. Grįžk ir keisk puses.', en: 'Reach opposite arm and leg. Keep your hips level.' },
  'Reverse Crunch': { cue: 'Gulėdama sulenk kelius ir pilvo raumenimis atkelk dubenį nuo grindų. Lėtai nuleisk, be inercijos.', en: 'Curl your hips up with your abs. Lower slowly.' },
  'Knee Push-ups': { cue: 'Keliai ant kilimėlio, kūnas tiesus nuo kelių iki galvos. Leisk krūtinę žemyn ir atsistumk.', en: 'Keep your body straight. Lower your chest and push up.' },
  'Pilates Swimming': { cue: 'Gulėdama ant pilvo pakelk rankas ir kojas, greitai „plaukiok“ priešinga ranka ir koja. Kaklas ilgas.', en: 'Lift arms and legs. Flutter opposite arm and leg.' },
  'Cat-Cow': { cue: 'Keturpėsčia lėtai apvalink ir išriesk nugarą kartu su kvėpavimu.', en: 'Slowly round and arch your back.' },
  'World’s Greatest Stretch': { cue: 'Įtūpstis, ranka ant grindų prie priekinės pėdos. Kitą ranką kelk į lubas ir pasuk krūtinę.', en: 'Lunge, then rotate your chest up to the ceiling.' },
  'Hamstring Sweeps': { cue: 'Kulnas pirmyn, pirštai aukštyn. Lenkis per klubus, brauk rankomis link pėdos ir atsitiesk. Keisk kojas.', en: 'Heel forward. Hinge and sweep toward your foot.' },
  'Quadruped Hip CARs': { cue: 'Keturpėsčia lėtai suk klubą dideliu ratu, liemuo nejuda.', en: 'Circle your hip slowly. Keep your body still.' },
  'Thread the Needle': { cue: 'Keturpėsčia prakišk ranką po kita ir pasuk krūtinę, tada atverk į viršų.', en: 'Thread your arm under, then open up.' },
  'Pigeon Stretch': { cue: 'Priekinė koja sulenkta prieš save, galinė ištiesta. Nespausk kelio – jei nepatogu, gulint daryk „keturių“ tempimą.', en: 'Sink into your hip. Breathe slowly.' },
  'Half-Kneeling Hip Flexor Stretch': { cue: 'Pusiau klūpint pakišk dubenį, suspausk galinės kojos sėdmenį ir švelniai pasislink pirmyn.', en: 'Tuck your pelvis and shift forward.' },
  'Supine Figure Four Stretch': { cue: 'Gulėdama čiurną dėk ant priešingo kelio ir trauk atraminę šlaunį link krūtinės.', en: 'Ankle on knee. Pull your thigh toward you.' },
  'Butterfly Stretch': { cue: 'Pėdų padai kartu, nugara tiesi. Švelniai palink per klubus.', en: 'Feet together. Gently lean forward.' },
  'Child’s Pose with Side Reach': { cue: 'Dubuo ant kulnų, abi rankas tiesk į vieną pusę, jausk tempimą šone.', en: 'Sit back. Reach both hands to one side.' },
  'Sphinx Pose': { cue: 'Alkūnės po pečiais, švelniai atverk krūtinę, sėdmenys atpalaiduoti.', en: 'Elbows under shoulders. Open your chest.' },
  'Downward Dog': { cue: 'Klubai aukštyn ir atgal, keliai gali būti sulenkti, nugara ilga.', en: 'Hips up and back. Long spine.' },
  'Open Book Rotations': { cue: 'Gulėdama ant šono keliai kartu, viršutinę ranką atverk į kitą pusę.', en: 'Knees together. Open your chest.' },
  'Diaphragmatic Breathing': { cue: 'Ramiai kvėpuok į šonkaulius ir pilvą. Iškvėpimas ilgesnis nei įkvėpimas.', en: 'Breathe slowly into your belly.' },
  'Supine Windshield Wipers': { cue: 'Gulėdama, pėdos ant grindų, lėtai leisk kelius į vieną ir kitą pusę.', en: 'Let your knees fall side to side.' },
  'Happy Baby Pose': { cue: 'Gulėdama suimk pėdas ar blauzdas, keliai link pažastų, atsipalaiduok.', en: 'Hold your feet and relax.' },
  'Puppy Pose': { cue: 'Klubai virš kelių, rankas tiesk pirmyn, krūtinę leisk link grindų.', en: 'Hips over knees. Melt your chest down.' },
  'Legs Up the Wall': { cue: 'Atsigulk, kojas atremk į sieną. Ramus kvėpavimas.', en: 'Legs up the wall. Relax.' },
  'Dumbbell Bent-over Row': { cue: 'Minkšti keliai, dubuo atgal, nugara tiesi. Trauk abu hantelius link šonkaulių, mentes suvesk, lėtai nuleisk.', en: 'Hinge forward. Pull the weights to your ribs.' },
  'Bear Plank Shoulder Taps': { cue: 'Keturpėsčia, keliai vos virš grindų. Pakaitomis paliesk priešingą petį, dubuo nejuda.', en: 'Knees just off the floor. Tap opposite shoulders.' },
  'Prone W Raises': { cue: 'Atsigulk ant pilvo, kaktą atremk į rankšluostį. Rankas sulenk W forma, nykščius nukreipk aukštyn. Suglausk mentes, pakelk alkūnes ir plaštakas, palaikyk 2 s ir lėtai nuleisk. Krūtinės nekelk.', en: 'Face down, arms in a W. Squeeze shoulder blades, lift arms, hold two seconds and lower.' },
  'Adductor Rockbacks': { cue: 'Keturpėsčia, vieną koją ištiesk į šoną. Dubenį lėtai stumk atgal link kulnų ir grįžk.', en: 'One leg out to the side. Rock your hips back.' },
  'Wall Slides': { cue: 'Nugara ir dilbiai prie sienos. Slink rankomis aukštyn ir žemyn, šonkauliai ramūs.', en: 'Slide your arms up and down the wall.' },
  'Doorway Chest Stretch': { cue: 'Dilbis prie durų staktos, alkūnė peties aukštyje. Švelniai perkelk krūtinę pirmyn.', en: 'Forearm on the door frame. Lean gently forward.' },
  'Standing Dumbbell Shoulder Press': { cue: 'Stovėdama, hanteliai pečių aukštyje. Spausk aukštyn, šonkauliai žemyn, juosmens neriesk. Lėtai nuleisk.', en: 'Press the weights overhead. Ribs down.' },
  'Dumbbell Woodchop': { cue: 'Hantelį laikyk abiem rankomis prie vieno klubo. Kelk įstrižai virš priešingo peties, pasukdama per krūtinę ir pėdas, ne per juosmenį. Po signalo kita pusė.', en: 'Lift diagonally across your body. Control it down.' },
  'Supported Hip Airplane': { cue: 'Laikykis atramos, stovėk ant vienos kojos, liemuo palinkęs pirmyn. Lėtai atverk ir užverk dubenį. Po signalo kita koja.', en: 'Hold on. Slowly open and close your hips.' },
  'Single Leg Balance & Reach': { cue: 'Stovėk ant vienos kojos ir lėtai siek ranka pirmyn bei į šonus, kelis minkštas. Po signalo kita koja.', en: 'Balance on one leg and reach.' },
  'Shoulder CARs': { cue: 'Ištiesta ranka lėtai suk didžiausią ratą, liemuo nejuda. Po signalo kita ranka.', en: 'Big, slow arm circles. Keep your body still.' },
  'Prone Thoracic Extension': { cue: 'Gulėdama ant pilvo, rankos prie smilkinių. Švelniai pakelk krūtinę, kaklas ilgas, juosmens neperlenk.', en: 'Lift your chest gently. Long neck.' },
  'Active Hamstring Stretch': { cue: 'Gulėdama laikyk šlaunį statmenai grindims ir lėtai tiesk kelį, kol jauti tempimą. Po signalo kita koja.', en: 'Hold your thigh. Slowly straighten your knee.' },
  'Standing Elevated Hamstring Stretch': { cue: 'Kulnas ant žemos atramos, koja tiesi. Nugara tiesi, lenkis per klubus. Po signalo kita koja.', en: 'Heel up, back straight. Hinge forward.' },
  'Seated Single Leg Hamstring Stretch': { cue: 'Sėdėk aukštai, viena koja ištiesta, kita sulenkta. Lenkis per klubą link ištiestos kojos. Po signalo kita.', en: 'Sit tall. Lean toward your straight leg.' },
  'Half Split Stretch': { cue: 'Klūpint ištiesk priekinę koją, pirštai aukštyn. Dubenį stumk atgal, nugara tiesi. Po signalo kita koja.', en: 'Front leg straight. Push your hips back.' },
  'Supine Hamstring Stretch': { cue: 'Gulėdama kelk tiesią koją aukštyn, laikyk už šlaunies ar su diržu. Kita koja ant grindų. Po signalo kita koja.', en: 'Lift your straight leg. Relax into it.' },
  'Standing Quad Stretch': { cue: 'Laikykis atramos, suimk čiurną ir trauk kulną link sėdmenų. Keliai šalia, dubenį šiek tiek pakišk. Po signalo kita koja.', en: 'Heel to glute. Knees together.' },
  'Downward Dog to Upward Dog Flow': { cue: 'Iš šuns galva žemyn lėtai pereik į šunį galva aukštyn ir atgal. Prireikus – keliai ant grindų, žema kobra.', en: 'Flow slowly between the two poses.' },
  // gym
  'Stationary Bike / Elliptical': { cue: '5 min lengvu tempu – turi galėti kalbėti.' },
  'Bodyweight Squats': { cue: 'Stovėdama, pėdos pečių plotyje. Tūpk dubenį leisdama atgal ir žemyn, keliai seka pėdas. 15 kartų ramiu tempu.' },
  'Standing Leg Swings': { cue: 'Laikykis atramos. Laisvai mojuok tiesia koja pirmyn ir atgal, paskui į šonus. Liemuo ramus, judesys didėja pamažu.' },
  'Pallof Press': { cue: 'Stovi šonu į trosą krūtinės aukštyje, rankena prie krūtinės. Ištiesk rankas pirmyn ir 2 s neleisk trosui pasukti liemens, grąžink. Pilvas įtemptas, klubai tiesiai. Paskui kita pusė.', inc: 2.5 },
  'Cable Crunch': { cue: 'Klūpėk prieš aukštą trosą, virvę laikyk prie galvos. Lenkis pilvu žemyn – šonkauliai link dubens, klubai nejuda. Lėtai grįžk.', inc: 2.5 },
  'Step-ups': { cue: 'Stabili neaukšta pakyla. Užlipk per visą priekinę pėdą, nesistumk galine koja, lėtai nulipk. Pradėk be svorio, vėliau – lengvi hanteliai.', inc: 1 },
  'Wall Bar Knee Raises': { cue: 'Kabėk prie švediškos sienelės nugara į ją. Kelk sulenktus kelius iki klubų aukščio, pabaigoje šiek tiek užriesk dubenį. Lėtai nuleisk, nesiūbuok. Kai lengva – kelk tiesias kojas.' },
  'Leg Press': { cue: 'Pėdos pečių plotyje, šiek tiek aukščiau platformos vidurio. Dubuo lieka ant atlošo, keliai seka pėdas, viršuje kelių neužrakink.', inc: 5 },
  'Hack Squat': { cue: 'Nugara prie atlošo, pėdos aukščiau ant platformos. Leiskis kontroliuojamai.', inc: 5 },
  'Hip Abduction Machine': { cue: 'Sėsk tiesiai, nugara prie atlošo. Išskėsk kelius, akimirką sustok, lėtai grąžink. Vidutinis svoris, daug pakartojimų.', inc: 5 },
  'Cable Hip Abduction': { cue: 'Manžetė ant čiurnos, stovi šonu į trosą. Vesk koją į šoną, liemuo nejuda.', inc: 2.5 },
  'Seated Leg Curl': { cue: 'Lenk kelius lėtai, dubens nekelk. Grąžink per 2–3 s.', inc: 5 },
  'Lying Leg Curl': { cue: 'Gulk ant pilvo, lenk kelius nepakeldama dubens, lėtai grąžink.', inc: 5 },
  'Lat Pulldown': { cue: 'Šlaunys užfiksuotos. Trauk rankeną link viršutinės krūtinės, alkūnės žemyn, neįsiūbuok.', inc: 5 },
  'Assisted Pull-ups': { cue: 'Atrama padeda – kuo didesnis svoris, tuo lengviau. Trauk alkūnes žemyn.', inc: -5 },
  'Single-Arm Cable Pulldown': { cue: 'Trauk alkūnę link šonkaulių, liemuo stabilus. Abi pusės.', inc: 2.5 },
  'Machine Chest Press': { cue: 'Rankenos krūtinės aukštyje, nugara prie atlošo. Stumk kontroliuojamai.', inc: 5 },
  'Dumbbell Bench Press': { cue: 'Mentės ant suolo, hantelius leisk šalia krūtinės.', inc: 1 },
  'Push-ups': { cue: 'Delnai šiek tiek plačiau už pečius, kūnas tiesus. Krūtinė žemyn ir atsistumk. Per sunku – nuo kelių.', en: 'Body straight. Lower and push up.' },
  'Cable Pull-through': { cue: 'Nugara į žemą trosą, rankena tarp kojų. Dubenį stumk atgal ir atsitiesk suspausdama sėdmenis.', inc: 5 },
  'Supported Single-Leg RDL': { cue: 'Laikykis atramos, lenkis per klubą, laisvą koją tiesk atgal. Dubuo tiesus.', inc: 1 },
  'Dumbbell Step-ups': { cue: 'Neaukšta pakyla. Užlipk per visą priekinę pėdą, nesistumk galine koja, lėtai nulipk.', inc: 1 },
  'Seated Cable Row': { cue: 'Trauk alkūnes atgal, mentės kartu, neįsiūbuok.', inc: 5 },
  'Chest-Supported Dumbbell Row': { cue: 'Krūtine ant įstrižo suolo, trauk hantelius link šonkaulių.', inc: 1 },
  'Single-Arm Dumbbell Row': { cue: 'Atsiremk ranka į suolą ar kėdę, nugara tiesi. Trauk hantelį link klubo, nesuk liemens. Po signalo kita ranka.', en: 'Pull the weight to your hip.', inc: 1 },
  'Machine Shoulder Press': { cue: 'Spausk aukštyn nesiriečiant per juosmenį.', inc: 2.5 },
  'Seated Dumbbell Shoulder Press': { cue: 'Sėdėk su atlošu, hantelius spausk virš galvos.', inc: 1 },
  'Captain’s Chair Knee Raises': { cue: 'Dilbiai ant atramų, nugara prie atlošo. Kelk sulenktus kelius, pabaigoje užriesk dubenį. Nesiūbuok.' },
  'Lying Knee Raises': { cue: 'Gulėdama kelk sulenktus kelius, juosmuo prie grindų.' },
  'Kardio po salės': { cue: 'Bėgtakis įkalne (ėjimas, 8–12 %), elipsinis ar dviratis. Vidutinis tempas: kvėpuoji dažniau, bet gali kalbėti.' }
};
const info = n => INFO[n] || {};

/* ---------- gym programmes ---------- */
// kind: warm (✓ only) | lift (kg × reps) | body (reps only) | cardio (minutes)
const lift = (id, name, sets, lo, hi, o = {}) => ({ id, name, sets, lo, hi, kind: 'lift', rest: 75, ...o });
// Gym = machines and equipment only, nothing on a mat (mat work is for home).
// main: muscle groups the session loads hardest; the next morning avoids them.
const GYM = {
  A: { title: 'Gym A', focus: 'Kojos · nugara · krūtinė', extra: 'pilvas', main: ['legs'], items: [
    { id: 'warm', name: 'Stationary Bike / Elliptical', kind: 'warm', note: '5 min lengvai' },
    { id: 'act', name: 'Bodyweight Squats', kind: 'warm', note: '1 × 15 be svorio – sušildyk kojas' },
    lift('press', 'Leg Press', 3, 10, 12, { rest: 90, alts: ['Hack Squat'] }),
    lift('abd', 'Hip Abduction Machine', 2, 15, 20, { rest: 60, alts: ['Cable Hip Abduction'] }),
    lift('curl', 'Seated Leg Curl', 2, 12, 15, { rest: 60, alts: ['Lying Leg Curl'] }),
    lift('pull', 'Assisted Pull-ups', 3, 8, 12, { rest: 75, alts: ['Lat Pulldown', 'Single-Arm Cable Pulldown'] }),
    lift('chest', 'Machine Chest Press', 2, 10, 12, { rest: 60, alts: ['Dumbbell Bench Press'] }),
    lift('abs', 'Pallof Press', 2, 10, 12, { rest: 45, side: true, alts: ['Cable Crunch'] }),
    { id: 'cardio', name: 'Kardio po salės', kind: 'cardio', min: 20 }
  ]},
  B: { title: 'Gym B', focus: 'Kojos · nugara · pečiai', extra: 'pilvas', main: ['legs'], items: [
    { id: 'warm', name: 'Stationary Bike / Elliptical', kind: 'warm', note: '5 min lengvai' },
    { id: 'act', name: 'Standing Leg Swings', kind: 'warm', note: '10 kiekviena koja pirmyn–atgal ir 10 į šonus' },
    lift('rdl', 'Dumbbell Romanian Deadlift', 3, 10, 12, { rest: 90, alts: ['Cable Pull-through', 'Supported Single-Leg RDL'] }),
    lift('step', 'Step-ups', 2, 8, 10, { rest: 60, side: true, alts: ['Supported Split Squat', 'Dumbbell Reverse Lunges'] }),
    lift('row', 'Seated Cable Row', 2, 10, 12, { rest: 60, alts: ['Chest-Supported Dumbbell Row', 'Single-Arm Dumbbell Row'] }),
    lift('shoulder', 'Machine Shoulder Press', 2, 10, 12, { rest: 60, alts: ['Seated Dumbbell Shoulder Press'] }),
    { id: 'abs', name: 'Captain’s Chair Knee Raises', kind: 'body', sets: 2, lo: 10, hi: 15, rest: 45, alts: ['Wall Bar Knee Raises'] },
    { id: 'cardio', name: 'Kardio po salės', kind: 'cardio', min: 20 }
  ]}
};
const BODYWEIGHT = new Set(['Glute Bridge', 'Push-ups', 'Reverse Crunch', 'Lying Knee Raises', 'Captain’s Chair Knee Raises', 'Wall Bar Knee Raises']);

/* ---------- morning sessions (fixed length, timed, built per day) ---------- */
const W = (name, sec, o = {}) => ({ name, sec, ...o });
const PREP = 10;
// Exercise pools. Each session takes a few from each pool, starting further along every
// time that kind of session is done, so the exercises keep changing.
const POOL = {
  mobility: [W('Cat-Cow', 40), W('Quadruped Hip CARs', 50, { side: true }), W('Prone W Raises', 40), W('World’s Greatest Stretch', 50, { side: true }), W('Thread the Needle', 50, { side: true }), W('Adductor Rockbacks', 50, { side: true }), W('Wall Slides', 40), W('Open Book Rotations', 50, { side: true }), W('Shoulder CARs', 40, { side: true }), W('Prone Thoracic Extension', 40)],
  hamstring: [W('Hamstring Sweeps', 40, { alt: true }), W('Active Hamstring Stretch', 50, { side: true }), W('Standing Elevated Hamstring Stretch', 50, { side: true }), W('Seated Single Leg Hamstring Stretch', 50, { side: true }), W('Half Split Stretch', 50, { side: true }), W('Supine Hamstring Stretch', 50, { side: true })],
  hip: [W('Half-Kneeling Hip Flexor Stretch', 60, { side: true }), W('Pigeon Stretch', 60, { side: true }), W('Supine Figure Four Stretch', 60, { side: true }), W('Butterfly Stretch', 45), W('Standing Quad Stretch', 50, { side: true })],
  upper: [W('Doorway Chest Stretch', 50, { side: true }), W('Child’s Pose with Side Reach', 50, { side: true }), W('Puppy Pose', 40)],
  flow: [W('Downward Dog', 40), W('Downward Dog to Upward Dog Flow', 50)],
  core: [W('Dead Bug', 40, { alt: true }), W('Side Plank', 50, { side: true }), W('Reverse Crunch', 40), W('Bird Dog', 40, { alt: true }), W('Bear Plank Shoulder Taps', 40, { alt: true }), W('Pilates Swimming', 30), W('Dumbbell Woodchop', 50, { side: true }), W('Supported Hip Airplane', 50, { side: true }), W('Single Leg Balance & Reach', 50, { side: true })],
  // home strength: one squat/lunge pattern + one hinge/lunge pattern per session, never more legs than that
  legs: [[W('Goblet Squat', 40), W('Dumbbell Reverse Lunges', 40, { alt: true })], [W('Supported Split Squat', 50, { side: true }), W('Dumbbell Romanian Deadlift', 40)], [W('Goblet Squat', 40), W('Dumbbell Romanian Deadlift', 40)], [W('Dumbbell Reverse Lunges', 40, { alt: true }), W('Glute Bridge', 40)]],
  push: [W('Knee Push-ups', 40), W('Standing Dumbbell Shoulder Press', 40), W('Push-ups', 40)],
  pull: [W('Dumbbell Bent-over Row', 40), W('Single-Arm Dumbbell Row', 50, { side: true })],
  strCore: [W('Dead Bug', 40, { alt: true }), W('Bear Plank Shoulder Taps', 40, { alt: true }), W('Side Plank', 50, { side: true }), W('Dumbbell Woodchop', 50, { side: true })]
};
// n-th rotation of a pool: `count` items in a row, wrapping around.
const take = (pool, n, count) => Array.from({ length: count }, (_, i) => pool[(n * count + i) % pool.length]);
const SESSION = {
  STR: { title: 'Viso kūno jėga', tag: 'Kojos · rankos · nugara · pilvas' },
  COMP: { title: 'Salės pakaitalas namuose', tag: 'Daugiau jėgos – salė praleista' },
  CORE: { title: 'Pilvas ir pilatesas', tag: 'Pilvas · laikysena · tempimas' },
  FLEX: { title: 'Mobilumas ir tempimas', tag: 'Sąnariai · šlaunų užpakalinė dalis · klubai' },
  PRE: { title: 'Mobilumas prieš salę', tag: 'Salė vakare · lengvas rytas' },
  REC: { title: 'Atsigavimas', tag: 'Sekmadienis · ramiai' }
};
const PRE_FLOW = {
  A: [W('Cat-Cow', 40), W('Prone W Raises', 40), W('Quadruped Hip CARs', 50, { side: true }), W('Adductor Rockbacks', 50, { side: true }), W('Wall Slides', 40), W('Thread the Needle', 50, { side: true }), W('Half-Kneeling Hip Flexor Stretch', 60, { side: true }), W('Child’s Pose with Side Reach', 50, { side: true }), W('Downward Dog', 40)],
  B: [W('Cat-Cow', 40), W('Hamstring Sweeps', 40, { alt: true }), W('Quadruped Hip CARs', 50, { side: true }), W('World’s Greatest Stretch', 50, { side: true }), W('Open Book Rotations', 50, { side: true }), W('Wall Slides', 40), W('Half-Kneeling Hip Flexor Stretch', 60, { side: true }), W('Butterfly Stretch', 45), W('Downward Dog', 40)]
};
const REC_FLOW = [W('Diaphragmatic Breathing', 60), W('Supine Windshield Wipers', 40, { alt: true }), W('Supine Figure Four Stretch', 60, { side: true }), W('Supine Hamstring Stretch', 50, { side: true }), W('Happy Baby Pose', 45), W('Puppy Pose', 40), W('Sphinx Pose', 30), W('Legs Up the Wall', 90)];
// type: STR | COMP | CORE | FLEX | PRE | REC; n: how many of this kind were done before (rotation)
function buildSession(type, n = 0, o = {}) {
  const base = { type, ...SESSION[type], why: o.why || '' };
  if (type === 'STR' || type === 'COMP') {
    const [l1, l2] = POOL.legs[n % POOL.legs.length];
    const items = [l1, POOL.push[n % POOL.push.length], l2, POOL.pull[n % POOL.pull.length], POOL.strCore[n % POOL.strCore.length]];
    if (type === 'COMP') items.splice(4, 0, POOL.push[(n + 1) % POOL.push.length]);
    return { ...base, warm: take(POOL.mobility, n, 2), circuit: { rounds: 3, rest: 15, roundRest: 30, items }, cool: [...take(POOL.hip, n, 1), ...take(POOL.hamstring, n, 1)] };
  }
  if (type === 'CORE') return { ...base, warm: take(POOL.mobility, n + 2, 2), circuit: { rounds: 2, rest: 15, roundRest: 30, items: take(POOL.core, n, 6) }, cool: [...take(POOL.hamstring, n + 1, 1), ...take(POOL.upper, n, 1)] };
  if (type === 'FLEX') return { ...base, flow: [...take(POOL.mobility, n, 4), ...take(POOL.hamstring, n, 2), ...take(POOL.hip, n, 2), ...take(POOL.upper, n, 1), ...take(POOL.flow, n, 1)] };
  if (type === 'PRE') return { ...base, tag: `Salė vakare · Gym ${o.plan || 'A'}`, flow: PRE_FLOW[o.plan] || PRE_FLOW.A };
  return { ...base, flow: REC_FLOW };
}

function timeline(T) {
  const ph = [];
  const push = (kind, dur, o) => ph.push({ kind, dur, ...o });
  const block = (b, sec) => { push('prep', PREP, { ex: b.name, section: sec }); push('work', b.sec, { ex: b.name, side: !!b.side, alt: !!b.alt, cue: b.cue, section: sec }); };
  (T.warm || []).forEach(b => block(b, 'Apšilimas'));
  (T.flow || []).forEach(b => block(b, T.title));
  if (T.circuit) {
    const c = T.circuit;
    for (let r = 1; r <= c.rounds; r++) c.items.forEach((b, i) => {
      const sec = `Ratas ${r}/${c.rounds}`;
      if (r === 1 && i === 0) push('prep', PREP, { ex: b.name, section: sec });
      push('work', b.sec, { ex: b.name, side: !!b.side, alt: !!b.alt, cue: b.cue, section: sec, round: r });
      const last = i === c.items.length - 1;
      const rest = !last ? c.rest : r < c.rounds ? c.roundRest : 0;
      if (rest) push('rest', rest, { ex: (last ? c.items[0] : c.items[i + 1]).name, section: last ? 'Rato pertrauka' : sec });
    });
  }
  (T.cool || []).forEach(b => block(b, 'Tempimas'));
  let t = 0; for (const p of ph) { p.t = t; t += p.dur; }
  return { ph, total: t };
}
const exercisesOf = T => [...new Set([...(T.warm || []), ...(T.flow || []), ...(T.circuit?.items || []), ...(T.cool || [])].map(b => b.name))];

/* ---------- v1 import (read-only) ---------- */
function importV1(force = false) {
  if (S.importedV1 && !force) return 0;
  let v1 = null;
  try { v1 = JSON.parse(localStorage.getItem(V1KEY) || localStorage.getItem('flow.app.v1')); } catch {}
  S.importedV1 = true;
  if (!v1 || !Array.isArray(v1.records)) { save(); return 0; }
  if (typeof v1.start === 'string' && /^\d{4}-\d\d-\d\d$/.test(v1.start) && v1.start < S.start) S.start = v1.start;
  const labels = { walk: 'Ėjimas į darbą', 'gym-cardio': 'Kardio po salės', weekend: 'Savaitgalio kardio', other: 'Kardio' };
  let n = 0;
  for (const r of v1.records) {
    if (!r || typeof r.date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(r.date)) continue;
    if (r.type === 'cardio' && r.minutes > 0) {
      const d = day(r.date); d.cardio ||= [];
      const src = 'v1-' + (r.source || 'other');
      if (!d.cardio.some(c => c.src === src)) { d.cardio.push({ src, min: Math.round(r.minutes), label: labels[r.source] || 'Kardio' }); n++; }
    } else if (r.type === 'gym' && ['A', 'B'].includes(r.plan) && (r.complete || r.blocks?.some(b => b.kind === 'strength'))) {
      const d = day(r.date);
      if (!d.gym) { d.gym = { plan: r.plan, status: 'done', imported: true, ex: {} }; n++; }
    } else if (r.type === 'home' && (r.complete || r.blocks?.length)) {
      const d = day(r.date);
      if (!d.morning) { d.morning = { tpl: 'v1', title: 'Rytinė treniruotė', done: r.complete ? true : 'partial', sec: (r.blocks || []).reduce((t, b) => t + (b.seconds || 0), 0) }; n++; }
    }
  }
  save(); return n;
}

/* ---------- schedule ---------- */
const gymDone = k => peek(k).gym?.status === 'done';
function lastGymBefore(k) {
  return Object.keys(S.days).filter(x => x < k && gymDone(x)).sort().pop() || null;
}
function nextPlan(k) {
  const d = peek(k); if (d.gym) return d.gym.plan;
  const last = lastGymBefore(k);
  return last ? (S.days[last].gym.plan === 'A' ? 'B' : 'A') : 'A';
}
function weekGymCount(k, inclusive = false) {
  const m = mondayOf(k); let n = 0;
  for (let i = 0; i < 7; i++) { const x = addDays(m, i); if ((inclusive ? x <= k : x < k) && gymDone(x)) n++; }
  return n;
}
function nextGymDayLabel(k) {
  const days = S.settings.gymDays;
  for (let i = 1; i <= 7; i++) {
    const x = addDays(k, i);
    if (days.includes(wd(x))) return i === 1 ? 'rytoj' : DAY_ACC[wd(x)];
  }
  return 'kitą savaitę';
}
// state: active | done | planned | suggested | skipped | rest | goal | later
// when: 'morning' | 'evening' – a morning gym replaces the home morning, an evening one gets a light mobility morning.
function gymStatus(k = today()) {
  const d = peek(k), plan = nextPlan(k);
  if (d.gym) return { state: d.gym.status === 'done' ? 'done' : 'active', plan, when: d.gym.when };
  if (d.gymPlan) return { state: 'planned', plan, when: d.gymPlan };
  const before = weekGymCount(k);
  if (before >= 2) return { state: 'goal', plan };
  if (d.skipGym) return { state: 'skipped', plan, next: nextGymDayLabel(k) };
  if (gymDone(addDays(k, -1))) return { state: 'rest', plan, next: nextGymDayLabel(k) };
  const w = wd(k), planned = S.settings.gymDays.includes(w);
  const passed = S.settings.gymDays.filter(i => i < w).length;
  const behind = Math.min(2, passed) > before && w < 6;
  if (planned || behind) return { state: 'suggested', plan, catchUp: !planned };
  return { state: 'later', plan, next: nextGymDayLabel(k) };
}
// Which gym plan happens (or is expected) on day k – for planning the mornings around it.
function gymOn(k) {
  const d = peek(k);
  if (d.gym) return d.gym.plan;
  if (k < today()) return null;
  if (d.gymPlan) return nextPlan(k);
  if (d.skipGym) return null;
  return S.settings.gymDays.includes(wd(k)) && weekGymCount(k) < 2 ? nextPlan(k) : null;
}
// Older saved mornings used other names; map them to today's session kinds.
const ALIAS = { TONE: 'STR', G1: 'STR', G2: 'STR', PIL: 'CORE', MOB: 'PRE' };
const kindOf = m => m?.done ? (ALIAS[m.tpl] || m.tpl) : null;
const doneBefore = (types, k) => Object.keys(S.days).filter(x => x < k && types.includes(kindOf(S.days[x].morning))).length;
const isGymDay = x => S.settings.gymDays.includes(wd(x));
// Weekly balance: three lower-body strength sessions (two gym visits + one at home); every
// gym visit that will not happen is made up at home with a longer strength morning. Legs
// never work two days in a row. The rest of the week alternates abs/pilates and mobility.
function homeSession(k) {
  const m = mondayOf(k), y = addDays(k, -1), sat = addDays(m, 5), sun = addDays(m, 6);
  let gymN = 0; const cnt = { STR: 0, COMP: 0, CORE: 0, FLEX: 0 };
  for (let x = m; x < k; x = addDays(x, 1)) { if (gymDone(x)) gymN++; const t = kindOf(peek(x).morning); if (t in cnt) cnt[t]++; }
  let future = 0;
  for (let x = addDays(k, 1); x <= sun; x = addDays(x, 1)) if (peek(x).gymPlan || (isGymDay(x) && !peek(x).skipGym)) future++;
  future = Math.min(future, Math.max(0, 2 - gymN));
  const firstWeek = S.start > m;
  const target = firstWeek ? Math.min(3, gymN + future + 1) : 3;
  const missed = firstWeek ? 0 : Math.max(0, 2 - gymN - future);
  const need = Math.max(0, target - gymN - future - cnt.STR - cnt.COMP);
  const gymY = gymOn(y), yKind = kindOf(peek(y).morning);
  const legsTired = !!gymY || yKind === 'STR' || yKind === 'COMP';
  if (need > 0 && !legsTired) {
    // With gym tomorrow, wait if a later day can still take it.
    let later = 0;
    for (let x = addDays(k, 2); x <= sat; x = addDays(x, 1)) if (!isGymDay(x) && !isGymDay(addDays(x, -1))) later++;
    if (!(gymOn(addDays(k, 1)) && later >= need)) {
      if (missed) return { type: 'COMP', why: `${missed === 1 ? 'Viena salė šią savaitę praleista' : 'Šią savaitę salės nebus'} – šiandien namuose daugiau jėgos: kojos, atsispaudimai, trauka. 3 ratai po 40 s.` };
      return { type: 'STR', why: 'Savaitei trūksta vienos jėgos treniruotės – šiandien namuose kojos, rankos, nugara ir pilvas. 3 ratai po 40 s.' };
    }
  }
  const want = { CORE: 2 - cnt.CORE, FLEX: 2 - cnt.FLEX };
  const type = ['CORE', 'FLEX'].map((t, i) => ({ t, i, w: want[t], same: t === yKind ? 1 : 0 })).sort((a, b) => a.same - b.same || b.w - a.w || a.i - b.i)[0].t;
  const what = type === 'CORE' ? 'pilvas, nugara ir laikysena, pabaigoje tempimas' : 'sąnarių judrumas ir viso kūno tempimas';
  const why = gymY ? `Vakar buvai salėje – šiandien kojos ilsisi: ${what}.` : legsTired ? `Vakar dirbo kojos – šiandien jos ilsisi: ${what}.` : `Šiandien ${what}.`;
  return { type, why };
}
// The morning for day k: a built session, or { type: 'NONE' } (gym in the morning) /
// { type: 'ASK' } (gym day, time not chosen yet).
function morningPlan(k = today()) {
  if (S.active?.date === k && S.active.plan) return S.active.plan;
  const g = gymStatus(k);
  if (['active', 'done', 'planned'].includes(g.state)) return g.when === 'morning' ? { type: 'NONE' } : buildSession('PRE', 0, { plan: g.plan, why: `Vakare ${GYM[g.plan].title}, todėl rytą tik paruošiam sąnarius.` });
  if (g.state === 'suggested') return { type: 'ASK' };
  if (wd(k) === 6) return buildSession('REC', 0, { why: 'Poilsio diena: ramus tempimas ir kvėpavimas.' });
  const h = homeSession(k);
  const n = doneBefore(h.type === 'COMP' || h.type === 'STR' ? ['STR', 'COMP'] : [h.type], k);
  return buildSession(h.type, n, h);
}

/* ---------- weekly goals ---------- */
function cardioGoal(k = today()) {
  const w = Math.floor(Math.max(0, diffDays(k, S.start)) / 7);
  return w < 2 ? 90 : w < 4 ? 150 : 200;
}
function dayCardio(k) {
  const d = peek(k);
  return (d.cardio || []).reduce((t, c) => t + (c.min || 0), 0) + (d.gym?.status === 'done' ? (d.gym.cardioMin || 0) : 0);
}
function weekStats(k = today()) {
  const m = mondayOf(k); let cardio = 0, gym = 0, morning = 0;
  for (let i = 0; i < 7; i++) {
    const x = addDays(m, i);
    cardio += dayCardio(x);
    if (gymDone(x)) gym++;
    if (peek(x).morning?.done) morning++;
  }
  return { cardio, gym, morning, goal: cardioGoal(k) };
}

/* ---------- progression ---------- */
function liftHistory(name) {
  const out = [];
  for (const k of Object.keys(S.days).sort()) {
    const g = S.days[k].gym; if (!g?.ex) continue;
    for (const e of Object.values(g.ex)) {
      if (e.name !== name) continue;
      const sets = (e.sets || []).filter(s => s.ok && (num(s.reps) || num(s.kg) != null));
      if (sets.length) out.push({ date: k, sets });
    }
  }
  return out;
}
function advise(item, name) {
  const hist = liftHistory(name).filter(h => h.date < today());
  const last = hist[hist.length - 1];
  const bw = item.kind === 'body' || BODYWEIGHT.has(name);
  const lo = item.lo, hi = item.hi;
  if (!last) return { text: bw ? `Siek ${lo}–${hi} pakartojimų. Kai lengva – lėtink judesį.` : 'Pirmą kartą: rinkis svorį, su kuriuo paskutiniai 2–3 pakartojimai sunkūs, bet technika graži. Įrašyk – kitą kartą patarsiu.', kg: null, reps: hi };
  const reps = last.sets.map(s => num(s.reps)).filter(n => n != null);
  const kgs = last.sets.map(s => num(s.kg)).filter(n => n != null);
  const kg = kgs.length ? Math.max(...kgs) : null;
  const when = last.date.slice(5);
  const lastTxt = `${when}: ${kg != null ? fmtKg(kg) + ' kg × ' : ''}${reps.join('/') || '–'}`;
  if (bw || kg == null) {
    const allTop = reps.length >= item.sets && reps.every(r => r >= hi);
    return { text: `${lastTxt}. ${allTop ? 'Visos serijos viršuje – šiandien lėtesnis tempas arba +2 pakartojimai.' : 'Pabandyk +1 pakartojimą kiekvienoje serijoje.'}`, kg, reps: allTop ? hi + 2 : Math.min(hi, Math.max(...reps, lo) + 1) };
  }
  const inc = info(name).inc ?? 2.5;
  const assisted = inc < 0;
  if (reps.length >= item.sets && reps.every(r => r >= hi)) {
    const nk = Math.max(0, kg + inc);
    return { text: `${lastTxt}. Visos serijos po ${hi} – laikas ${assisted ? 'mažinti pagalbą' : 'pridėti'}: <b>${fmtKg(nk)} kg</b>, siek ${lo}+.`, kg: nk, reps: lo };
  }
  if (reps.some(r => r < lo)) return { text: `${lastTxt}. Buvo sunku – palik <b>${fmtKg(kg)} kg</b> ir siek ${lo} visose serijose.`, kg, reps: lo };
  return { text: `${lastTxt}. Palik <b>${fmtKg(kg)} kg</b> ir pabandyk +1 pakartojimą.`, kg, reps: Math.min(hi, Math.max(...reps) + 1) };
}

/* ---------- media ---------- */
// IDs refer to the artwork, independent of programme order and saved sessions.
const MEDIA = Object.fromEntries(Object.entries({
  'Glute Bridge': 1,
  'Dumbbell Reverse Lunges': 2,
  'Goblet Squat': 3,
  'Dumbbell Romanian Deadlift': 4,
  'Supported Split Squat': 5,
  'Side Plank': 6,
  'Dead Bug': 7,
  'Bird Dog': 8,
  'Reverse Crunch': 9,
  'Knee Push-ups': 10,
  'Pilates Swimming': 11,
  'Cat-Cow': 12,
  'World’s Greatest Stretch': 13,
  'Hamstring Sweeps': 14,
  'Quadruped Hip CARs': 15,
  'Thread the Needle': 16,
  'Pigeon Stretch': 17,
  'Half-Kneeling Hip Flexor Stretch': 18,
  'Supine Figure Four Stretch': 19,
  'Butterfly Stretch': 20,
  'Child’s Pose with Side Reach': 21,
  'Sphinx Pose': 22,
  'Downward Dog': 23,
  'Open Book Rotations': 24,
  'Diaphragmatic Breathing': 25,
  'Supine Windshield Wipers': 26,
  'Happy Baby Pose': 27,
  'Puppy Pose': 28,
  'Legs Up the Wall': 29,
  'Dumbbell Bent-over Row': 30,
  'Bear Plank Shoulder Taps': 31,
  'Prone W Raises': 81,
  'Adductor Rockbacks': 33,
  'Wall Slides': 34,
  'Doorway Chest Stretch': 35,
  'Standing Dumbbell Shoulder Press': 36,
  'Dumbbell Woodchop': 37,
  'Supported Hip Airplane': 38,
  'Single Leg Balance & Reach': 39,
  'Shoulder CARs': 40,
  'Prone Thoracic Extension': 41,
  'Active Hamstring Stretch': 42,
  'Standing Elevated Hamstring Stretch': 43,
  'Seated Single Leg Hamstring Stretch': 44,
  'Half Split Stretch': 45,
  'Supine Hamstring Stretch': 46,
  'Standing Quad Stretch': 47,
  'Downward Dog to Upward Dog Flow': 48,
  'Stationary Bike / Elliptical': 49,
  'Bodyweight Squats': 50,
  'Standing Leg Swings': 51,
  'Pallof Press': 52,
  'Cable Crunch': 53,
  'Step-ups': 54,
  'Wall Bar Knee Raises': 55,
  'Leg Press': 56,
  'Hack Squat': 57,
  'Hip Abduction Machine': 58,
  'Cable Hip Abduction': 59,
  'Seated Leg Curl': 60,
  'Lying Leg Curl': 61,
  'Lat Pulldown': 62,
  'Assisted Pull-ups': 63,
  'Single-Arm Cable Pulldown': 64,
  'Machine Chest Press': 65,
  'Dumbbell Bench Press': 66,
  'Push-ups': 67,
  'Cable Pull-through': 68,
  'Supported Single-Leg RDL': 69,
  'Dumbbell Step-ups': 70,
  'Seated Cable Row': 71,
  'Chest-Supported Dumbbell Row': 72,
  'Single-Arm Dumbbell Row': 73,
  'Machine Shoulder Press': 74,
  'Seated Dumbbell Shoulder Press': 75,
  'Captain’s Chair Knee Raises': 76,
  'Lying Knee Raises': 77,
  'Kardio po salės': 78
}).map(([name, id]) => [name, { images: ['./assets/anatomy/' + id + '.webp'] }]));

function media(name, compact = false) {
  const src = MEDIA[name]?.images[0];
  if (src) {
    return `<div class="media${compact ? ' compact' : ''}"><button type="button" class="pose" aria-label="Padidinti – ${esc(name)}"><img src="${esc(asset(src))}" alt="${esc(name)}" decoding="async"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button></div>`;
  }
  const q = encodeURIComponent(name + ' exercise how to');
  return `<div class="noimg"><div>${ICON.spark}<b>${esc(name)}</b><a href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener noreferrer">Žiūrėti pavyzdį ↗</a></div></div>`;
}
document.addEventListener('error', e => {
  const img = e.target; if (img?.tagName !== 'IMG' || !img.closest('.media')) return;
  img.closest('.media').hidden = true;
}, true);

let detail;
document.addEventListener('click', e => {
  const button = e.target.closest('.pose');
  if (!button) return;
  const img = button.querySelector('img');
  detail = document.createElement('dialog');
  detail.className = 'pose-detail';
  detail.setAttribute('aria-label', img.alt);
  detail.innerHTML = '<button type="button" aria-label="Uždaryti">×</button>';
  // In portrait, stack wide motion pairs so each pose uses the full screen width.
  const id = Number(img.src.match(/(\d+)\.webp$/)?.[1]);
  if (matchMedia('(orientation: portrait)').matches &&
      [1,7,8,9,10,11,12,15,16,24,26,31,33,41,42,48,61,66,67,71,77,81].includes(id)) {
    const split = id === 7 ? 46.9 : id === 8 ? 48.6 : 50;
    for (const width of [split, 100 - split]) {
      const frame = document.createElement('div');
      frame.className = 'pose-frame';
      const pose = img.cloneNode();
      pose.style.width = (10000 / width) + '%';
      frame.append(pose);
      detail.append(frame);
    }
  } else detail.append(img.cloneNode());
  document.body.append(detail);
  detail.addEventListener('click', () => detail.close());
  detail.addEventListener('close', e => e.target.remove(), { once: true });
  detail.showModal();
});

/* ---------- sound & voice ---------- */
let audio = null;
function beep(kind = 'next') {
  if (!S.settings.sound) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.();
    const P = { tick: [[740, 0, .08]], go: [[660, 0, .12], [990, .16, .18]], rest: [[520, 0, .2]], side: [[880, 0, .1], [880, .16, .1]], done: [[880, 0, .14], [1046, .18, .14], [1318, .36, .24]] }[kind] || [[800, 0, .12]];
    for (const [f, d, len] of P) {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + len + .02);
    }
    if (navigator.vibrate) navigator.vibrate(kind === 'done' ? [90, 60, 90, 60, 160] : kind === 'tick' ? 30 : 70);
  } catch {}
}
function say(text) {
  if (!S.settings.sound || !S.settings.voice || !text || !window.speechSynthesis) return;
  try {
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 1;
    const v = speechSynthesis.getVoices().find(x => /^en(-|_)US/i.test(x.lang)) || speechSynthesis.getVoices().find(x => /^en/i.test(x.lang));
    if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch {}
}
const SPOKEN = { 'Quadruped Hip CARs': 'Hip circles', 'World’s Greatest Stretch': 'World’s greatest stretch', 'Child’s Pose with Side Reach': 'Child’s pose, side reach' };
const spoken = n => SPOKEN[n] || n;

/* ---------- wake lock ---------- */
let wake = null;
async function lockScreen() { try { if (navigator.wakeLock && !wake && document.visibilityState === 'visible') { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch {} }
function unlockScreen() { try { wake?.release(); } catch {} wake = null; }

/* ---------- UI shell ---------- */
let tab = 'today', gymOpen = null, timer = null, restTimer = null;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, ms); }
function sheet(title, body) { $('#sheetTitle').textContent = title; $('#sheetBody').innerHTML = body; $('#sheet').hidden = false; }
function closeSheet() { $('#sheet').hidden = true; }
function setTab(t) { tab = t; document.querySelectorAll('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); render(); window.scrollTo(0, 0); }

function render() {
  clearInterval(timer); timer = null;
  if (S.active && (S.active.date !== today() || !S.active.plan)) { S.active = null; save(); }
  const g = peek(today()).gym;
  if (S.active?.running) return renderSession();
  if (S.view === 'gym' && g && g.status !== 'done') return renderGym();
  if (S.view === 'gym' && S.viewGymDate) return renderGym(S.viewGymDate);
  document.body.classList.remove('playing', 'gymmode');
  $('#app').innerHTML = tab === 'today' ? todayHTML() : tab === 'progress' ? progressHTML() : foodHTML();
}

/* ---------- today ---------- */
function ringsHTML(st) {
  const R = [[46, Math.min(1, st.cardio / st.goal), '#FF6F61'], [34, Math.min(1, st.gym / 2), '#8E4A8E'], [22, Math.min(1, st.morning / 5), '#21A97F']];
  const circles = R.map(([r, p, c]) => { const L = 2 * Math.PI * r; return `<circle class="ring-bg" cx="56" cy="56" r="${r}" stroke-width="10"/><circle cx="56" cy="56" r="${r}" stroke="${c}" stroke-width="10" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - p)}"/>`; }).join('');
  return `<div class="card rings"><svg viewBox="0 0 112 112" aria-hidden="true">${circles}</svg><div class="ring-legend">
    <div><i style="background:#FF6F61"></i><b>Judėjimas</b><span>${st.cardio}/${st.goal} min</span></div>
    <div><i style="background:#8E4A8E"></i><b>Salė</b><span>${st.gym}/2</span></div>
    <div><i style="background:#21A97F"></i><b>Rytinės</b><span>${st.morning}/5</span></div></div></div>`;
}
function greeting() { return 'Labas, Juste'; }
function todayHTML() {
  const k = today(), st = weekStats(k);
  return `<div class="top"><div><p class="eyebrow">${esc(DAY_NAME[wd(k)])}, ${esc(fmtDate(k))}</p><h1>${greeting()}</h1></div><button class="iconbtn" data-act="settings" aria-label="Nustatymai">${ICON.gear}</button></div>
  ${resumeHTML()}${morningHTML(k)}${ringsHTML(st)}${gymCardHTML(k)}${moveHTML(k, st)}${tipHTML(k)}`;
}
function resumeHTML() {
  const a = S.active; if (!a || a.running) return '';
  const T = timeline(a.plan), el = elapsed(a);
  return `<div class="card resume"><p class="eyebrow" style="color:rgba(255,255,255,.7)">Nebaigta treniruotė</p><h2>${esc(a.plan.title)}</h2><p class="sub">Liko ${clock(T.total - el)}</p><div class="btnrow" style="margin-top:14px"><button class="btn white" data-act="resume">Tęsti</button><button class="btn ghost" style="color:#fff" data-act="quitAsk">Baigti</button></div></div>`;
}
function morningHTML(k) {
  const T = morningPlan(k), m = peek(k).morning, real = !!(T.circuit || T.flow);
  if (T.type === 'ASK' && !m?.done) {
    const P = GYM[gymStatus(k).plan];
    return `<div class="hero"><p class="eyebrow">Rytinė treniruotė · salės diena</p><h2>Kada šiandien salė?</h2><p class="sub">Nuo to priklauso rytas: salė vakare – ryte trumpas mobilumas, salė ryte – rytinės mankštos nėra. ${esc(P.title)}: ${esc(P.focus.toLowerCase())}.</p>
      <div class="btnrow" style="margin-top:14px"><button class="btn white" data-act="gymPlan" data-when="morning">Ryte</button><button class="btn white" data-act="gymPlan" data-when="evening">Vakare</button></div>
      <button class="btn ghost" style="color:#fff" data-act="gymSkip">Šiandien neisiu</button></div>`;
  }
  if (T.type === 'NONE' && !m?.done) {
    return `<div class="hero"><p class="eyebrow">Rytinė treniruotė</p><h2>Šiandien rytas – salėje</h2><p class="sub">Salė ryte, todėl atskiros rytinės mankštos nėra. Persigalvojai? Pakeisk salės laiką žemiau.</p></div>`;
  }
  if (m?.done) {
    return `<div class="hero"><p class="eyebrow">Rytinė treniruotė</p><h2>${esc(m.title || T.title || 'Rytinė treniruotė')}</h2><div class="done-badge" style="margin-top:14px">✓ ${m.done === true ? 'Atlikta' : 'Dalinai atlikta'} · ${mins(m.sec || 0)} min</div>${m.done !== true && real ? `<button class="btn ghost" data-act="start">Pakartoti nuo pradžių</button>` : ''}</div>`;
  }
  if (S.active) return '';
  const tl = timeline(T);
  const chips = exercisesOf(T).map(n => `<span class="chip">${esc(n)}</span>`).join('');
  return `<div class="hero"><p class="eyebrow">Rytinė treniruotė · ${esc(T.tag)}</p><h2>${esc(T.title)}</h2><p class="sub">${esc(T.why)}</p>
    <div class="meta"><span class="pill">⏱ ${mins(tl.total)} min</span><span class="pill">${exercisesOf(T).length} pratimai</span>${T.circuit ? `<span class="pill">${T.circuit.rounds} ratai</span>` : ''}</div>
    <div class="preview">${chips}</div>
    <button class="btn white" data-act="start">▶ Pradėti</button></div>`;
}
function gymCardHTML(k) {
  const g = gymStatus(k), P = GYM[g.plan];
  const m = mondayOf(k);
  const dots = DAY_SHORT.map((s, i) => { const x = addDays(m, i); const cls = gymDone(x) ? 'gym' : (x === k && g.state === 'planned') || (x >= k && S.settings.gymDays.includes(i)) ? 'plan' : ''; return `<span class="${cls}${x === k ? ' now' : ''}">${s}<i></i></span>`; }).join('');
  const whenTxt = g.when === 'morning' ? 'ryte' : 'vakare';
  let body = '';
  if (g.state === 'done') body = `<h2>✓ ${esc(P.title)} atlikta</h2><p class="sub">${esc(P.focus)}. Puiku – rytoj kojos ilsisi, rytinė mankšta prie to prisitaikys.</p><div class="btnrow"><button class="btn soft sm" data-act="gymView">Peržiūrėti</button></div>`;
  else if (g.state === 'active') body = `<h2>${esc(P.title)} vyksta</h2><p class="sub">${esc(P.focus)} · ${esc(P.extra)}</p><div class="btnrow"><button class="btn grad" data-act="gymOpen">Tęsti salę</button></div>`;
  else if (g.state === 'planned') body = `<h2>Šiandien salė ${whenTxt} · ${esc(P.title)}</h2><p class="sub">${esc(P.focus)} · ${esc(P.extra)}. Apie 50 min su kardio.</p><div class="btnrow"><button class="btn grad" data-act="gymStart">Pradėti salę</button></div><div class="btnrow"><button class="btn ghost sm" data-act="gymPlan" data-when="${g.when === 'morning' ? 'evening' : 'morning'}">Einu ${g.when === 'morning' ? 'vakare' : 'ryte'}</button><button class="btn ghost sm" data-act="gymSkip">Šiandien neisiu</button></div>`;
  else if (g.state === 'suggested') body = `<h2>Šiandien salė · ${esc(P.title)}</h2><p class="sub">${esc(P.focus)} · ${esc(P.extra)}. Apie 50 min su kardio.${g.catchUp ? ' Šią savaitę dar trūksta salės, todėl siūlau šiandien.' : ''} Viršuje pasirink, kada eisi.</p><div class="btnrow"><button class="btn grad" data-act="gymStart">Einu dabar</button></div><button class="btn ghost" data-act="gymSkip">Šiandien neisiu</button>`;
  else if (g.state === 'skipped') body = `<h2>Šiandien be salės</h2><p class="sub">Rytinė mankšta parinkta pagal savaitės planą. ${esc(P.title)} – ${esc(g.next)}.</p><div class="btnrow"><button class="btn soft sm" data-act="gymUnskip">Vis tik eisiu</button></div>`;
  else if (g.state === 'goal') body = `<h2>Savaitės salės tikslas pasiektas</h2><p class="sub">2 iš 2 – daugiau nereikia, likusios dienos namie ir judėjimas.</p>`;
  else body = `<h2>Kita salė: ${esc(g.next)}</h2><p class="sub">${esc(P.title)} · ${esc(P.focus)}.${g.state === 'rest' ? ' Vakar buvai salėje – šiandien kojos ilsisi.' : ''}</p><button class="btn ghost" data-act="gymPlanAsk" style="justify-content:flex-start;padding:0">Šiandien irgi eisiu →</button>`;
  return `<div class="card gymcard"><span class="tag">SPORTO SALĖ</span>${body}<div class="week-dots" aria-hidden="true">${dots}</div></div>`;
}
function moveHTML(k, st) {
  const d = peek(k), out = [];
  const has = src => (d.cardio || []).find(c => c.src === src);
  if (S.settings.walkDays.includes(wd(k))) {
    const w = has('walk');
    out.push(`<div class="card move"><div class="ico">${ICON.walk}</div><div class="txt"><b>Pėsčiomis į darbą</b><small>${w ? `✓ ${w.min} min įskaityta` : 'Spartus ėjimas · 40 min'}</small></div><button class="check${w ? ' on' : ''}" data-act="cardioToggle" data-src="walk" data-min="40" data-label="Ėjimas į darbą" aria-label="Pažymėti ėjimą">✓</button></div>`);
  }
  if (wd(k) >= 5) {
    const left = Math.max(0, st.goal - st.cardio), w = has('weekend');
    const target = Math.min(60, Math.max(30, left));
    out.push(`<div class="card move"><div class="ico">${ICON.heart}</div><div class="txt"><b>Savaitgalio kardio</b><small>${w ? `✓ ${w.min} min įskaityta` : left ? `Iki savaitės tikslo trūksta ${left} min · rekomenduoju ${target} min` : 'Savaitės tikslas pasiektas – jei nori, pasivaikščiok'}</small></div><button class="check${w ? ' on' : ''}" data-act="cardioToggle" data-src="weekend" data-min="${target}" data-label="Savaitgalio kardio" aria-label="Pažymėti kardio">✓</button></div>`);
  }
  out.push(`<button class="btn ghost" data-act="cardioAdd" data-date="${k}">+ Įrašyti kitą judėjimą</button>`);
  return out.join('');
}
const TIPS = [
  'Riebalai dega ne per vieną treniruotę, o per savaitę: rytinė treniruotė + ėjimas + salė. Svarbiausia – pastovumas.',
  'Kiekviename valgyje – delno dydžio baltymų porcija. Ji padeda raumenims tvirtėti ir ilgiau jaustis sotiai.',
  'Kad kūnas taptų standesnis, salėje svoris turi pamažu augti. Programa pati pasakys, kada pridėti.',
  'Matuok klubus ir liemenį kartą per savaitę. Kai raumenys tvirtėja, svarstyklės gali nekisti – centimetrai pasako daugiau.',
  'Miegas yra treniruotės dalis: per mažai miego – daugiau alkio ir lėtesnis atsigavimas.',
  'Vanduo prieš kiekvieną valgį – paprastas būdas valgyti tiek, kiek reikia.',
  '7–8 tūkst. žingsnių per dieną sudegina daugiau nei atrodo. Ėjimas į darbą – tavo slaptas ginklas.'
];
function tipHTML(k) { const i = (diffDays(k, '2026-01-05') % TIPS.length + TIPS.length) % TIPS.length; return `<div class="card tip"><p class="eyebrow">Dienos patarimas</p><p class="sub">${esc(TIPS[i])}</p></div>`; }

/* ---------- morning session engine (timestamp based) ---------- */
function elapsed(a, now = Date.now()) { return Math.max(0, ((a.pausedAt || now) - a.startedAt - (a.pausedMs || 0)) / 1000 + (a.offset || 0)); }
function phaseAt(T, el) { let i = T.ph.findIndex(p => el < p.t + p.dur); return i < 0 ? T.ph.length : i; }
let lastPhase = -1, lastSec = -1, lastHalf = false;
function startMorning() {
  const k = today(), plan = morningPlan(k);
  if (peek(k).morning?.done === true) { toast('Šiandienos rytinė jau atlikta.'); return; }
  if (!(plan.circuit || plan.flow)) return;
  S.active = { date: k, plan, startedAt: Date.now(), pausedAt: null, pausedMs: 0, offset: 0, running: true };
  save(); lastPhase = -1; beep('go'); lockScreen(); render();
}
function resumeMorning() { const a = S.active; if (!a) return; if (a.pausedAt) { a.pausedMs += Date.now() - a.pausedAt; a.pausedAt = null; } a.running = true; save(); lastPhase = -1; lockScreen(); render(); }
function renderSession() {
  const a = S.active, T = timeline(a.plan);
  document.body.classList.add('playing');
  $('#app').innerHTML = `<div class="session work" id="sess">
    <div class="s-top"><button class="glass" data-act="quitAsk" aria-label="Baigti">×</button><div class="mid"><small id="sSection"></small><b id="sLeft"></b></div><button class="glass" data-act="sound" aria-label="Garsas">${S.settings.sound ? '♪' : '✕'}</button></div>
    <div class="s-bar"><i id="sBar"></i></div>
    <div class="s-main"><div class="s-label" id="sLabel"></div><div class="s-title" id="sTitle"></div><div class="s-side" id="sSide" hidden></div>
      <div class="s-ring"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" id="sRing" cx="50" cy="50" r="44" stroke-dasharray="276.46" stroke-dashoffset="0"/></svg><div class="time" id="sTime"></div></div>
      <div class="s-media" id="sMedia"></div><p class="s-cue" id="sCue"></p><div class="s-next" id="sNext"></div></div>
    <div class="s-ctrl"><button class="side" data-act="prev" aria-label="Atgal">‹</button><button class="main" data-act="pause" id="sPause">Pauzė</button><button class="side" data-act="next" aria-label="Toliau">›</button></div></div>`;
  lastPhase = -1; tick(); timer = setInterval(tick, 200);
}
function tick() {
  const a = S.active; if (!a) return;
  const T = timeline(a.plan), el = elapsed(a), i = phaseAt(T, el);
  if (i >= T.ph.length) { finishMorning(true); return; }
  const p = T.ph[i], left = p.t + p.dur - el, inPh = el - p.t;
  if (i !== lastPhase) {
    const first = lastPhase === -1; lastPhase = i; lastHalf = false;
    const sess = $('#sess'); sess.className = 'session ' + p.kind;
    const nextWork = T.ph.slice(i + 1).find(x => x.kind === 'work' && x.ex !== p.ex) || null;
    $('#sLabel').textContent = p.kind === 'prep' ? 'Pasiruošk' : p.kind === 'rest' ? 'Poilsis · toliau' : (p.section || '');
    $('#sTitle').textContent = p.ex;
    if (detail?.open) detail.close();
    $('#sMedia').innerHTML = media(p.ex, true);
    $('#sCue').textContent = p.cue || info(p.ex).cue || '';
    $('#sNext').innerHTML = p.kind === 'work' && nextWork ? `Toliau: <b>${esc(nextWork.ex)}</b>` : '';
    $('#sSection').textContent = p.section || '';
    if (!first || inPh < 1) {
      if (p.kind === 'prep') { beep('rest'); say('Get ready. ' + spoken(p.ex) + '. ' + (info(p.ex).en || '')); }
      else if (p.kind === 'rest') { beep('rest'); say('Rest. Next, ' + spoken(p.ex) + '.'); }
      else { beep('go'); say(p.side ? 'Go. Left side.' : p.alt ? 'Go. Alternate sides.' : 'Go!'); }
    }
  }
  // side switch
  const side = $('#sSide');
  if (p.kind === 'work' && (p.side || p.alt)) {
    side.hidden = false;
    if (p.alt) side.textContent = 'Pakaitomis';
    else { const second = inPh >= p.dur / 2; side.textContent = second ? 'Dešinė' : 'Kairė'; if (second && !lastHalf) { lastHalf = true; if (inPh - p.dur / 2 < 1.5) { beep('side'); say('Switch sides.'); } } }
  } else side.hidden = true;
  const sec = Math.ceil(left);
  if (sec !== lastSec) { lastSec = sec; if (sec <= 3 && sec >= 1 && p.kind !== 'rest' && a.running && !a.pausedAt) beep('tick'); }
  $('#sTime').textContent = clock(left);
  $('#sRing').style.strokeDashoffset = String(276.46 * (inPh / p.dur));
  $('#sLeft').textContent = 'Liko ' + clock(T.total - el);
  $('#sBar').style.width = (el / T.total * 100).toFixed(1) + '%';
  $('#sPause').textContent = a.pausedAt ? '▶ Tęsti' : 'Pauzė';
  if (Math.floor(el) % 5 === 0) save();
}
function pauseToggle() {
  const a = S.active; if (!a) return;
  if (a.pausedAt) { a.pausedMs += Date.now() - a.pausedAt; a.pausedAt = null; lockScreen(); }
  else { a.pausedAt = Date.now(); try { speechSynthesis.cancel(); } catch {} }
  save(); tick();
}
function jump(dir) {
  const a = S.active; if (!a) return;
  const T = timeline(a.plan), el = elapsed(a), i = phaseAt(T, el);
  let target;
  if (dir > 0) target = i < T.ph.length ? T.ph[i].t + T.ph[i].dur : T.total;
  else { const p = T.ph[Math.min(i, T.ph.length - 1)]; target = el - p.t > 3 || i === 0 ? p.t : T.ph[i - 1].t; }
  a.offset += target - el + 0.01; save(); tick();
}
function finishMorning(complete) {
  clearInterval(timer); timer = null;
  const a = S.active; if (!a) return;
  const T = timeline(a.plan), el = Math.min(T.total, elapsed(a));
  const done = complete || el / T.total >= .85 ? true : 'partial';
  day(a.date).morning = { tpl: a.plan.type, title: a.plan.title, done, sec: Math.round(el), at: new Date().toISOString() };
  S.active = null; save(); unlockScreen();
  document.body.classList.remove('playing');
  if (done === true) { beep('done'); say('Workout complete. Amazing job!'); }
  tab = 'today'; setTab('today');
  const st = weekStats();
  sheet(done === true ? 'Puiku! 🎉' : 'Išsaugota', `<div class="summary"><div><b>${mins(el)}</b><small>min</small></div><div><b>${st.morning}/5</b><small>rytinės</small></div><div><b>${st.gym}/2</b><small>salė</small></div></div><p class="sub">${done === true ? 'Rytinė treniruotė atlikta. Dabar – pusryčiai su baltymais.' : 'Išsaugota kaip dalinė treniruotė.'}</p><button class="btn" data-act="closeSheet" style="margin-top:16px">Gerai</button>`);
}
function quitAsk() {
  const a = S.active; if (!a) return;
  if (!a.pausedAt) { a.pausedAt = Date.now(); save(); }
  const T = timeline(a.plan), el = elapsed(a);
  sheet('Baigti treniruotę?', `<p class="sub">Atlikta ${clock(el)} iš ${clock(T.total)}.</p><div style="margin-top:16px"><button class="btn grad" data-act="resume">Tęsti</button><button class="btn" data-act="quitSave">Baigti ir išsaugoti</button><button class="btn soft" data-act="quitLater">Tęsti vėliau</button><button class="btn ghost" data-act="quitDiscard">Atmesti</button></div>`);
}

/* ---------- gym ---------- */
function gymItems(rec) {
  return GYM[rec.plan].items.map(it => {
    // A chosen alternative is kept; a name from an older programme version is not.
    const saved = rec.ex?.[it.id]?.name;
    const name = saved && (saved === it.name || (it.alts || []).includes(saved)) ? saved : it.name;
    return { ...it, name };
  });
}
function startGym() {
  const k = today(), d = day(k), plan = nextPlan(k);
  if (!d.gym) d.gym = { plan, status: 'active', started: Date.now(), ex: {}, when: d.gymPlan || (new Date().getHours() < 12 ? 'morning' : 'evening') };
  delete d.skipGym;
  S.view = 'gym'; S.viewGymDate = null; gymOpen = null; save();
  render(); window.scrollTo(0, 0);
}
function exRec(rec, it) {
  rec.ex ||= {};
  return (rec.ex[it.id] ||= { name: it.name, sets: [], done: false });
}
function renderGym(dateKey) {
  const k = dateKey || today(), rec = peek(k).gym; if (!rec) { S.view = null; save(); return render(); }
  document.body.classList.remove('playing');
  document.body.classList.add('gymmode');
  const items = gymItems(rec), P = GYM[rec.plan];
  const isDone = it => { const e = rec.ex?.[it.id]; if (!e) return false; if (it.kind === 'warm' || it.kind === 'cardio') return !!e.done; return (e.sets || []).filter(s => s.ok).length >= it.sets; };
  const doneN = items.filter(isDone).length;
  if (gymOpen == null) gymOpen = (items.find(it => !isDone(it)) || items[0]).id;
  const cards = items.map((it, n) => gymCardHTMLItem(rec, it, n, isDone(it))).join('');
  $('#app').innerHTML = `<div class="g-head"><button class="iconbtn" data-act="gymBack" aria-label="Atgal">‹</button><div class="mid"><h1>${esc(P.title)} · ${esc(P.focus)}</h1><small>${rec.status === 'done' ? 'Atlikta ' + esc(fmtDate(k)) + ' · gali taisyti' : `${doneN}/${items.length} atlikta · be laikmačio, savo tempu`}</small><div class="g-prog"><i style="width:${doneN / items.length * 100}%"></i></div></div></div>
    ${cards}
    ${rec.status === 'done' ? '' : `<div class="g-finish"><button class="btn grad" data-act="gymFinish">Baigti treniruotę</button></div>`}
    <div id="restSlot"></div>`;
  renderRest();
}
function gymCardHTMLItem(rec, it, n, done) {
  const open = gymOpen === it.id, e = rec.ex?.[it.id];
  const sets = e?.sets || [];
  let summary = it.kind === 'warm' ? it.note : it.kind === 'cardio' ? `${e?.min || it.min} min · bėgtakis įkalne / elipsinis` : `${it.sets} × ${it.lo}–${it.hi}${it.side ? ' / pusei' : ''}`;
  if (done && (it.kind === 'lift' || it.kind === 'body')) summary = sets.filter(s => s.ok).map(s => (s.kg ? s.kg + '×' : '') + (s.reps || '')).join(' · ');
  let body = '';
  if (open) {
    if (it.kind === 'warm') {
      body = `${media(it.name, true)}<p class="cue">${esc(info(it.name).cue || it.note)}</p><button class="btn ${done ? 'soft' : ''}" data-act="gymWarm" data-id="${it.id}">${done ? '✓ Atlikta' : 'Pažymėti atlikta'}</button>`;
    } else if (it.kind === 'cardio') {
      body = `${media(it.name, true)}<p class="cue">${esc(info(it.name).cue)}</p><div class="cardio-in"><input type="number" inputmode="numeric" min="1" max="180" id="cardioMin" value="${e?.min || it.min}" aria-label="Minutės"><span class="small">min</span><button class="btn ${done ? 'soft' : ''} sm" style="margin-left:auto" data-act="gymCardio" data-id="${it.id}">${done ? '✓ Įskaityta' : '✓ Atlikau'}</button></div>`;
    } else {
      const adv = advise(it, it.name), bw = it.kind === 'body' || BODYWEIGHT.has(it.name);
      const rows = Math.max(it.sets, sets.length);
      let r = `<div class="set hdr"><span>#</span><span>${bw ? '' : 'kg'}</span><span>kartai${it.side ? ' / pusei' : ''}</span><span></span></div>`;
      for (let i = 0; i < rows; i++) {
        const s = sets[i] || {};
        const kgPh = sessionKg(sets, i) ?? (adv.kg != null ? fmtKg(adv.kg) : 'kg');
        r += `<div class="set${s.ok ? ' ok' : ''}" data-i="${i}"><span class="i">${i + 1}</span>${bw ? '<span></span>' : `<input inputmode="decimal" data-f="kg" data-id="${it.id}" data-i="${i}" value="${esc(s.kg ?? '')}" placeholder="${esc(kgPh)}" aria-label="Svoris, serija ${i + 1}">`}<input inputmode="numeric" data-f="reps" data-id="${it.id}" data-i="${i}" value="${esc(s.reps ?? '')}" placeholder="${adv.reps ?? ''}" aria-label="Pakartojimai, serija ${i + 1}"><button class="check${s.ok ? ' on' : ''}" data-act="setOk" data-id="${it.id}" data-i="${i}" aria-label="Serija ${i + 1} atlikta">✓</button></div>`;
      }
      const alts = [GYM[rec.plan].items.find(x => x.id === it.id).name, ...(it.alts || [])];
      body = `${media(it.name, true)}<p class="cue">${esc(info(it.name).cue || '')}</p><div class="advice">${adv.text}</div><div class="sets">${r}</div>
        <div class="gx-tools"><button class="linkbtn" data-act="addSet" data-id="${it.id}">+ serija</button>${alts.length > 1 ? `<select data-act="alt" data-id="${it.id}" aria-label="Alternatyvus pratimas">${alts.map(a => `<option${a === it.name ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select>` : ''}</div>`;
    }
  }
  return `<div class="gx${open ? ' open' : ''}${done ? ' done' : ''}" data-id="${it.id}"><button class="gx-head" data-act="gymToggle" data-id="${it.id}" aria-expanded="${open}"><span class="gx-n">${done ? '✓' : n + 1}</span><span class="gx-t"><b>${esc(it.name)}</b><small>${esc(summary)}</small></span><span class="gx-chev">⌄</span></button>${open ? `<div class="gx-body">${body}</div>` : ''}</div>`;
}
// The weight used in an earlier set of this session is the best guess for the next one.
function sessionKg(sets, i) { for (let j = i - 1; j >= 0; j--) if (sets[j]?.kg) return sets[j].kg; return null; }
function gymRec() { const k = S.viewGymDate || today(); return { k, rec: peek(k).gym }; }
function setOk(id, i) {
  const { rec } = gymRec(); const it = gymItems(rec).find(x => x.id === id); const e = exRec(rec, it);
  const s = (e.sets[i] ||= {});
  if (s.ok) { s.ok = false; save(); return renderGymKeep(); }
  const adv = advise(it, it.name), bw = it.kind === 'body' || BODYWEIGHT.has(it.name);
  if (!bw && (s.kg == null || s.kg === '')) s.kg = sessionKg(e.sets, i) ?? (adv.kg != null ? fmtKg(adv.kg) : '');
  if (s.reps == null || s.reps === '') s.reps = String(adv.reps ?? '');
  s.ok = true; e.name = it.name; save();
  const okN = e.sets.filter(x => x.ok).length;
  if (rec.status !== 'done') {
    if (okN >= it.sets) { const items = gymItems(rec); const nx = items.find(x => { const ee = rec.ex?.[x.id]; return !(ee && (x.kind === 'warm' || x.kind === 'cardio' ? ee.done : (ee.sets || []).filter(q => q.ok).length >= x.sets)); }); if (nx) gymOpen = nx.id; startRest(it.rest, 'Kitas pratimas'); }
    else startRest(it.rest, `Serija ${okN + 1}`);
  }
  renderGymKeep(id);
}
function renderGymKeep(scrollId) {
  const y = window.scrollY; renderGym(S.viewGymDate || undefined);
  if (scrollId && gymOpen !== scrollId) { const el = document.querySelector(`.gx[data-id="${gymOpen}"]`); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); window.scrollBy(0, -90); }
  else window.scrollTo(0, y);
}
function startRest(sec, label) { S.rest = { until: Date.now() + sec * 1000, label, beeped: false }; renderRest(); }
function renderRest() {
  clearInterval(restTimer); restTimer = null;
  const slot = $('#restSlot'); if (!slot) return;
  const r = S.rest; if (!r) { slot.innerHTML = ''; return; }
  const draw = () => {
    const left = (r.until - Date.now()) / 1000;
    if (left < -20) { S.rest = null; slot.innerHTML = ''; clearInterval(restTimer); return; }
    if (left <= 0 && !r.beeped) { r.beeped = true; beep('go'); }
    slot.innerHTML = `<div class="restpill${left <= 0 ? ' ready' : ''}" role="timer"><span>${left > 0 ? 'Poilsis' : 'Pirmyn!'}</span><span class="t">${left > 0 ? clock(left) : esc(r.label)}</span><button data-act="restAdd">+30 s</button><button data-act="restStop">✕</button></div>`;
  };
  draw(); restTimer = setInterval(draw, 250);
}
function gymFinish() {
  const { k, rec } = gymRec(); const items = gymItems(rec);
  const setsDone = Object.values(rec.ex || {}).reduce((t, e) => t + (e.sets || []).filter(s => s.ok).length, 0);
  const left = items.filter(it => { const e = rec.ex?.[it.id]; return !(e && (it.kind === 'warm' || it.kind === 'cardio' ? e.done : (e.sets || []).filter(s => s.ok).length >= it.sets)); });
  sheet('Baigti treniruotę?', `<div class="summary"><div><b>${setsDone}</b><small>serijų</small></div><div><b>${rec.ex?.cardio?.done ? rec.ex.cardio.min : 0}</b><small>kardio min</small></div><div><b>${items.length - left.length}/${items.length}</b><small>pratimų</small></div></div>${left.length ? `<p class="sub">Neatlikta: ${left.map(i => esc(i.name)).join(', ')}.</p>` : '<p class="sub">Viskas atlikta – super!</p>'}<div style="margin-top:16px"><button class="btn grad" data-act="gymSave">Išsaugoti</button><button class="btn ghost" data-act="closeSheet">Grįžti</button><button class="btn ghost" data-act="gymDiscard" style="color:var(--coral)">Atmesti treniruotę</button></div>`);
}

/* ---------- progress ---------- */
function progressHTML() {
  const k = today(), st = weekStats(k);
  const m0 = addDays(mondayOf(k), -21);
  let cal = DAY_SHORT.map(s => `<div class="h">${s}</div>`).join('');
  for (let i = 0; i < 28; i++) {
    const x = addDays(m0, i), d = peek(x), future = x > k;
    const dots = [d.morning?.done ? '#21A97F' : '', gymDone(x) ? '#8E4A8E' : '', dayCardio(x) > 0 ? '#FF6F61' : ''].filter(Boolean).map(c => `<i style="background:${c}"></i>`).join('');
    cal += `<div class="c${x === k ? ' today' : ''}${future ? ' future' : ''}"><span>${fromKey(x).getDate()}</span><span class="dots">${dots}</span></div>`;
  }
  const weeks = [0, 1, 2, 3].map(w => { const wk = addDays(mondayOf(k), -7 * w); const s = weekStats(wk); return s; });
  const keyLifts = ['Leg Press', 'Dumbbell Romanian Deadlift', 'Step-ups', 'Assisted Pull-ups', 'Lat Pulldown', 'Seated Cable Row', 'Machine Chest Press', 'Machine Shoulder Press'];
  const lifts = keyLifts.map(n => {
    const h = liftHistory(n).map(x => ({ date: x.date, kg: Math.max(0, ...x.sets.map(s => num(s.kg) || 0)), reps: x.sets.map(s => num(s.reps) || 0) }));
    if (!h.length) return '';
    const last = h[h.length - 1], first = h[0], diff = last.kg - first.kg;
    return `<div class="lift"><div class="txt"><b>${esc(n)}</b><small>${esc(last.date.slice(5))}: ${last.kg ? fmtKg(last.kg) + ' kg × ' : ''}${last.reps.join('/')}</small></div>${spark(h.map(x => x.kg || x.reps.reduce((a, b) => a + b, 0)))}${h.length > 1 && diff ? `<span class="trend ${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '+' : ''}${fmtKg(diff)}</span>` : ''}</div>`;
  }).join('');
  const ms = [...S.measures].sort((a, b) => b.date.localeCompare(a.date));
  const firstM = ms[ms.length - 1];
  const delta = (cur, f, key) => cur[key] != null && f?.[key] != null && cur !== f ? ` <span class="trend ${cur[key] - f[key] <= 0 ? 'up' : 'down'}">${cur[key] - f[key] > 0 ? '+' : ''}${fmtKg(cur[key] - f[key])}</span>` : '';
  const mRows = ms.slice(0, 6).map(x => `<div class="mrow"><span>${esc(x.date.slice(5))}</span><b>${x.waist != null ? 'liemuo ' + fmtKg(x.waist) + delta(x, firstM, 'waist') : ''}${x.hips != null ? ' · klubai ' + fmtKg(x.hips) + delta(x, firstM, 'hips') : ''}${x.weight != null ? ' · ' + fmtKg(x.weight) + ' kg' : ''}</b></div>`).join('');
  return `<div class="top"><div><p class="eyebrow">Paskutinės 4 savaitės</p><h1>Progresas</h1></div><button class="iconbtn" data-act="settings" aria-label="Nustatymai">${ICON.gear}</button></div>
  ${ringsHTML(st)}
  <div class="card"><h3>Pastovumas</h3><div class="cal">${cal}</div><div class="legend"><span><i style="background:#21A97F"></i>rytinė</span><span><i style="background:#8E4A8E"></i>salė</span><span><i style="background:#FF6F61"></i>kardio</span></div></div>
  <div class="card"><h3>Savaitės</h3>${weeks.map((s, i) => `<div class="mrow"><span>${i === 0 ? 'Ši savaitė' : i === 1 ? 'Praėjusi' : `Prieš ${i} sav.`}</span><b>${s.cardio} min · salė ${s.gym} · rytinės ${s.morning}</b></div>`).join('')}</div>
  <div class="card"><h3>Salės progresas</h3><p class="small">Svoris pagrindiniuose salės pratimuose. Kylanti linija = stiprėjantis ir standesnis kūnas.</p>${lifts || '<p class="sub" style="margin-top:10px">Įrašyk svorius salėje – čia matysi, kaip stiprėji.</p>'}</div>
  <div class="card"><h3>Matavimai</h3><p class="small">Kartą per savaitę, rytą, prieš valgį. Centimetrai rodo „tonusą“ geriau nei svarstyklės.</p>
    <div class="fields"><div class="field"><label for="mWaist">Liemuo, cm</label><input id="mWaist" inputmode="decimal"></div><div class="field"><label for="mHips">Klubai, cm</label><input id="mHips" inputmode="decimal"></div><div class="field"><label for="mWeight">Svoris, kg</label><input id="mWeight" inputmode="decimal" placeholder="nebūtina"></div></div>
    <button class="btn soft" style="margin-top:12px" data-act="measureSave">Išsaugoti matavimą</button>${mRows ? `<div style="margin-top:12px">${mRows}</div>` : ''}</div>
  <button class="btn ghost" data-act="cardioAdd" data-date="${k}">+ Įrašyti judėjimą kitai dienai</button>`;
}
function spark(vals) {
  if (vals.length < 2) return '<svg viewBox="0 0 90 34"></svg>';
  const v = vals.slice(-8), mn = Math.min(...v), mx = Math.max(...v), rg = mx - mn || 1;
  const pts = v.map((x, i) => `${(i / (v.length - 1) * 86 + 2).toFixed(1)},${(30 - (x - mn) / rg * 26).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 90 34" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#E94E86" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/* ---------- food ---------- */
const MEAL_NAMES = { breakfast: 'Pusryčiai', lunch: 'Pietūs', snack: 'Užkandis', dinner: 'Vakarienė' };
function foods() { try { return typeof FOODS !== 'undefined' ? FOODS : null; } catch { return null; } }
function meal(k, type) {
  const F = foods(); if (!F?.[type]) return null;
  const i = (wd(k) + Math.floor(diffDays(k, '2026-01-05') / 7) + 10000 + (S.foodOffsets[k + type] || 0)) % F[type].length;
  return F[type][i];
}
function foodHTML() {
  const k = today(), types = Object.keys(MEAL_NAMES);
  const meals = types.map(t => { const m = meal(k, t); return m ? `<div class="meal"><div class="txt"><p class="eyebrow" style="margin:0">${MEAL_NAMES[t]}</p><b>${esc(m[0])}</b></div><button class="swap" data-act="swapFood" data-food="${t}" aria-label="Kitas patiekalas">↻</button></div>` : ''; }).join('');
  const shop = [...new Set(types.flatMap(t => (meal(k, t)?.[1] || '').split('|').filter(Boolean)))];
  return `<div class="top"><div><p class="eyebrow">Be kalorijų skaičiavimo</p><h1>Maistas</h1></div><button class="iconbtn" data-act="settings" aria-label="Nustatymai">${ICON.gear}</button></div>
  <div class="card"><h3>Lėkštės taisyklė</h3><div class="plate"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#F0E4DB" stroke-width="3"/><path d="M50 50 L50 8 A42 42 0 0 1 50 92 Z" fill="#9ED9B6"/><path d="M50 50 L50 92 A42 42 0 0 1 8 50 Z" fill="#F7A6B9"/><path d="M50 50 L8 50 A42 42 0 0 1 50 8 Z" fill="#FFD08A"/></svg>
  <ul><li><i style="background:#9ED9B6"></i>½ daržovės ar vaisiai</li><li><i style="background:#F7A6B9"></i>¼ baltymai – delno dydžio</li><li><i style="background:#FFD08A"></i>¼ grūdai, bulvės, duona</li><li><i style="background:#E6D9D2"></i>+ šaukštas riebalų</li></ul></div>
  <p class="small" style="margin-top:12px">Riebalams mažėti reikia nedidelio deficito, o raumenims – baltymų. Ši lėkštė padaro abu, neskaičiuojant kalorijų.</p></div>
  ${meals ? `<div class="card"><h3>Šiandienos idėjos</h3>${meals}</div><div class="card tip"><h3>Pirkinių sąrašas</h3><p class="sub">${shop.map(esc).join(' · ')}</p></div>` : ''}
  <div class="card"><h3>3 paprastos taisyklės</h3><p class="sub">1. Baltymų kiekviename valgyje.<br>2. Saldūs gėrimai – retai, vanduo – dažnai.<br>3. Nebadauk po treniruotės – valgyk normaliai, tik protingai.</p><p class="small" style="margin-top:10px">Bendro pobūdžio patarimai, neatsižvelgia į alergijas ar sveikatos būklę.</p></div>`;
}

/* ---------- settings ---------- */
function settingsSheet() {
  const dp = (key) => `<div class="daypick" role="group">${DAY_SHORT.map((s, i) => `<button type="button" class="${S.settings[key].includes(i) ? 'on' : ''}" data-act="dayPick" data-key="${key}" data-i="${i}" aria-pressed="${S.settings[key].includes(i)}">${s}</button>`).join('')}</div>`;
  const tg = (key, label, sub) => `<div class="opt"><div><b>${label}</b><small>${sub}</small></div><button type="button" class="toggle" role="switch" aria-checked="${!!S.settings[key]}" data-act="toggle" data-key="${key}" aria-label="${label}"></button></div>`;
  sheet('Nustatymai', `<div class="opt" style="display:block"><b>Salės dienos</b><small>Programa siūlys salę šiomis dienomis (2 per savaitę). Praleidus – pasiūlys kitą dieną.</small>${dp('gymDays')}</div>
  <div class="opt" style="display:block"><b>Ėjimas į darbą</b><small>Kuriomis dienomis eini pėsčiomis.</small>${dp('walkDays')}</div>
  ${tg('sound', 'Garso signalai', 'Pratimo pradžia, 3-2-1, poilsis')}${tg('voice', 'Balsas', 'Angliški pratimų pavadinimai ir komandos')}
  <div class="opt" style="display:block"><b>Duomenys</b><small>Saugomi tik šiame telefone. Kartais pasidaryk kopiją.</small><div class="btnrow" style="margin-top:10px"><button class="btn soft sm" data-act="export">Atsisiųsti kopiją</button><label class="btn soft sm" style="cursor:pointer">Atkurti<input type="file" id="importFile" accept="application/json,.json" hidden></label></div>
  <button class="btn ghost" data-act="reimport" style="justify-content:flex-start;padding:0;margin-top:6px">Dar kartą perkelti istoriją iš senos versijos</button></div>
  <p class="small" style="text-align:center;margin-top:14px">stefit v${VERSION}</p>`);
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-tab]'); if (!b) return;
  if (b.dataset.tab) { S.view = null; S.viewGymDate = null; save(); return setTab(b.dataset.tab); }
  const act = b.dataset.act, k = today();
  switch (act) {
    case 'closeSheet': closeSheet(); break;
    case 'settings': settingsSheet(); break;
    case 'start': startMorning(); break;
    case 'resume': closeSheet(); resumeMorning(); break;
    case 'pause': pauseToggle(); break;
    case 'next': jump(1); break;
    case 'prev': jump(-1); break;
    case 'sound': S.settings.sound = !S.settings.sound; save(); b.textContent = S.settings.sound ? '♪' : '✕'; break;
    case 'quitAsk': quitAsk(); break;
    case 'quitSave': closeSheet(); finishMorning(false); break;
    case 'quitLater': closeSheet(); if (S.active) { S.active.running = false; save(); } clearInterval(timer); unlockScreen(); document.body.classList.remove('playing'); setTab('today'); break;
    case 'quitDiscard': closeSheet(); S.active = null; save(); clearInterval(timer); unlockScreen(); document.body.classList.remove('playing'); setTab('today'); toast('Treniruotė atmesta.'); break;
    case 'gymStart': startGym(); break;
    case 'gymOpen': S.view = 'gym'; S.viewGymDate = null; gymOpen = null; save(); render(); break;
    case 'gymView': S.view = 'gym'; S.viewGymDate = k; gymOpen = null; save(); render(); break;
    case 'gymBack': S.view = null; S.viewGymDate = null; S.rest = null; save(); setTab('today'); break;
    case 'gymSkip': { const d = day(k); d.skipGym = true; delete d.gymPlan; save(); render(); toast('Gerai – šiandien rytinė mankšta namuose.'); break; }
    case 'gymUnskip': delete day(k).skipGym; save(); render(); break;
    case 'gymPlan': { const d = day(k); d.gymPlan = b.dataset.when === 'morning' ? 'morning' : 'evening'; delete d.skipGym; if (d.gym && d.gym.status !== 'done') d.gym.when = d.gymPlan; save(); closeSheet(); render(); toast(d.gymPlan === 'morning' ? 'Salė ryte – rytinės mankštos šiandien nėra.' : 'Salė vakare – ryte trumpas mobilumas.'); break; }
    case 'gymPlanAsk': sheet('Kada eisi į salę?', `<p class="sub">Salė ryte – rytinės mankštos tą dieną nėra. Salė vakare – ryte trumpas mobilumas.</p><div style="margin-top:16px"><button class="btn grad" data-act="gymPlan" data-when="morning">Ryte</button><button class="btn" data-act="gymPlan" data-when="evening">Vakare</button><button class="btn soft" data-act="gymStartNow">Einu dabar</button></div>`); break;
    case 'gymStartNow': closeSheet(); startGym(); break;
    case 'gymToggle': gymOpen = gymOpen === b.dataset.id ? '__none' : b.dataset.id; renderGymKeep(); break;
    case 'gymWarm': { const { rec } = gymRec(); const it = gymItems(rec).find(x => x.id === b.dataset.id); const ex = exRec(rec, it); ex.done = !ex.done; if (ex.done) { const nx = gymItems(rec).find(x => !(rec.ex?.[x.id]?.done || (rec.ex?.[x.id]?.sets || []).filter(s => s.ok).length >= (x.sets || 1))); if (nx) gymOpen = nx.id; } save(); renderGymKeep(b.dataset.id); break; }
    case 'gymCardio': { const { rec } = gymRec(); const it = gymItems(rec).find(x => x.id === b.dataset.id); const ex = exRec(rec, it); const v = num($('#cardioMin')?.value); if (!v || v < 1) { toast('Įrašyk minutes.'); break; } ex.min = Math.round(v); ex.done = !ex.done || true; rec.cardioMin = ex.min; save(); renderGymKeep(); toast(`Įskaityta ${ex.min} min kardio.`); break; }
    case 'setOk': setOk(b.dataset.id, +b.dataset.i); break;
    case 'addSet': { const { rec } = gymRec(); const it = gymItems(rec).find(x => x.id === b.dataset.id); const ex = exRec(rec, it); while (ex.sets.length < it.sets) ex.sets.push({}); ex.sets.push({}); save(); renderGymKeep(); break; }
    case 'restAdd': if (S.rest) { S.rest.until = Math.max(S.rest.until, Date.now()) + 30000; S.rest.beeped = false; renderRest(); } break;
    case 'restStop': S.rest = null; renderRest(); break;
    case 'gymFinish': gymFinish(); break;
    case 'gymSave': { const { rec } = gymRec(); rec.status = 'done'; rec.finished = Date.now(); rec.cardioMin = rec.ex?.cardio?.done ? rec.ex.cardio.min : 0; S.rest = null; S.view = null; save(); closeSheet(); beep('done'); setTab('today'); sheet('Salė atlikta! 💪', `<p class="sub">${esc(GYM[rec.plan].title)} išsaugota. Kitą kartą – ${rec.plan === 'A' ? 'Gym B' : 'Gym A'}. Įrašyti svoriai padės programai pasakyti, kada pridėti.</p><button class="btn" data-act="closeSheet" style="margin-top:16px">Gerai</button>`); break; }
    case 'gymDiscard': if (confirm('Ištrinti šios dienos salės įrašą?')) { const { k: gk } = gymRec(); delete day(gk).gym; S.view = null; S.viewGymDate = null; S.rest = null; save(); closeSheet(); setTab('today'); } break;
    case 'cardioToggle': {
      const d = day(k); d.cardio ||= [];
      const i = d.cardio.findIndex(c => c.src === b.dataset.src);
      if (i >= 0) d.cardio.splice(i, 1); else d.cardio.push({ src: b.dataset.src, min: +b.dataset.min, label: b.dataset.label });
      save(); render(); if (i < 0) toast(`+${b.dataset.min} min judėjimo`); break;
    }
    case 'cardioAdd': sheet('Įrašyti judėjimą', `<div class="fields" style="grid-template-columns:1.4fr 1fr"><div class="field"><label for="cDate">Diena</label><input type="date" id="cDate" value="${b.dataset.date}" max="${k}"></div><div class="field"><label for="cMin">Minutės</label><input id="cMin" inputmode="numeric" value="30"></div></div><div class="field" style="margin-top:8px"><label for="cType">Veikla</label><select id="cType"><option>Spartus ėjimas</option><option>Bėgimas</option><option>Dviratis</option><option>Plaukimas</option><option>Šokiai / grupinė treniruotė</option><option>Kita</option></select></div><p class="small" style="margin-top:8px">Skaičiuok tik vidutinio intensyvumo minutes – kai kvėpuoji dažniau, bet gali kalbėti.</p><button class="btn grad" data-act="cardioSave" style="margin-top:14px">Išsaugoti</button>`); break;
    case 'cardioSave': { const dt = $('#cDate').value, mn = Math.round(num($('#cMin').value) || 0); if (!/^\d{4}-\d\d-\d\d$/.test(dt) || dt > k || mn < 1 || mn > 300) { toast('Patikrink datą ir minutes.'); break; } const d = day(dt); d.cardio ||= []; d.cardio.push({ src: 'other-' + Date.now().toString(36), min: mn, label: $('#cType').value }); save(); closeSheet(); render(); toast(`Įrašyta ${mn} min.`); break; }
    case 'measureSave': { const w = num($('#mWaist').value), h = num($('#mHips').value), kg = num($('#mWeight').value); if (w == null && h == null && kg == null) { toast('Įrašyk bent vieną skaičių.'); break; } S.measures = S.measures.filter(x => x.date !== k); S.measures.push({ date: k, waist: w, hips: h, weight: kg }); save(); render(); toast('Matavimas išsaugotas.'); break; }
    case 'swapFood': S.foodOffsets[k + b.dataset.food] = (S.foodOffsets[k + b.dataset.food] || 0) + 1; save(); render(); break;
    case 'dayPick': { const key = b.dataset.key, i = +b.dataset.i, arr = S.settings[key]; const has = arr.includes(i); if (key === 'gymDays' && !has && arr.length >= 2) arr.shift(); S.settings[key] = has ? arr.filter(x => x !== i) : [...arr, i].sort(); save(); settingsSheet(); render(); break; }
    case 'toggle': S.settings[b.dataset.key] = !S.settings[b.dataset.key]; save(); b.setAttribute('aria-checked', String(!!S.settings[b.dataset.key])); break;
    case 'export': { const a = document.createElement('a'); const url = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' })); a.href = url; a.download = `stefit2-${k}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1500); break; }
    case 'reimport': { const n = importV1(true); closeSheet(); render(); toast(n ? `Perkelta įrašų: ${n}` : 'Naujų įrašų nerasta.'); break; }
  }
});
document.addEventListener('input', e => {
  const t = e.target; if (!t.dataset?.f) return;
  const { rec } = gymRec(); if (!rec) return;
  const it = gymItems(rec).find(x => x.id === t.dataset.id); const ex = exRec(rec, it);
  const s = (ex.sets[+t.dataset.i] ||= {}); s[t.dataset.f] = t.value.trim(); ex.name = it.name; save();
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset?.act === 'alt') {
    const { rec } = gymRec(); const it = GYM[rec.plan].items.find(x => x.id === t.dataset.id);
    const ex = exRec(rec, it); ex.name = t.value;
    if ((ex.sets || []).some(s => s.ok)) toast('Pakeista. Jau atliktos serijos liko įrašytos.');
    save(); renderGymKeep(); return;
  }
  if (t.id === 'importFile' && t.files?.[0]) {
    try {
      const x = JSON.parse(await t.files[0].text());
      if (!x || x.v !== 1 || typeof x.days !== 'object') throw new Error();
      if (!confirm('Pakeisti dabartinius duomenis šia kopija?')) return;
      S = { ...defaults(), ...x, settings: { ...defaults().settings, ...(x.settings || {}) }, active: null }; save(); closeSheet(); render(); toast('Duomenys atkurti.');
    } catch { toast('Netinkamas kopijos failas.'); }
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { if (S.active?.running && !S.active.pausedAt) lockScreen(); if (S.rest) renderRest(); }
  else save();
});

/* ---------- boot ---------- */
function boot() {
  const n = importV1();
  if (S.active && S.active.date !== today()) S.active = null;
  if (S.active?.running) { S.active.running = false; if (!S.active.pausedAt) S.active.pausedAt = Date.now(); }
  if (S.view === 'gym' && !peek(today()).gym) { S.view = null; S.viewGymDate = null; }
  save(); render();
  if (n) toast(`Perkelta istorija iš senos versijos (${n} įrašai).`, 3500);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).then(reg => {
      const imgs = Object.values(MEDIA).flatMap(x => x.images || []).filter(u => /^\.\//.test(u)).map(asset);
      const send = () => (reg.active || navigator.serviceWorker.controller)?.postMessage({ type: 'cache', urls: [...new Set(imgs)] });
      navigator.serviceWorker.addEventListener('controllerchange', send);
      if (reg.active) send(); else navigator.serviceWorker.ready.then(send);
    }).catch(() => {});
  }
  window.STEFIT2 = { S: () => S, timeline, morningPlan, buildSession, gymStatus, advise, weekStats, importV1, version: VERSION };
}
boot();
})();
