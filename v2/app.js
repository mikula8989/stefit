/* stefit v2 – glutes, fat loss, toned & fit.
   Home: timed, built every time from the last 7 days (plan.js). Gym: no stopwatch, set log + optional rest timer.
   Data lives under "stefit2"; v1 history ("stefit.app.v1") is copied once, never modified. */
(() => {
'use strict';
const VERSION = '4.2.1';
const PL = window.StefitPlan, timeline = PL.timeline;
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
const defaults = () => ({ v: 1, start: today(), settings: { sound: true, voice: true },
  ex: { home: {}, gymOff: {}, gymPick: {} }, notes: {},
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
  // complexes: two movements joined, the whole body works
  'Reverse Lunge to Overhead Press': { cue: 'Hanteliai prie pečių. Ženk atgal į įtūpstą, atsistok ir iškart išspausk hantelius virš galvos. Kojas keisk pakaitomis. Šonkauliai žemyn.', en: 'Step back and lunge. Stand up and press overhead.', inc: 1 },
  'Squat to Overhead Press': { cue: 'Hanteliai prie pečių. Pritūpk, o stodamasi vienu judesiu išspausk hantelius virš galvos. Juosmens neriesk.', en: 'Squat down. Drive up and press overhead.', inc: 1 },
  'Romanian Deadlift to Row': { cue: 'Dubenį atgal, hanteliai slenka palei kojas. Apačioje nugara tiesi: pritrauk hantelius prie šonkaulių, nuleisk ir atsitiesk suspausdama sėdmenis.', en: 'Hinge, row, lower, then stand and squeeze.', inc: 1 },
  'Walkout to Push-up': { cue: 'Pasilenk, rankomis nueik į lentą, padaryk atsispaudimą (gali nuo kelių), grįžk rankomis prie pėdų ir atsistok.', en: 'Walk your hands out. Push up. Walk back and stand.' },
  'Renegade Row': { cue: 'Aukšta lenta, delnai ant hantelių, pėdos plačiai. Pakaitomis trauk hantelį prie klubo, dubuo nejuda. Lengviau – nuo kelių.', en: 'Plank. Row one side, then the other. Keep hips still.', inc: 1 },
  'Glute Bridge with Floor Press': { cue: 'Gulėdama pakelk dubenį ir laikyk. Viršuje spausk hantelius nuo krūtinės aukštyn, alkūnės lėtai žemyn iki grindų.', en: 'Hold your hips high. Press the weights up.', inc: 1 },
  'Lunge with Rotation': { cue: 'Vieną hantelį laikyk prie krūtinės. Ženk pirmyn į įtūpstą ir pasuk krūtinę priekinės kojos pusėn. Grįžk ir keisk koją.', en: 'Lunge forward and rotate over your front leg.', inc: 1 },
  'Lateral Lunge to Curl': { cue: 'Plačiai ženk į šoną ir sėsk ant tos kojos, kita tiesi. Grįždama į vidurį sulenk rankas su hanteliais. Keisk puses.', en: 'Step wide and sit. Return and curl.', inc: 1 },
  // heart rate
  'Jump Squats': { cue: 'Negiliai pritūpk ir pašok. Nusileisk tyliai ant visos pėdos, keliai minkšti. Be šuolio: greiti pritūpimai pasistiebiant.', en: 'Squat and jump. Land softly.' },
  'Skater Jumps': { cue: 'Šok į šoną nuo vienos kojos ant kitos, kaip čiuožėja. Nusileisk minkštai. Be šuolio: platūs žingsniai į šonus.', en: 'Leap side to side. Land softly.' },
  'Jumping Jacks': { cue: 'Šuoliu kojos plačiai, rankos virš galvos, ir atgal. Be šuolio: kojas statyk į šoną po vieną.', en: 'Arms and legs out, and back.' },
  'Mountain Climbers': { cue: 'Aukšta lenta, pečiai virš delnų. Greitai trauk kelius prie krūtinės pakaitomis, dubuo žemai.', en: 'Drive your knees in, fast.' },
  'Low-Impact Burpees': { cue: 'Delnai ant grindų, kojomis ženk atgal į lentą, grįžk, atsistok ir pasistiebk rankas aukštyn. Be šuolio.', en: 'Hands down, step back, step in, stand and reach.' },
  'Lateral Steps with Reach': { cue: 'Greitai ženk į šoną ir siek ranka aukštyn, tada į kitą pusę. Keliai minkšti, tempas greitas.', en: 'Quick steps side to side. Reach up.' },
  // core from every side
  'Plank Shoulder Taps': { cue: 'Aukšta lenta, pėdos plačiai. Pakaitomis paliesk priešingą petį, dubuo nejuda. Lengviau – nuo kelių.', en: 'High plank. Tap opposite shoulders.' },
  'Hollow Hold': { cue: 'Gulėdama prispausk juosmenį prie grindų, pakelk pečius ir kojas. Lengviau – keliai sulenkti. Jei juosmuo atsikelia, kojas kelk aukščiau.', en: 'Lower back down. Lift shoulders and legs, and hold.' },
  'Side Plank Hip Lifts': { cue: 'Šoninė lenta ant dilbio. Lėtai nuleisk dubenį ir vėl pakelk aukštai. Lengviau – nuo kelių. Po signalo kita pusė.', en: 'Side plank. Lower your hips and lift.' },
  'Russian Twist': { cue: 'Sėdėdama palink atgal tiesia nugara. Hantelį lėtai vesk nuo vieno šono prie kito, sukasi krūtinė, ne tik rankos. Kulnai gali likti ant žemės.', en: 'Lean back. Rotate your chest side to side.', inc: 1 },
  'Superman Hold': { cue: 'Gulėdama ant pilvo švelniai pakelk rankas, krūtinę ir kojas. Ištįsk į ilgį, kaklas ilgas. Nesiek kilti kuo aukščiau.', en: 'Lift arms, chest and legs. Reach long and hold.' },
  'Prone Back Extension': { cue: 'Gulėdama ant pilvo, rankos prie šonų. Lėtai pakelk krūtinę, 1 s palaikyk ir nuleisk. Pėdos ant grindų.', en: 'Lift your chest slowly. Lower with control.' },
  'Fire Hydrant': { cue: 'Keturpėsčia, kelis sulenktas. Kelk koją į šoną, dubuo lieka tiesiai. Viršuje 1 s palaikyk. Po signalo kita koja.', en: 'Lift your knee out to the side. Keep hips level.' },
  'Clamshell': { cue: 'Gulėk ant šono, keliai sulenkti, pėdos kartu. Atverk viršutinį kelį, dubens nesuk atgal. Po signalo kita pusė.', en: 'Feet together. Open your top knee.' },
  'Side-Lying Leg Raise': { cue: 'Gulėk ant šono, viršutinė koja tiesi, pirštai pirmyn. Kelk ir lėtai leisk, dubuo nejuda. Po signalo kita pusė.', en: 'Lift your top leg. Lower slowly.' },
  'Seated Straight-Leg Lift': { cue: 'Sėdėk tiesiai, kojos ištiestos, delnai ant grindų. Pakelk tiesią koją kelis centimetrus, lėtai nuleisk. Kojas keisk.', en: 'Sit tall. Lift one straight leg at a time.' },
  'Knee-Supported Copenhagen Plank': { cue: 'Šoninė lenta, viršutinės kojos kelis ant kėdės ar sofos. Pakelk dubenį ir laikyk, dirba vidinė šlaunų pusė. Jei skauda kirkšnį ar kelį, praleisk.', en: 'Top knee on the chair. Lift your hips and hold.' },
  // free zone
  'Box Jumps': { cue: 'Žema, stabili dėžė. Užšok minkštai ant visų pėdų, atsistok tiesiai ir NULIPK, nenušok. Be šuolio: greiti užlipimai.', en: 'Jump up softly. Stand tall. Step down.' },
  'Box Step-overs': { cue: 'Užlipk ant dėžės ir nulipk kitoje pusėje, tada atgal. Tempas greitas, visa pėda ant dėžės.', en: 'Step up and over. Keep moving.' },
  'Kettlebell Swings': { cue: 'Gira tarp kojų, dubenį atgal, nugara tiesi. Staigiai atsitiesk suspausdama sėdmenis, gira pati pakyla iki krūtinės. Rankomis nekelk.', en: 'Hinge back, then snap your hips forward.', inc: 2 },
  'Incline Push-ups': { cue: 'Delnai ant suoliuko krašto, kūnas tiesus. Krūtinę leisk prie suoliuko ir atsistumk.', en: 'Hands on the bench. Lower and push.' },
  'Farmer Carry': { cue: 'Sunkesni hanteliai ar giros prie šonų. Eik mažais žingsniais tiesi, pečiai žemyn, pilvas įtemptas. Nėra vietos – žygiuok vietoje.', en: 'Heavy weights at your sides. Walk tall.', inc: 2 },
  'Greitai': { cue: 'Toks tempas, kad kalbėti būtų sunku: didesnis greitis, įkalnė ar pasipriešinimas.', en: 'Fast. Push the pace.' },
  'Lėtai': { cue: 'Atsikvėpk, bet nesustok.', en: 'Easy. Catch your breath.' },
  // not in the programme until ticked in "Pratimai"
  'Supported Cossack Squats': { cue: 'Laikykis atramos, kojos plačiai. Leiskis ant vienos kojos, kita lieka tiesi. Kulnas ant žemės. Kojas keisk pakaitomis.', en: 'Shift to one side and sit down. Keep the other leg straight.' },
  'Bodyweight Good Mornings': { cue: 'Rankos prie galvos, keliai minkšti. Dubenį stumk atgal, nugara tiesi, ir atsitiesk suspausdama sėdmenis.', en: 'Push your hips back. Squeeze your glutes to stand.' },
  '90/90 Hip Switches': { cue: 'Sėdėdama atsiremk rankomis už savęs. Abu kelius lėtai versk iš vienos pusės į kitą.', en: 'Let both knees fall from side to side.' },
  'Arm Circles': { cue: 'Rankos į šonus. Lėti ratai pirmyn, po pusės laiko – atgal.', en: 'Slow circles forward, then backward.' },
  'Calf Stretch': { cue: 'Rankos į sieną, galinė koja tiesi, kulnas ant žemės. Palink pirmyn. Po signalo kita koja.', en: 'Back heel down. Lean toward the wall.' },
  'Standing Side Bend': { cue: 'Rankos virš galvos, lenkis į šoną, klubai vietoje. Po signalo kita pusė.', en: 'Reach up and bend to one side.' },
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
  'Supported Single-Leg RDL': { cue: 'Laikykis atramos, lenkis per klubą, laisvą koją tiesk atgal. Dubuo tiesus. Po pusės – kita koja.', en: 'Hinge forward. Reach your free leg back.', inc: 1 },
  'Dumbbell Step-ups': { cue: 'Neaukšta pakyla. Užlipk per visą priekinę pėdą, nesistumk galine koja, lėtai nulipk. Kojas keisk.', en: 'Step up through your whole foot. Lower slowly.', inc: 1 },
  'Seated Cable Row': { cue: 'Trauk alkūnes atgal, mentės kartu, neįsiūbuok.', inc: 5 },
  'Chest-Supported Dumbbell Row': { cue: 'Krūtine ant įstrižo suolo, trauk hantelius link šonkaulių.', inc: 1 },
  'Single-Arm Dumbbell Row': { cue: 'Atsiremk ranka į suolą ar kėdę, nugara tiesi. Trauk hantelį link klubo, nesuk liemens. Po signalo kita ranka.', en: 'Pull the weight to your hip.', inc: 1 },
  'Machine Shoulder Press': { cue: 'Spausk aukštyn nesiriečiant per juosmenį.', inc: 2.5 },
  'Seated Dumbbell Shoulder Press': { cue: 'Sėdėk su atlošu, hantelius spausk virš galvos.', en: 'Press the weights overhead.', inc: 1 },
  'Captain’s Chair Knee Raises': { cue: 'Dilbiai ant atramų, nugara prie atlošo. Kelk sulenktus kelius, pabaigoje užriesk dubenį. Nesiūbuok.' },
  'Lying Knee Raises': { cue: 'Gulėdama kelk sulenktus kelius, juosmuo prie grindų.', en: 'Lift your knees. Lower back down.' },
  'Kardio po salės': { cue: 'Bėgtakis įkalne (ėjimas, 8–12 %), elipsinis ar dviratis. Vidutinis tempas: kvėpuoji dažniau, bet gali kalbėti.' }
};
const info = n => INFO[n] || {};

/* ---------- gym programmes ---------- */
// kind: warm (✓ only) | lift (kg × reps) | body (reps only) | cardio (minutes)
const lift = (id, name, sets, lo, hi, o = {}) => ({ id, name, sets, lo, hi, kind: 'lift', rest: 75, ...o });
// Gym = machines and equipment only, nothing on a mat (mat work is for home).
// First the machines, one after another. Then the free zone: everything in one place, timed rounds.
const COOL = 'Lėtas ėjimas ir tempimas';
const station = (id, name, alts) => ({ id, name, kind: 'station', alts });
const ZONE_REST = 20, INTERVALS = { rounds: 7, rest: 0, roundRest: 0, items: [{ name: 'Greitai', sec: 60 }, { name: 'Lėtai', sec: 60 }] };
const GYM = {
  A: { title: 'Gym A', focus: 'Kojos · nugara · krūtinė', extra: 'zona su dėže ir gira', items: [
    { id: 'warm', name: 'Stationary Bike / Elliptical', kind: 'warm', note: '5 min lengvai' },
    lift('press', 'Leg Press', 3, 10, 12, { rest: 90, alts: ['Hack Squat'] }),
    lift('pull', 'Assisted Pull-ups', 3, 8, 12, { rest: 75, alts: ['Lat Pulldown', 'Single-Arm Cable Pulldown'] }),
    lift('curl', 'Seated Leg Curl', 2, 12, 15, { rest: 60, alts: ['Lying Leg Curl'] }),
    lift('chest', 'Machine Chest Press', 2, 10, 12, { rest: 60, alts: ['Dumbbell Bench Press'] }),
    station('z1', 'Box Jumps', ['Box Step-overs', 'Jump Squats', 'Skater Jumps']),
    station('z2', 'Kettlebell Swings', ['Romanian Deadlift to Row']),
    station('z3', 'Squat to Overhead Press', ['Reverse Lunge to Overhead Press']),
    station('z4', 'Renegade Row', ['Plank Shoulder Taps', 'Mountain Climbers']),
    { id: 'cool', name: COOL, kind: 'warm', note: '5 min ramiai, tada šlaunys, klubai ir krūtinė' }
  ]},
  B: { title: 'Gym B', focus: 'Kojos · nugara · klubai', extra: 'zona su dėže ir hanteliais', items: [
    { id: 'warm', name: 'Stationary Bike / Elliptical', kind: 'warm', note: '5 min lengvai' },
    lift('rdl', 'Dumbbell Romanian Deadlift', 3, 10, 12, { rest: 90, alts: ['Cable Pull-through', 'Supported Single-Leg RDL'] }),
    lift('row', 'Seated Cable Row', 3, 10, 12, { rest: 60, alts: ['Chest-Supported Dumbbell Row', 'Single-Arm Dumbbell Row'] }),
    lift('abd', 'Hip Abduction Machine', 3, 15, 20, { rest: 60, alts: ['Cable Hip Abduction'] }),
    station('z1', 'Dumbbell Step-ups', ['Box Step-overs', 'Box Jumps']),
    station('z2', 'Reverse Lunge to Overhead Press', ['Squat to Overhead Press', 'Lunge with Rotation']),
    station('z3', 'Incline Push-ups', ['Push-ups', 'Walkout to Push-up']),
    station('z4', 'Farmer Carry', ['Russian Twist', 'Side Plank Hip Lifts']),
    { id: 'cool', name: COOL, kind: 'warm', note: '5 min ramiai, tada šlaunys, klubai ir nugara' }
  ]}
};
const BODYWEIGHT = new Set(['Glute Bridge', 'Push-ups', 'Reverse Crunch', 'Lying Knee Raises', 'Captain’s Chair Knee Raises', 'Wall Bar Knee Raises']);

const GYM_NAMES = new Set([...Object.values(GYM).flatMap(p => p.items.filter(i => i.kind === 'lift').flatMap(i => [i.name, ...(i.alts || [])])), 'Dumbbell Step-ups', 'Step-ups', 'Goblet Squat', 'Machine Shoulder Press', 'Seated Dumbbell Shoulder Press', 'Pallof Press', 'Cable Crunch', 'Captain’s Chair Knee Raises', 'Wall Bar Knee Raises', 'Supported Split Squat', 'Dumbbell Reverse Lunges']);
const ZONE_NAMES = [...PL.ZONE.map(i => i.name), ...PL.HOME.filter(g => ['complex', 'pulse'].includes(g.id)).flatMap(g => g.items.map(i => i.name)), 'Dumbbell Step-ups', 'Goblet Squat', 'Push-ups', 'Plank Shoulder Taps', 'Russian Twist', 'Side Plank Hip Lifts'];
const ONE_SIDED = new Set(['Step-ups', 'Dumbbell Step-ups', 'Supported Split Squat', 'Dumbbell Reverse Lunges', 'Supported Single-Leg RDL', 'Pallof Press', 'Cable Hip Abduction', 'Single-Arm Cable Pulldown', 'Single-Arm Dumbbell Row']);

/* ---------- which exercises are in the programme ---------- */
const homeOn = n => S.ex.home[n] ?? !PL.ITEM[n]?.extra;
const isLift = it => it.kind === 'lift' || it.kind === 'body', isStation = it => it.kind === 'station';
const slotKey = (p, it) => p + ':' + it.id;
const slotOn = (p, it) => !S.ex.gymOff[slotKey(p, it)];
function slotName(p, it) { const n = S.ex.gymPick[slotKey(p, it)]; return n && (isStation(it) ? ZONE_NAMES.includes(n) : GYM_NAMES.has(n)) ? n : it.name; }
// What can replace a gym exercise: its own alternatives first, then others for the same muscles that this workout does not use yet.
function slotOptions(p, it) {
  if (!isLift(it) && !isStation(it)) return [it.name];
  const own = [it.name, ...(it.alts || [])], busy = new Set(GYM[p].items.filter(x => x !== it && x.id !== it.id).map(x => slotName(p, x)));
  const more = isStation(it) ? ZONE_NAMES.filter(n => !own.includes(n)) : [...GYM_NAMES].filter(n => !own.includes(n) && PL.mainTag(n) && PL.mainTag(n) === PL.mainTag(it.name));
  return [...own, ...more].filter(n => !busy.has(n));
}
const stationsOf = T => (T.blocks || (T.circuit ? [T.circuit] : [])).flatMap(c => c.items);
const exercisesOf = T => [...new Set([...(T.warm || []), ...(T.flow || []), ...stationsOf(T), ...(T.cool || [])].map(b => b.name))];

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

/* ---------- schedule: no weekdays, only what was done ---------- */
const gymDone = k => peek(k).gym?.status === 'done';
function lastGymBefore(k) { return Object.keys(S.days).filter(x => x < k && gymDone(x)).sort().pop() || null; }
function nextPlan(k) {
  const d = peek(k); if (d.gym) return d.gym.plan;
  const last = lastGymBefore(k);
  return last ? (S.days[last].gym.plan === 'A' ? 'B' : 'A') : 'A';
}
function gymSets(g) {
  const out = {};
  for (const [id, e] of Object.entries(g.ex || {})) { const n = (e.sets || []).filter(s => s.ok).length; const name = e.name || GYM[g.plan]?.items.find(i => i.id === id)?.name; if (n && name) out[name] = (out[name] || 0) + n; for (const [z, c] of Object.entries(e.zone || {})) out[z] = (out[z] || 0) + c; }
  // A visit saved without any ticked sets still happened: count the plan.
  if (!Object.keys(out).length && g.status === 'done') for (const it of GYM[g.plan].items) if (isLift(it) || isStation(it)) out[slotName(g.plan, it)] = it.sets || 3;
  return out;
}
function history(k) {
  const out = [];
  for (let i = 0; i <= 20; i++) {
    const x = addDays(k, -i), d = peek(x);
    if (d.gym) { const sets = gymSets(d.gym); if (Object.keys(sets).length) out.push({ date: x, kind: 'gym', sets }); }
    if (d.morning?.done) out.push({ date: x, kind: 'home', type: PL.kindOf(d.morning.tpl), sets: d.morning.sets || PL.oldSets(d.morning.tpl, d.morning.done !== true), yoga: d.morning.yoga });
  }
  return out;
}
function homePlan(k = today()) {
  if (S.active?.date === k && S.active.plan && !S.active.gym) return S.active.plan;
  return PL.build({ date: k, history: history(k).filter(e => !(e.date === k && e.kind === 'home')), active: homeOn, prio: S.prio, gymLater: !!peek(k).gymLater, noJump: !!peek(k).noJump, gymPlan: nextPlan(k) });
}

/* ---------- weekly goals ---------- */
function cardioGoal(k = today()) {
  const w = Math.floor(Math.max(0, diffDays(k, S.start)) / 7);
  return w < 2 ? 90 : w < 4 ? 150 : 200;
}
function dayCardio(k) {
  const d = peek(k);
  return (d.cardio || []).reduce((t, c) => t + (c.min || 0), 0) + (d.morning?.cardioMin || 0) + (d.gym?.status === 'done' ? (d.gym.cardioMin || 0) : 0);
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
function last7(k = today()) {
  let cardio = 0, gym = 0, morning = 0;
  for (let i = 0; i < 7; i++) { const x = addDays(k, -i); cardio += dayCardio(x); if (gymDone(x)) gym++; if (peek(x).morning?.done) morning++; }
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
// New artwork is found by file name; until a picture is there, a text card is shown.
const slug = n => n.toLowerCase().replace(/[’']/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const OLD_ART = { 'Supported Cossack Squats': 'generated/supported-cossack-squats', 'Bodyweight Good Mornings': 'v12/bodyweight-good-morning-peak', '90/90 Hip Switches': 'v12/90-90-switch-peak', 'Arm Circles': 'generated/arm-circles', 'Calf Stretch': 'generated/calf-stretch', 'Standing Side Bend': 'v12/standing-side-bend-main' };
for (const name of Object.keys(PL.ITEM)) if (!MEDIA[name] && !PL.ITEM[name].yoga) MEDIA[name] = { images: [OLD_ART[name] ? './assets/exercises/' + OLD_ART[name] + '.webp' : './assets/anatomy/' + slug(name) + '.webp'] };
MEDIA['Greitai'] = MEDIA['Lėtai'] = MEDIA[COOL] = MEDIA['Kardio po salės'];
const POSE_ART = { catcow: 12, thread: 16, adductor: 33, downward: 23, puppy: 28, 'figure-four': 19, 'open-book': 24, 'half-split': 45 };
const poseSrc = id => './assets/anatomy/' + (POSE_ART[id] || 'yoga-' + id) + '.webp';
for (const p of PL.YOGA.phases) if (p.kind === 'peak') MEDIA[PL.yogaName(p)] = { images: [poseSrc(p.segs.find(g => !PL.YOGA.base.includes(g.pose)).pose)] };

const sideLt = n => n.replace(' — Left', ' · kairė').replace(' — Right', ' · dešinė');
const noImage = name => `<div class="noimg"><div>${ICON.spark}<b>${esc(name)}</b><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(name.replace(/^Yoga – /, 'yoga ') + (/yoga/i.test(name) ? '' : ' exercise how to'))}" target="_blank" rel="noopener noreferrer">Žiūrėti pavyzdį ↗</a></div></div>`;
const missing = new Set();
function media(name, compact = false, pose = null) {
  const list = (pose ? [poseSrc(pose)] : MEDIA[name]?.images || []).filter(u => !missing.has(u));
  if (!list.length) return noImage(name);
  return `<div class="media${compact ? ' compact' : ''}" data-name="${esc(name)}"><button type="button" class="pose" aria-label="Padidinti – ${esc(name)}"><img src="${esc(asset(list[0]))}" data-src="${esc(list[0])}" data-next="${esc(list[1] || '')}" alt="${esc(name)}" decoding="async"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button></div>`;
}
document.addEventListener('error', e => {
  const img = e.target; if (img?.tagName !== 'IMG') return;
  if (img.dataset.src && navigator.onLine) missing.add(img.dataset.src);
  if (img.dataset.next) { img.src = asset(img.dataset.next); img.dataset.src = img.dataset.next; img.dataset.next = ''; return; }
  const box = img.closest('.media'); if (box) box.outerHTML = noImage(box.dataset.name); else img.remove();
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
  const wide = !id && img.naturalWidth > img.naturalHeight * 1.9;
  if (matchMedia('(orientation: portrait)').matches &&
      (wide || [1,7,8,9,10,11,12,15,16,24,26,31,33,41,42,48,61,66,67,71,77,81].includes(id))) {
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
    const P = { tick: [[740, 0, .08]], go: [[660, 0, .12], [990, .16, .18]], rest: [[520, 0, .2]], yoga: [[440, 0, .25]], side: [[880, 0, .1], [880, .16, .1]], done: [[880, 0, .14], [1046, .18, .14], [1318, .36, .24]] }[kind] || [[800, 0, .12]];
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
  $('#app').innerHTML = tab === 'today' ? todayHTML() : tab === 'ex' ? exHTML() : tab === 'progress' ? progressHTML() : foodHTML();
}

/* ---------- today ---------- */
function ringsHTML(st) {
  const R = [[46, Math.min(1, st.cardio / st.goal), '#FF6F61'], [34, Math.min(1, st.gym / 2), '#8E4A8E'], [22, Math.min(1, st.morning / 5), '#21A97F']];
  const circles = R.map(([r, p, c]) => { const L = 2 * Math.PI * r; return `<circle class="ring-bg" cx="56" cy="56" r="${r}" stroke-width="10"/><circle cx="56" cy="56" r="${r}" stroke="${c}" stroke-width="10" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - p)}"/>`; }).join('');
  return `<div class="card"><h3>Paskutinės 7 dienos</h3><div class="rings"><svg viewBox="0 0 112 112" aria-hidden="true">${circles}</svg><div class="ring-legend">
    <div><i style="background:#FF6F61"></i><b>Judėjimas</b><span>${st.cardio}/${st.goal} min</span></div>
    <div><i style="background:#8E4A8E"></i><b>Salė</b><span>${st.gym}/2</span></div>
    <div><i style="background:#21A97F"></i><b>Namie</b><span>${st.morning}/5</span></div></div></div></div>`;
}
function greeting() { return 'Labas, Juste'; }
function todayHTML() {
  const k = today(), st = last7(k);
  return `<div class="top"><div><p class="eyebrow">${esc(DAY_NAME[wd(k)])}, ${esc(fmtDate(k))}</p><h1>${greeting()}</h1></div><button class="iconbtn" data-act="settings" aria-label="Nustatymai">${ICON.gear}</button></div>
  ${resumeHTML()}${homeHTML(k)}${gymCardHTML(k)}${balanceHTML(k)}${ringsHTML(st)}${moveHTML(k, st)}${tipHTML(k)}`;
}
function resumeHTML() {
  const a = S.active; if (!a || a.running) return '';
  const T = timeline(a.plan), el = elapsed(a);
  return `<div class="card resume"><p class="eyebrow" style="color:rgba(255,255,255,.7)">Nebaigta treniruotė</p><h2>${esc(a.plan.title)}</h2><p class="sub">Liko ${clock(T.total - el)}</p><div class="btnrow" style="margin-top:14px"><button class="btn white" data-act="resume">Tęsti</button><button class="btn ghost" style="color:#fff" data-act="quitAsk">Baigti</button></div></div>`;
}
let homeOpen = false;
function homeHTML(k) {
  const m = peek(k).morning;
  if (S.active) return '';
  if (m?.done) return `<div class="hero"><p class="eyebrow">Namie</p><h2>${esc(m.title || 'Treniruotė namie')}</h2><div class="done-badge" style="margin-top:14px">✓ ${m.done === true ? 'Atlikta' : 'Dalinai atlikta'} · ${mins(m.sec || 0)} min</div>${m.done !== true ? `<button class="btn ghost" data-act="start">Pakartoti nuo pradžių</button>` : '<p class="sub" style="margin-top:12px">Kita treniruotė bus sudaryta rytoj pagal tai, ką padarei.</p>'}</div>`;
  const T = homePlan(k), tl = timeline(T), names = exercisesOf(T), later = !!peek(k).gymLater, noJump = !!peek(k).noJump;
  const rounds = T.blocks ? `${T.blocks.length} blokai po ${T.blocks[0].rounds} ratus` : T.circuit ? `${T.circuit.rounds} ratai` : '';
  const info = [`${mins(tl.total)} min`, rounds, T.yoga ? (T.type === 'YOGA' ? `${T.yoga.segs.length} pozos` : 'joga') : ''].filter(Boolean).join(' · ');
  // Short on purpose: both start buttons have to fit on the first screen. The rest opens on tap.
  return `<div class="hero slim"><p class="eyebrow">Namie</p><h2>${esc(T.title)}</h2><p class="sub">${esc(info)}</p>
    <button class="btn white" data-act="start">▶ Namie</button>
    <button class="more" data-act="homeMore" aria-expanded="${homeOpen}">Pratimai ir pasirinkimai<i aria-hidden="true">${homeOpen ? '▴' : '▾'}</i></button>
    <div class="more-in"${homeOpen ? '' : ' hidden'}><p class="sub">${esc(T.why)}</p>
    <div class="preview">${(T.type === 'YOGA' ? T.yoga.flow : [...new Set([...stationsOf(T).map(b => b.name), ...names])]).map(n => `<span class="chip">${esc(n)}</span>`).join('')}</div>
    ${peek(k).gym ? '' : `<button class="later" role="switch" aria-checked="${later}" data-act="gymLater"><span>Šiandien dar eisiu į salę</span><i class="toggle" aria-hidden="true"></i></button>`}
    ${T.jumps || noJump ? `<button class="later" role="switch" aria-checked="${noJump}" data-act="noJump"><span>Šiandien be šuolių</span><i class="toggle" aria-hidden="true"></i></button>` : ''}</div></div>`;
}
function gymCardHTML(k) {
  const d = peek(k), plan = nextPlan(k), P = GYM[plan], n = last7(k).gym, lastK = lastGymBefore(k), ago = lastK ? diffDays(k, lastK) : null;
  let body;
  if (d.gym?.status === 'done') body = `<h2>✓ ${esc(P.title)} atlikta</h2><p class="sub">${esc(P.focus)}. Rytoj kojos ilsisi, treniruotė namie prie to prisitaikys.</p><div class="btnrow"><button class="btn soft" data-act="gymView">Peržiūrėti</button></div>`;
  else if (d.gym) body = `<h2>${esc(P.title)} vyksta</h2><p class="sub">${esc(P.focus)} · ${esc(P.extra)}</p><div class="btnrow"><button class="btn grad" data-act="gymOpen">Tęsti salę</button></div>`;
  else {
    const hint = ago === 1 ? 'Salėje buvai vakar, šiandien geriau namie.' : n >= 2 ? `Per 7 dienas jau ${n} kartai, tikslas pasiektas.` : ago == null ? '' : `Paskutinį kartą prieš ${ago} d., per 7 dienas ${n} iš 2.`;
    body = `<h2>${esc(P.title)}</h2><p class="sub">${esc(P.focus)} · ~50 min</p>${hint ? `<p class="small">${esc(hint)}</p>` : ''}<div class="btnrow"><button class="btn grad" data-act="gymStart">▶ Salė</button></div>`;
  }
  return `<div class="card gymcard slim"><span class="tag">SALĖ</span>${body}</div>`;
}
/* ---------- priorities ---------- */
// The next 7 days with these priorities, if she goes to the gym on the same weekdays as last week.
function projectWeek(k) {
  const h = history(k).filter(e => !(e.date === k && e.kind === 'home')), days = [], sum = {}; let plan = nextPlan(k), yogaSec = 0;
  for (let i = 0; i < 7; i++) {
    const date = addDays(k, i), gymNow = i ? !!peek(addDays(date, -7)).gym : !!peek(k).gym; let sets, type = 'GYM';
    if (gymNow) {
      sets = h.find(e => e.date === date && e.kind === 'gym')?.sets;
      if (!sets) { sets = {}; for (const it of GYM[plan].items) if (slotOn(plan, it) && (isLift(it) || isStation(it))) sets[slotName(plan, it)] = it.sets || zoneRounds(); h.push({ date, kind: 'gym', sets }); plan = plan === 'A' ? 'B' : 'A'; }
    } else {
      const T = PL.build({ date, history: h, active: homeOn, prio: S.prio }); type = T.type; sets = {};
      for (const p of timeline(T).ph) if (p.kind === 'work') { const n = p.yoga ? 'Yoga' : p.ex; sets[n] = (sets[n] || 0) + 1; if (p.yoga || PL.mainTag(p.ex) === 'mobility') yogaSec += p.dur; }
      h.push({ date, kind: 'home', type, sets, yoga: T.yoga?.ids });
    }
    for (const [t, v] of Object.entries(PL.tagSets(sets))) sum[t] = (sum[t] || 0) + v;
    days.push({ date, type });
  }
  return { days, sum, yogaMin: Math.round(yogaSec / 60) };
}
const DAY_KIND = { GYM: 'Salė', HIT: 'Pulsas', CORE: 'Core', YOGA: 'Joga', PRE: 'Joga' };
const prioText = () => { const lv = PL.levels(S.prio), on = PL.PRIO.filter(x => lv[x.id]); return on.length ? on.map(x => `${x.label} ${{ '-2': 'min', '-1': '↓', 1: '↑', 2: 'max' }[lv[x.id]]}`).join(' · ') : 'Visos sritys po lygiai'; };
function prioSheet() {
  const w = projectWeek(today()), lv = S.prio || {};
  const rows = PL.PRIO.map(x => {
    const n = Math.round(x.groups.reduce((a, g) => a + (w.sum[g] || 0), 0)), what = x.id === 'yoga' ? `~${w.yogaMin} min` : x.id === 'sweat' ? `~${n} min` : `~${n} ser.`;
    return `<div class="prio"><div class="prio-h"><b>${x.label}</b><small>${what} per sav.</small></div><div class="seg" role="group" aria-label="${x.label}">${[[-2, 'Min'], [-1, 'Mažiau'], [0, 'Vid.'], [1, 'Daugiau'], [2, 'Max']].map(([v, t]) => `<button type="button" class="${(lv[x.id] || 0) === v ? 'on' : ''}" aria-pressed="${(lv[x.id] || 0) === v}" data-act="prioSet" data-id="${x.id}" data-v="${v}">${t}</button>`).join('')}</div></div>`;
  }).join('');
  const y = $('#sheet').hidden ? 0 : $('#sheetBody').scrollTop, names = ['Pr', 'An', 'Tr', 'Kt', 'Pn', 'Št', 'Sk'];
  sheet('Prioritetai', `<p class="sub">Kas tau dabar svarbiausia? Savaitė persidėlioja iškart.</p>${rows}<h3 class="prio-t">Artimiausios 7 dienos</h3><div class="week7">${w.days.map(d => `<div class="w7 ${d.type}"><small>${names[wd(d.date)]}</small><b>${DAY_KIND[d.type]}</b></div>`).join('')}</div><p class="small">Salė rodoma tomis dienomis, kuriomis buvai praėjusią savaitę. Nuėjus kitą dieną planas prisitaiko pats.</p><button class="btn grad" data-act="closeSheet">Gerai</button>${prioText() === 'Visos sritys po lygiai' ? '' : '<button class="btn ghost" data-act="prioReset">Viskas po lygiai</button>'}`);
  $('#sheetBody').scrollTop = y;
}
let balOpen = false;
function balanceHTML(k) {
  const all = PL.balance(k, history(k), S.prio), core = all.filter(b => PL.CORE.includes(b.id));
  const row = (label, done, target, cls = '', p = done / target) => { const ok = p >= .995; return `<div class="bal${ok ? ' ok' : ''}${cls}"><span>${label}</span><i><u style="width:${Math.round(Math.min(1, p) * 100)}%"></u></i><b>${Math.round(done)}/${target}${ok ? ' ✓' : ''}</b></div>`; };
  // The core row counts each part only up to its goal, so a lot of abs cannot hide missing hips.
  const t = core.reduce((a, b) => a + b.target, 0), d = core.reduce((a, b) => a + Math.min(b.done, b.target), 0);
  const coreRow = `<button class="balbtn" data-act="balMore" aria-expanded="${balOpen}">${row(`Core ir klubai ${balOpen ? '▴' : '▾'}`, d, t)}</button>${balOpen ? core.map(b => row(esc(b.label), b.done, b.target, ' sub')).join('') : ''}`;
  return `<div class="card"><h3>Savaitės balansas</h3><p class="small">Serijos per paskutines 7 dienas, namie ir salėje kartu. Treniruotė namie renkasi tai, ko trūksta.</p><button class="prio-open" data-act="prio"><span><b>Keisti prioritetus</b><small>${esc(prioText())}</small></span><i aria-hidden="true">›</i></button>${all.map(b => b.id === 'coreF' ? coreRow : PL.CORE.includes(b.id) ? '' : row(esc(b.label), b.done, b.target)).join('')}</div>`;
}
function moveHTML(k, st) {
  const d = peek(k), has = src => (d.cardio || []).find(c => c.src === src), left = Math.max(0, st.goal - st.cardio);
  const card = (src, icon, title, sub, min, label) => { const w = has(src); return `<div class="card move"><div class="ico">${icon}</div><div class="txt"><b>${title}</b><small>${w ? `✓ ${w.min} min įskaityta` : sub}</small></div><button class="check${w ? ' on' : ''}" data-act="cardioToggle" data-src="${src}" data-min="${min}" data-label="${label}" aria-label="Pažymėti: ${title}">✓</button></div>`; };
  return card('walk', ICON.walk, 'Pėsčiomis į darbą', 'Spartus ėjimas · 40 min', 40, 'Ėjimas į darbą')
    + card('weekend', ICON.heart, 'Kardio', left ? `30 min · iki tikslo trūksta ${left} min` : '30 min · tikslas jau pasiektas', 30, 'Kardio')
    + `<button class="btn ghost" data-act="cardioAdd" data-date="${k}">+ Įrašyti kitą judėjimą</button>`;
}
const TIPS = [
  'Riebalai dega ne per vieną treniruotę, o per savaitę: treniruotė namie + ėjimas + salė. Svarbiausia – pastovumas.',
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
  const k = today(), plan = homePlan(k);
  if (peek(k).morning?.done === true) { toast('Šiandien namie jau atlikta.'); return; }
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
      <div class="s-media" id="sMedia"></div><p class="s-cue" id="sCue"></p><p class="s-note" id="sNote" hidden></p><button class="s-say" data-act="note" id="sSay">Komentuoti pratimą</button><div class="s-next" id="sNext"></div></div>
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
    $('#sTitle').textContent = sideLt(p.ex);
    if (detail?.open) detail.close();
    $('#sMedia').innerHTML = media(p.ex.split(' — ')[0], true, p.pose);
    $('#sCue').textContent = (a.gym && S.zoneKg?.[p.ex] ? S.zoneKg[p.ex] + ' kg. ' : '') + (p.cue || info(p.ex).cue || '');
    $('#sSay').dataset.name = p.yoga || p.pose ? PL.yogaName({ title: a.plan.yoga?.title }) : p.ex;
    $('#sSay').hidden = !!a.gym && !PL.ITEM[p.ex]; showSessionNote();
    $('#sNext').innerHTML = p.kind === 'work' && nextWork ? `Toliau: <b>${esc(sideLt(nextWork.ex))}</b>` : '';
    $('#sSection').textContent = p.section || '';
    if (!first || inPh < 1) {
      if (p.kind === 'prep') { beep('rest'); say('Get ready. ' + spoken(p.ex) + '. ' + (info(p.ex).en || '')); }
      else if (p.kind === 'rest') { beep('rest'); say('Rest. Next, ' + spoken(p.ex) + '.'); }
      else if (p.yoga) { beep('yoga'); say(spoken(p.ex.replace(' — ', ', '))); }
      else if (!PL.ITEM[p.ex] && info(p.ex).en) { beep('go'); say(info(p.ex).en); }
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
  if (sec !== lastSec) { lastSec = sec; if (sec <= 3 && sec >= 1 && p.kind !== 'rest' && !p.yoga && a.running && !a.pausedAt) beep('tick'); }
  $('#sTime').textContent = clock(left);
  $('#sRing').style.strokeDashoffset = String(276.46 * (inPh / p.dur));
  $('#sLeft').textContent = 'Liko ' + clock(T.total - el);
  $('#sBar').style.width = (el / T.total * 100).toFixed(1) + '%';
  $('#sPause').textContent = a.pausedAt ? '▶ Tęsti' : 'Pauzė';
  if (Math.floor(el) % 5 === 0) save();
}
function showSessionNote() { const el = $('#sNote'); if (!el) return; const t = S.notes[$('#sSay').dataset.name]?.t; el.hidden = !t; el.textContent = t ? 'Tavo komentaras: ' + t : ''; }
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
  // An exercise skipped in its first half is not counted as done.
  if (dir > 0 && T.ph[i]?.kind === 'work' && el - T.ph[i].t < T.ph[i].dur / 2) (a.skipped ||= []).push(i);
  if (dir < 0 && a.skipped) a.skipped = a.skipped.filter(x => x < i - 1);
  if (dir > 0) target = i < T.ph.length ? T.ph[i].t + T.ph[i].dur : T.total;
  else { const p = T.ph[Math.min(i, T.ph.length - 1)]; target = el - p.t > 3 || i === 0 ? p.t : T.ph[i - 1].t; }
  a.offset += target - el + 0.01; save(); tick();
}
function finishMorning(complete) {
  clearInterval(timer); timer = null;
  const a = S.active; if (!a) return;
  const T = timeline(a.plan), el = Math.min(T.total, elapsed(a));
  const done = complete || el / T.total >= .85 ? true : 'partial';
  const sets = {}; let yogaN = 0;
  T.ph.forEach((p, i) => { if (p.kind === 'work' && p.t + p.dur <= el + .5 && !a.skipped?.includes(i)) { const n = p.yoga ? 'Yoga' : p.ex; if (p.yoga) yogaN++; sets[n] = (sets[n] || 0) + 1; } });
  if (a.gym) return finishZone(a, sets, el, done);
  const yoga = a.plan.yoga && yogaN >= a.plan.yoga.segs.length / 2 ? { yoga: a.plan.yoga.ids } : {};
  const sweat = a.plan.type === 'HIT' ? { cardioMin: Math.round(Object.entries(sets).filter(([n]) => a.plan.blocks.some(b => b.items.some(i => i.name === n))).reduce((t, [, c]) => t + c, 0)) } : {};
  day(a.date).morning = { tpl: a.plan.type, title: a.plan.title, done, sets, ...yoga, ...sweat, sec: Math.round(el), at: new Date().toISOString() };
  S.active = null; save(); unlockScreen();
  document.body.classList.remove('playing');
  if (done === true) { beep('done'); say('Workout complete. Amazing job!'); }
  tab = 'today'; setTab('today');
  const st = last7();
  sheet(done === true ? 'Puiku! 🎉' : 'Išsaugota', `<div class="summary"><div><b>${mins(el)}</b><small>min</small></div><div><b>${st.morning}/5</b><small>namie / 7 d.</small></div><div><b>${st.gym}/2</b><small>salė / 7 d.</small></div></div><p class="sub">${done === true ? 'Treniruotė atlikta. Dabar – maistas su baltymais.' : 'Išsaugota kaip dalinė treniruotė.'}</p><button class="btn" data-act="closeSheet" style="margin-top:16px">Gerai</button>`);
}
function quitAsk() {
  const a = S.active; if (!a) return;
  if (!a.pausedAt) { a.pausedAt = Date.now(); save(); }
  const T = timeline(a.plan), el = elapsed(a);
  sheet('Baigti treniruotę?', `<p class="sub">Atlikta ${clock(el)} iš ${clock(T.total)}.</p><div style="margin-top:16px"><button class="btn grad" data-act="resume">Tęsti</button><button class="btn" data-act="quitSave">Baigti ir išsaugoti</button><button class="btn soft" data-act="quitLater">Tęsti vėliau</button><button class="btn ghost" data-act="quitDiscard">Atmesti</button></div>`);
}

/* ---------- gym ---------- */
const isFlag = it => ['warm', 'cardio', 'zone'].includes(it.kind);
// The gym zone follows the same jump limits as home: not two days in a row, at most three days a week.
function zoneStations(p) {
  const calm = !PL.state(today(), history(today())).jumpOk || !!peek(today()).noJump, out = [];
  for (const it of GYM[p].items.filter(x => isStation(x) && slotOn(p, x))) { let n = slotName(p, it); if (calm && PL.ITEM[n]?.jump) n = 'Box Step-overs'; if (!out.includes(n)) out.push(n); }
  return out;
}
function gymItems(rec) {
  const p = rec.plan, out = []; let zone = false;
  for (const it of GYM[p].items) {
    if (isStation(it)) { if (!zone) { zone = true; const st = rec.ex?.zone?.stations || zoneStations(p); if (st.length) out.push({ id: 'zone', kind: 'zone', name: 'Laisva zona', stations: st }); } continue; }
    const e = rec.ex?.[it.id], logged = e && (e.done || (e.sets || []).some(s => s.ok || s.kg || s.reps));
    if (!logged && !slotOn(p, it)) continue;
    // What was chosen or logged in this session stays; names from older programme versions do not.
    const name = e?.name && (e.name === it.name || (isLift(it) && GYM_NAMES.has(e.name))) && (logged || e.picked) ? e.name : slotName(p, it);
    out.push({ ...it, name, side: ONE_SIDED.has(name) });
  }
  // Exercises logged in an earlier version of the programme stay visible in that visit.
  for (const [id, e] of Object.entries(rec.ex || {})) {
    if (out.some(x => x.id === id) || id === 'zone') continue;
    if (id === 'cardio' && e.done) out.push({ id, name: 'Kardio po salės', kind: 'cardio', min: e.min || 20 });
    else if ((e.sets || []).some(s => s.ok)) out.push({ id, name: e.name, kind: BODYWEIGHT.has(e.name) ? 'body' : 'lift', sets: e.sets.length, lo: 10, hi: 12, rest: 60, side: ONE_SIDED.has(e.name) });
  }
  return out;
}
const zoneRounds = () => S.zoneRounds || (PL.levels(S.prio).sweat > 0 ? 4 : 3);
function zonePlan(stations, mode) {
  if (mode === 'cardio') return { type: 'ZONE', title: 'Kardio intervalai', circuit: INTERVALS };
  return { type: 'ZONE', title: 'Laisva zona', circuit: { rounds: zoneRounds(), rest: ZONE_REST, roundRest: ZONE_REST, items: stations.map(n => { const { extra, sub, jump, ...x } = PL.ITEM[n]; return { ...x, sec: Math.min(x.sec, 40) }; }) } };
}
function startZone(mode) {
  const { rec } = gymRec(), z = gymItems(rec).find(x => x.id === 'zone'); if (!z) return;
  if (S.active && !S.active.gym) return toast('Pirma užbaik pradėtą treniruotę namie.');
  if (S.active) return resumeMorning();
  S.rest = null; S.active = { date: today(), gym: true, mode, plan: zonePlan(z.stations, mode), startedAt: Date.now(), pausedAt: null, pausedMs: 0, offset: 0, running: true };
  save(); lastPhase = -1; beep('go'); lockScreen(); render();
}
function finishZone(a, sets, el, done) {
  const rec = peek(a.date).gym; S.active = null; unlockScreen(); document.body.classList.remove('playing');
  if (rec) {
    const min = Math.round(el / 60), cardio = a.mode === 'cardio'; rec.ex ||= {};
    rec.ex.zone = { done: true, min, mode: a.mode, partial: done !== true, stations: gymItems(rec).find(x => x.id === 'zone')?.stations || [], zone: cardio ? { 'Kardio intervalai': Math.round(min / 2) } : sets };
    gymOpen = (gymItems(rec).find(x => !isFlag(x) ? false : !rec.ex[x.id]?.done) || {}).id || '__none'; S.view = 'gym';
  }
  save(); beep('done'); render(); toast(`${a.plan.title}: ${mins(el)} min`);
}
function zoneBody(rec, it) {
  const e = rec.ex?.zone, kg = S.zoneKg || {}, a = S.active?.gym;
  const slotId = n => { const x = GYM[rec.plan].items.find(x => isStation(x) && slotOn(rec.plan, x) && slotName(rec.plan, x) === n); return x ? rec.plan + ':' + x.id : ''; };
  const rows = it.stations.map((n, i) => `<div class="zrow"><div class="zhead"><b>${i + 1}. ${esc(n)}</b>${info(n).inc ? `<label><input inputmode="decimal" data-zkg="${esc(n)}" value="${esc(kg[n] || '')}" placeholder="–" aria-label="${esc(n)}, kg"> kg</label>` : ''}</div>${media(n, true)}<p class="cue">${esc(info(n).cue || '')}</p>${S.notes[n]?.t ? `<p class="mynote">${esc(S.notes[n].t)}</p>` : ''}<button class="linkbtn" data-act="note" data-name="${esc(n)}">${S.notes[n]?.t ? 'Keisti komentarą' : 'Komentuoti'}</button>${slotId(n) && !a && !e?.done ? ` <button class="linkbtn" data-act="zoneSwap" data-id="${slotId(n)}">Pakeisti</button>` : ''}</div>`).join('');
  const jump = !a && !e?.done && (peek(today()).noJump || it.stations.some(n => PL.ITEM[n]?.jump)) ? `<button class="later zj" role="switch" aria-checked="${!!peek(today()).noJump}" data-act="noJump"><span>Šiandien be šuolių</span><i class="toggle" aria-hidden="true"></i></button>` : '';
  const t = m => mins(timeline(zonePlan(it.stations, m)).total);
  const go = a ? '<button class="btn grad" data-act="zoneStart">▶ Tęsti</button>' : e?.done ? `<p class="sub">✓ Atlikta, ${e.min} min</p><button class="btn soft" data-act="zoneUndo">Daryti iš naujo</button>`
    : `<div class="seg">${[3, 4].map(n => `<button type="button" class="${zoneRounds() === n ? 'on' : ''}" aria-pressed="${zoneRounds() === n}" data-act="zoneRounds" data-n="${n}">${n} ratai</button>`).join('')}</div><button class="btn grad" data-act="zoneStart" data-mode="zone">▶ Zona · ${t('zone')} min</button><button class="btn ghost" data-act="zoneStart" data-mode="cardio">Zona užimta? Kardio intervalai · ${t('cardio')} min</button>`;
  return `<p class="cue">Pasiimk svorius ir stok vienoje vietoje prie dėžės ar suoliuko. 40 s darbo, 20 s poilsio, laikmatis ir balsas veda.</p>${go}${jump}${rows}`;
}
function startGym() {
  const k = today(), d = day(k), plan = nextPlan(k);
  if (!d.gym) d.gym = { plan, status: 'active', started: Date.now(), ex: {} };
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
  const isDone = it => { const e = rec.ex?.[it.id]; if (!e) return false; if (isFlag(it)) return !!e.done; return (e.sets || []).filter(s => s.ok).length >= it.sets; };
  const doneN = items.filter(isDone).length;
  if (gymOpen == null) gymOpen = S.active?.gym ? 'zone' : (items.find(it => !isDone(it)) || items[0]).id;
  const cards = items.map((it, n) => gymCardHTMLItem(rec, it, n, isDone(it))).join('');
  $('#app').innerHTML = `<div class="g-head"><button class="iconbtn" data-act="gymBack" aria-label="Atgal">‹</button><div class="mid"><h1>${esc(P.title)} · ${esc(P.focus)}</h1><small>${rec.status === 'done' ? 'Atlikta ' + esc(fmtDate(k)) + ' · gali taisyti' : `${doneN}/${items.length} atlikta · savo tempu`}</small><div class="g-prog"><i style="width:${doneN / items.length * 100}%"></i></div></div></div>
    ${cards}
    ${rec.status === 'done' ? '' : `<div class="g-finish"><button class="btn grad" data-act="gymFinish">Baigti treniruotę</button></div>`}
    <div id="restSlot"></div>`;
  renderRest();
}
function gymCardHTMLItem(rec, it, n, done) {
  const open = gymOpen === it.id, e = rec.ex?.[it.id];
  const sets = e?.sets || [];
  let summary = it.kind === 'zone' ? (e?.done ? `✓ ${e.min} min${e.mode === 'cardio' ? ' · kardio intervalai' : ''}` : `${it.stations.length} pratimai ratu · ${zoneRounds()} ratai`) : it.kind === 'warm' ? it.note : it.kind === 'cardio' ? `${e?.min || it.min} min · bėgtakis įkalne / elipsinis` : `${it.sets} × ${it.lo}–${it.hi}${it.side ? ' / pusei' : ''}`;
  if (done && (it.kind === 'lift' || it.kind === 'body')) summary = sets.filter(s => s.ok).map(s => (s.kg ? s.kg + '×' : '') + (s.reps || '')).join(' · ');
  let body = '';
  if (open) {
    if (it.kind === 'zone') body = zoneBody(rec, it);
    else if (it.kind === 'warm') {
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
      const slot = GYM[rec.plan].items.find(x => x.id === it.id), alts = [...new Set([it.name, ...(slot ? slotOptions(rec.plan, slot) : [])])];
      body = `${media(it.name, true)}<p class="cue">${esc(info(it.name).cue || '')}</p><div class="advice">${adv.text}</div><div class="sets">${r}</div>
        <div class="gx-tools"><button class="linkbtn" data-act="addSet" data-id="${it.id}">+ serija</button>${alts.length > 1 ? `<select data-act="alt" data-id="${it.id}" aria-label="Alternatyvus pratimas">${alts.map(a => `<option${a === it.name ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select>` : ''}</div>`;
    }
  }
  if (open && it.kind !== 'zone') { const t = S.notes[it.name]?.t; body += `${t ? `<p class="mynote">${esc(t)}</p>` : ''}<button class="linkbtn" data-act="note" data-name="${esc(it.name)}">${t ? 'Keisti komentarą' : 'Komentuoti'}</button>`; }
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
    if (okN >= it.sets) { const items = gymItems(rec); const nx = items.find(x => { const ee = rec.ex?.[x.id]; return !(ee && (isFlag(x) ? ee.done : (ee.sets || []).filter(q => q.ok).length >= x.sets)); }); if (nx) gymOpen = nx.id; startRest(it.rest, 'Kitas pratimas'); }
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
const gymCardio = rec => (rec.ex?.cardio?.done ? rec.ex.cardio.min || 0 : 0) + (rec.ex?.zone?.done ? rec.ex.zone.min || 0 : 0);
function gymFinish() {
  const { k, rec } = gymRec(); const items = gymItems(rec);
  const setsDone = Object.values(rec.ex || {}).reduce((t, e) => t + (e.sets || []).filter(s => s.ok).length, 0);
  const left = items.filter(it => { const e = rec.ex?.[it.id]; return !(e && (isFlag(it) ? e.done : (e.sets || []).filter(s => s.ok).length >= it.sets)); });
  sheet('Baigti treniruotę?', `<div class="summary"><div><b>${setsDone}</b><small>serijų</small></div><div><b>${gymCardio(rec)}</b><small>min zonoje</small></div><div><b>${items.length - left.length}/${items.length}</b><small>pratimų</small></div></div>${left.length ? `<p class="sub">Neatlikta: ${left.map(i => esc(i.name)).join(', ')}.</p>` : '<p class="sub">Viskas atlikta – super!</p>'}<div style="margin-top:16px"><button class="btn grad" data-act="gymSave">Išsaugoti</button><button class="btn ghost" data-act="closeSheet">Grįžti</button><button class="btn ghost" data-act="gymDiscard" style="color:var(--coral)">Atmesti treniruotę</button></div>`);
}

/* ---------- progress ---------- */
function progressHTML() {
  const k = today();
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
  ${ringsHTML(last7(k))}
  <div class="card"><h3>Pastovumas</h3><div class="cal">${cal}</div><div class="legend"><span><i style="background:#21A97F"></i>namie</span><span><i style="background:#8E4A8E"></i>salė</span><span><i style="background:#FF6F61"></i>kardio</span></div></div>
  <div class="card"><h3>Savaitės</h3>${weeks.map((s, i) => `<div class="mrow"><span>${i === 0 ? 'Ši savaitė' : i === 1 ? 'Praėjusi' : `Prieš ${i} sav.`}</span><b>${s.cardio} min · salė ${s.gym} · namie ${s.morning}</b></div>`).join('')}</div>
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

/* ---------- exercise list: tick, replace, comment ---------- */
let exPlace = 'home', exOpen = null;
const GENERAL = 'Bendras komentaras';
const keepScroll = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
function exRow(place, id, name, on, sub, canSwap) {
  const note = S.notes[name]?.t, cue = PL.ITEM[id]?.yoga ? PL.ITEM[id].cue : '', a = `data-place="${place}" data-id="${esc(id)}"`;
  return `<div class="exrow${on ? '' : ' off'}">${media(name, true).replace('<img ', '<img loading="lazy" ')}
    <div class="row"><button class="check${on ? ' on' : ''}" role="checkbox" aria-checked="${on}" aria-label="${esc(name)}" data-act="exTick" ${a}>✓</button><div><b>${esc(name)}</b>${sub || cue ? `<small>${esc([sub, cue].filter(Boolean).join(' · '))}</small>` : ''}</div></div>
    ${note ? `<p class="mynote">${esc(note)}</p>` : ''}
    <div class="tools">${on && canSwap ? `<button class="linkbtn" data-act="exSwap" ${a}>Pakeisti</button>` : ''}<button class="linkbtn" data-act="note" data-name="${esc(name)}">${note ? 'Keisti komentarą' : 'Komentuoti'}</button></div></div>`;
}
const gymGroups = () => Object.entries(GYM).map(([p, P]) => ({ id: p, title: P.title, rows: P.items.map(it => ({ id: slotKey(p, it), name: slotName(p, it), on: slotOn(p, it), swap: isLift(it) || isStation(it), sub: isStation(it) ? `Laisva zona${slotName(p, it) !== it.name ? ' · vietoj ' + it.name : ''}` : isLift(it) ? `${it.sets} × ${it.lo}–${it.hi}${slotName(p, it) !== it.name ? ' · vietoj ' + it.name : ''}` : it.note || '' })) }));
const homeGroups = () => PL.HOME.map(g => ({ id: g.id, title: g.title, rows: [...g.items].sort((a, b) => homeOn(b.name) - homeOn(a.name)).map(i => ({ id: i.name, name: i.name, on: homeOn(i.name), swap: true, sub: homeOn(i.name) ? '' : 'Dabar nenaudojamas' })) }));
function exHTML() {
  const groups = exPlace === 'home' ? homeGroups() : gymGroups(), gen = S.notes[GENERAL]?.t;
  return `<div class="top"><div><p class="eyebrow">Varnelė – pratimas programoje</p><h1>Pratimai</h1></div><button class="iconbtn" data-act="settings" aria-label="Nustatymai">${ICON.gear}</button></div>
  <div class="seg">${[['home', 'Namie'], ['gym', 'Salė']].map(([id, t]) => `<button type="button" class="${exPlace === id ? 'on' : ''}" aria-pressed="${exPlace === id}" data-act="exPlace" data-place="${id}">${t}</button>`).join('')}</div>
  ${groups.map(g => { const open = exOpen === g.id; return `<div class="card exg gx${open ? ' open' : ''}"><button class="gx-head" data-act="exGroup" data-id="${g.id}" aria-expanded="${open}"><span class="gx-t"><b>${esc(g.title)}</b><small>Naudojama ${g.rows.filter(r => r.on).length} iš ${g.rows.length}</small></span><span class="gx-chev">⌄</span></button>${open ? g.rows.map(r => exRow(exPlace, r.id, r.name, r.on, r.sub, r.swap)).join('') : ''}</div>`; }).join('')}
  <div class="card"><h3>Komentaras apie visą programėlę</h3>${gen ? `<p class="mynote">${esc(gen)}</p>` : '<p class="sub">Kas patinka, kas ne, ko trūksta.</p>'}<button class="linkbtn" data-act="note" data-name="${GENERAL}">${gen ? 'Keisti komentarą' : 'Komentuoti'}</button>
  <p class="small">${gh.token ? (gh.dirty ? 'Komentarai dar neišsiųsti.' : 'Komentarai išsiųsti.') : 'Komentarai kol kas lieka tik šiame telefone. Siuntimą įjungsi nustatymuose.'}</p></div>`;
}
const findSlot = id => { const [p, i] = id.split(':'); return { p, it: GYM[p].items.find(x => x.id === i) }; };
function exChanged() { S.exAt = new Date().toISOString(); save(); ghLater(); keepScroll(); }
function exTick(place, id) {
  if (place === 'home') {
    const g = PL.HOME.find(x => x.id === PL.GROUP_OF[id]), on = homeOn(id);
    if (on && g.items.filter(i => homeOn(i.name)).length <= g.min) return toast(`Šioje grupėje turi likti bent ${g.min}. Pirma pažymėk kitą arba spausk „Pakeisti“.`, 3800);
    S.ex.home[id] = !on;
  } else {
    const { p, it } = findSlot(id), on = slotOn(p, it);
    if (on && isLift(it) && GYM[p].items.filter(x => isLift(x) && slotOn(p, x)).length <= 2) return toast('Turi likti bent 2 treniruoklių pratimai. Geriau spausk „Pakeisti“.', 3800);
    if (on && isStation(it) && GYM[p].items.filter(x => isStation(x) && slotOn(p, x)).length <= 3) return toast('Zonoje turi likti bent 3 pratimai. Geriau spausk „Pakeisti“.', 3800);
    if (on) S.ex.gymOff[id] = true; else delete S.ex.gymOff[id];
  }
  exChanged();
}
function swapSheet(place, id) {
  const from = place === 'home' ? id : slotName(findSlot(id).p, findSlot(id).it);
  const opts = place === 'home' ? PL.HOME.find(x => x.id === PL.GROUP_OF[id]).items.map(i => i.name).filter(n => !homeOn(n)) : slotOptions(findSlot(id).p, findSlot(id).it).filter(n => n !== from);
  sheet('Pakeisti kitu', `<p class="sub">Vietoj <b>${esc(from)}</b> bus:</p>${opts.map(n => `<button class="pickrow" data-act="exPick" data-place="${place}" data-id="${esc(id)}" data-to="${esc(n)}">${MEDIA[n] ? `<img src="${esc(asset(MEDIA[n].images[0]))}" data-src="${esc(MEDIA[n].images[0])}" data-next="${esc(MEDIA[n].images[1] || '')}" alt="" loading="lazy">` : ''}<b>${esc(n)}</b><small>${esc((place === 'home' && PL.ITEM[n].cue) || info(n).cue || '')}</small></button>`).join('') || '<p class="sub" style="margin-top:12px">Visi šios grupės pratimai jau naudojami. Parašyk komentarą, kokio pratimo norėtum.</p>'}
  <button class="btn soft" style="margin-top:14px" data-act="note" data-name="${esc(from)}">Noriu kito, parašysiu komentarą</button><button class="btn ghost" data-act="closeSheet">Atšaukti</button>`);
}
function exPick(place, id, to) {
  if (place === 'home') { S.ex.home[id] = false; S.ex.home[to] = true; }
  else { const { p, it } = findSlot(id); if (to === it.name) delete S.ex.gymPick[id]; else S.ex.gymPick[id] = to; }
  closeSheet(); exChanged(); toast(`Pakeista: ${to}`);
}
function noteSheet(name) {
  if (!name) return;
  if (S.active?.running && !S.active.pausedAt) pauseToggle();
  sheet(name, `<p class="sub">Pvz.: skauda kelį, per lengva, nepatinka, noriu kito.</p><textarea id="noteText" maxlength="1000" aria-label="Komentaras">${esc(S.notes[name]?.t || '')}</textarea><button class="btn grad" data-act="noteSave" data-name="${esc(name)}">Išsaugoti</button><button class="btn ghost" data-act="closeSheet">Atšaukti</button>`);
}
function noteSave(name) {
  const t = $('#noteText').value.trim(), old = S.notes[name]?.t || '';
  closeSheet();
  if (t !== old) { S.notes[name] = { t, at: new Date().toISOString() }; save(); gh.dirty = true; ghSave(); ghPush(); toast(t ? 'Komentaras išsaugotas.' : 'Komentaras ištrintas.'); }
  if (S.active?.running) showSessionNote(); else if (S.view === 'gym') renderGymKeep(); else keepScroll();
}

/* ---------- comments to a private GitHub repository ---------- */
// Only comments and the exercise choice are sent. No weight, measurements or workouts. The key stays out of backups.
const GHKEY = 'stefit2.gh', GHFILE = 'stefit/comments.json';
let gh = { repo: 'mikula8989/workout-history', token: '', dirty: false, status: '' };
try { gh = { ...gh, ...JSON.parse(localStorage.getItem(GHKEY) || '{}') }; } catch {}
function ghSave() { try { localStorage.setItem(GHKEY, JSON.stringify(gh)); } catch {} const el = $('#ghStatus'); if (el) el.textContent = gh.status; }
async function ghApi(path, body) {
  const res = await fetch('https://api.github.com/repos/' + gh.repo + path, { method: body ? 'PUT' : 'GET', cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + gh.token }, ...(body ? { body: JSON.stringify(body) } : {}) });
  if (!res.ok) { const j = await res.json().catch(() => ({})); const e = new Error(`GitHub ${res.status}: ${j.message || res.statusText}`); e.status = res.status; throw e; }
  return res.json();
}
const b64 = t => { let o = ''; for (const c of new TextEncoder().encode(t)) o += String.fromCharCode(c); return btoa(o); };
const unb64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)));
function ghLater() { gh.dirty = true; ghSave(); clearTimeout(ghLater.h); ghLater.h = setTimeout(() => ghPush(), 4000); }
let ghBusy = false, ghAgain = false;
async function ghPush(manual) {
  if (!gh.token) return;
  if (ghBusy) { ghAgain = true; return; }
  ghBusy = true; gh.status = 'Siunčiama…'; ghSave();
  let sent = false;
  try {
    // Comments may be about health: never send them to a public repository.
    if (!(await ghApi('')).private) throw new Error('repozitorija vieša, todėl komentarai nesiunčiami');
    for (let n = 0; ; n++) {
      let sha, remote = {};
      try { const f = await ghApi('/contents/' + GHFILE); sha = f.sha; remote = JSON.parse(unb64(f.content)); } catch (e) { if (e.status !== 404 && !(e instanceof SyntaxError)) throw e; }
      // The newer text of each comment wins, so a new phone does not erase old comments.
      for (const c of remote.comments || []) if (c?.exercise && (!S.notes[c.exercise] || S.notes[c.exercise].at < c.at)) S.notes[c.exercise] = { t: String(c.text || ''), at: c.at };
      save();
      const was = JSON.stringify([S.notes, S.ex]);
      const comments = Object.entries(S.notes).map(([exercise, x]) => ({ exercise, text: x.t, at: x.at })).sort((a, b) => b.at.localeCompare(a.at));
      const body = { app: 'stefit', version: VERSION, updatedAt: new Date().toISOString(), comments, exercises: S.ex };
      try { await ghApi('/contents/' + GHFILE, { message: 'stefit komentarai', content: b64(JSON.stringify(body, null, 1) + '\n'), ...(sha ? { sha } : {}) }); }
      catch (e) { if (![409, 422].includes(e.status) || n >= 4) throw e; await new Promise(ok => setTimeout(ok, 1000 * 2 ** n)); continue; }
      if (was !== JSON.stringify([S.notes, S.ex])) ghAgain = true;
      break;
    }
    gh.dirty = false; sent = true; gh.status = '✓ Išsiųsta ' + new Date().toLocaleString('lt-LT', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    gh.dirty = true; gh.status = 'Nepavyko išsiųsti: ' + e.message + (e.status === 401 ? ' (patikrink raktą)' : e.status === 403 || e.status === 404 ? ' (raktui reikia Contents: Read and write)' : '');
    if (navigator.onLine) toast('Komentarai neišsiųsti, žiūrėk nustatymus.');
  } finally { ghBusy = false; ghSave(); }
  if (ghAgain) { ghAgain = false; gh.dirty = true; return ghPush(); }
  if (sent && manual) toast('Komentarai išsiųsti.');
}
// One phone prepares a link with the key, the other opens it and taps once. The key sits after #, so it never reaches a server.
const ghLink = (repo, token) => new URL(ROOT, location.href.split('#')[0]).href + '#k=' + b64(JSON.stringify({ r: repo, t: token })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function ghParse(text) {
  const m = /#k=([\w-]+)/.exec(text || '');
  if (m) { try { const x = JSON.parse(unb64(m[1].replace(/-/g, '+').replace(/_/g, '/'))); if (/^[\w.-]+\/[\w.-]+$/.test(x.r) && /^\w{10,}$/.test(x.t)) return { repo: x.r, token: x.t }; } catch {} return null; }
  const t = /\b(github_pat_\w+|ghp_\w+)\b/.exec(text || ''); return t ? { repo: '', token: t[1] } : null;
}
async function ghInput() {
  let t = $('#ghToken')?.value.trim();
  if (!t) try { t = (await navigator.clipboard.readText()).trim(); } catch {}
  const x = ghParse(t); if (!x) { toast('Rakto neradau. Nukopijuok raktą ar nuorodą ir bandyk dar kartą.', 3800); return null; }
  return { token: x.token, repo: x.repo || $('#ghRepo')?.value.trim() || gh.repo };
}
async function ghUse(x) { gh.token = x.token; gh.repo = x.repo; gh.dirty = true; ghSave(); await ghPush(true); }
async function ghConnect() { const x = await ghInput(); if (!x) return; await ghUse(x); if (!$('#sheet').hidden && $('#ghStatus')) settingsSheet(); }
// Checks the key first, so a wrong one is not sent to the other phone. Does not connect this phone.
async function ghShare() {
  const x = await ghInput(); if (!x) return;
  try {
    const res = await fetch('https://api.github.com/repos/' + x.repo, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + x.token } });
    if (!res.ok) throw new Error('raktas netinka šiai repozitorijai'); const j = await res.json();
    if (!j.private) throw new Error('repozitorija vieša'); if (!j.permissions?.push) throw new Error('raktui trūksta teisės „Contents: Read and write“');
  } catch (e) { return toast('Nepavyko: ' + e.message, 4000); }
  const url = ghLink(x.repo, x.token);
  sheet('Nuoroda paruošta', `<p class="sub">Nusiųsk ją tik tam žmogui, kurio telefoną jungi. Nuorodoje yra raktas.</p><textarea id="ghUrl" readonly aria-label="Nuoroda">${esc(url)}</textarea>${navigator.share ? '<button class="btn grad" data-act="ghSend">Siųsti</button>' : ''}<button class="btn soft" data-act="ghCopy">Kopijuoti</button>`);
}
async function ghCopy() { const el = $('#ghUrl'); try { await navigator.clipboard.writeText(el.value); } catch { el.select(); document.execCommand('copy'); } toast('Nukopijuota.'); }
function ghFromLink() {
  if (!location.hash.startsWith('#k=')) return;
  const url = location.href, x = ghParse(url); window.history.replaceState(null, '', location.pathname);
  if (!x) return toast('Nuoroda sugadinta. Paprašyk atsiųsti dar kartą.', 4000);
  // On iPhone the home-screen app does not share data with Safari, so the link has to be pasted there.
  if (/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone) return sheet('Liko du paspaudimai', `<p class="sub">1. Paspausk „Kopijuoti“.<br>2. Atidaryk „stefit“ iš telefono ekrano, tada krumpliaratis → „Įklijuoti ir prijungti“.</p><textarea id="ghUrl" readonly aria-label="Nuoroda">${esc(url)}</textarea><button class="btn grad" data-act="ghCopy">Kopijuoti</button>`);
  ghFromLink.x = x;
  sheet('Prijungti komentarus?', `<p class="sub">Tavo komentarai prie pratimų patys keliaus į privačią vietą (${esc(x.repo)}), pagal juos bus taisoma programėlė. Svoris, matavimai ir treniruotės lieka tik telefone.</p><button class="btn grad" style="margin-top:16px" data-act="ghAccept">Prijungti</button><button class="btn ghost" data-act="closeSheet">Ne dabar</button>`);
}
function ghHTML() {
  return `<div class="opt" style="display:block"><b>Komentarų siuntimas</b><small>Siunčiami tik komentarai ir pratimų pasirinkimas. Svoris, matavimai ir treniruotės lieka telefone.</small>
  ${gh.token ? `<div class="btnrow" style="margin-top:10px"><button class="btn soft sm" data-act="ghSync">Siųsti dabar</button><button class="btn soft sm" data-act="ghOff">Atjungti</button></div>`
    : `<ol><li><a href="https://github.com/settings/personal-access-tokens/new?name=stefit&expires_in=366&contents=write" target="_blank" rel="noopener noreferrer">Sukurk raktą GitHub ↗</a>: „Only select repositories“ → <b>workout-history</b>, teisė „Contents: Read and write“.</li><li>Nukopijuok jį ir spausk „Įklijuoti ir prijungti“.</li></ol>
    <div class="field"><label for="ghRepo">Privati repozitorija</label><input id="ghRepo" value="${esc(gh.repo)}" autocomplete="off" spellcheck="false"></div><div class="field" style="margin-top:8px"><label for="ghToken">Raktas</label><input id="ghToken" type="password" autocomplete="off" placeholder="github_pat_…"></div><div class="btnrow" style="margin-top:10px"><button class="btn soft sm" data-act="ghConnect">Įklijuoti ir prijungti</button></div><button class="btn ghost" data-act="ghShare">Paruošti nuorodą kitam telefonui</button>`}
  <p class="small" id="ghStatus" style="margin:8px 0 0">${esc(gh.status)}</p></div>`;
}
window.addEventListener('online', () => { if (gh.dirty) ghPush(); });

/* ---------- settings ---------- */
function settingsSheet() {
  const tg = (key, label, sub) => `<div class="opt"><div><b>${label}</b><small>${sub}</small></div><button type="button" class="toggle" role="switch" aria-checked="${!!S.settings[key]}" data-act="toggle" data-key="${key}" aria-label="${label}"></button></div>`;
  sheet('Nustatymai', `${tg('sound', 'Garso signalai', 'Pratimo pradžia, 3-2-1, poilsis')}${tg('voice', 'Balsas', 'Angliški pratimų pavadinimai ir komandos')}
  <div class="opt" style="display:block"><b>Duomenys</b><small>Saugomi tik šiame telefone. Kartais pasidaryk kopiją.</small><div class="btnrow" style="margin-top:10px"><button class="btn soft sm" data-act="export">Atsisiųsti kopiją</button><label class="btn soft sm" style="cursor:pointer">Atkurti<input type="file" id="importFile" accept="application/json,.json" hidden></label></div>
  <button class="btn ghost" data-act="reimport" style="justify-content:flex-start;padding:0;margin-top:6px">Dar kartą perkelti istoriją iš senos versijos</button></div>
  ${ghHTML()}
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
    case 'gymLater': { const d = day(k); d.gymLater = !d.gymLater; save(); render(); break; }
    case 'noJump': { const d = day(k); d.noJump = !d.noJump; save(); keepScroll(); break; }
    case 'prio': prioSheet(); break;
    case 'prioSet': S.prio = { ...S.prio, [b.dataset.id]: +b.dataset.v }; save(); prioSheet(); keepScroll(); break;
    case 'prioReset': S.prio = {}; save(); prioSheet(); keepScroll(); break;
    case 'homeMore': homeOpen = !homeOpen; keepScroll(); break;
    case 'balMore': balOpen = !balOpen; keepScroll(); break;
    case 'zoneSwap': swapSheet('gym', b.dataset.id); break;
    case 'zoneStart': startZone(b.dataset.mode); break;
    case 'zoneRounds': S.zoneRounds = +b.dataset.n; save(); renderGymKeep(); break;
    case 'zoneUndo': { const { rec } = gymRec(); delete rec.ex.zone; save(); renderGymKeep(); break; }
    case 'exPlace': exPlace = b.dataset.place; exOpen = null; render(); window.scrollTo(0, 0); break;
    case 'exGroup': exOpen = exOpen === b.dataset.id ? null : b.dataset.id; keepScroll(); break;
    case 'exTick': exTick(b.dataset.place, b.dataset.id); break;
    case 'exSwap': swapSheet(b.dataset.place, b.dataset.id); break;
    case 'exPick': exPick(b.dataset.place, b.dataset.id, b.dataset.to); break;
    case 'note': noteSheet(b.dataset.name); break;
    case 'noteSave': noteSave(b.dataset.name); break;
    case 'ghConnect': ghConnect(); break;
    case 'ghShare': ghShare(); break;
    case 'ghCopy': ghCopy(); break;
    case 'ghSend': navigator.share({ title: 'stefit', url: $('#ghUrl').value }).catch(() => {}); break;
    case 'ghAccept': closeSheet(); if (ghFromLink.x) ghUse(ghFromLink.x).then(() => render()); break;
    case 'ghSync': ghPush(true); break;
    case 'ghOff': gh.token = ''; gh.status = ''; ghSave(); settingsSheet(); break;
    case 'gymToggle': gymOpen = gymOpen === b.dataset.id ? '__none' : b.dataset.id; renderGymKeep(); break;
    case 'gymWarm': { const { rec } = gymRec(); const it = gymItems(rec).find(x => x.id === b.dataset.id); const ex = exRec(rec, it); ex.done = !ex.done; if (ex.done) { const nx = gymItems(rec).find(x => !(rec.ex?.[x.id]?.done || (rec.ex?.[x.id]?.sets || []).filter(s => s.ok).length >= (x.sets || 1))); if (nx) gymOpen = nx.id; } save(); renderGymKeep(b.dataset.id); break; }
    case 'gymCardio': { const { rec } = gymRec(); const it = gymItems(rec).find(x => x.id === b.dataset.id); const ex = exRec(rec, it); const v = num($('#cardioMin')?.value); if (!v || v < 1) { toast('Įrašyk minutes.'); break; } ex.min = Math.round(v); ex.done = !ex.done || true; rec.cardioMin = ex.min; save(); renderGymKeep(); toast(`Įskaityta ${ex.min} min kardio.`); break; }
    case 'setOk': setOk(b.dataset.id, +b.dataset.i); break;
    case 'addSet': { const { rec } = gymRec(); const it = gymItems(rec).find(x => x.id === b.dataset.id); const ex = exRec(rec, it); while (ex.sets.length < it.sets) ex.sets.push({}); ex.sets.push({}); save(); renderGymKeep(); break; }
    case 'restAdd': if (S.rest) { S.rest.until = Math.max(S.rest.until, Date.now()) + 30000; S.rest.beeped = false; renderRest(); } break;
    case 'restStop': S.rest = null; renderRest(); break;
    case 'gymFinish': gymFinish(); break;
    case 'gymSave': { const { rec } = gymRec(); rec.status = 'done'; rec.finished = Date.now(); rec.cardioMin = gymCardio(rec); if (S.active?.gym) S.active = null; S.rest = null; S.view = null; save(); closeSheet(); beep('done'); setTab('today'); sheet('Salė atlikta! 💪', `<p class="sub">${esc(GYM[rec.plan].title)} išsaugota. Kitą kartą – ${rec.plan === 'A' ? 'Gym B' : 'Gym A'}. Įrašyti svoriai padės programai pasakyti, kada pridėti.</p><button class="btn" data-act="closeSheet" style="margin-top:16px">Gerai</button>`); break; }
    case 'gymDiscard': if (confirm('Ištrinti šios dienos salės įrašą?')) { const { k: gk } = gymRec(); if (S.active?.gym) S.active = null; delete day(gk).gym; S.view = null; S.viewGymDate = null; S.rest = null; save(); closeSheet(); setTab('today'); } break;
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
    case 'toggle': S.settings[b.dataset.key] = !S.settings[b.dataset.key]; save(); b.setAttribute('aria-checked', String(!!S.settings[b.dataset.key])); break;
    case 'export': { const a = document.createElement('a'); const url = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' })); a.href = url; a.download = `stefit2-${k}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1500); break; }
    case 'reimport': { const n = importV1(true); closeSheet(); render(); toast(n ? `Perkelta įrašų: ${n}` : 'Naujų įrašų nerasta.'); break; }
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset?.zkg) { (S.zoneKg ||= {})[t.dataset.zkg] = t.value.trim(); save(); return; }
  if (!t.dataset?.f) return;
  const { rec } = gymRec(); if (!rec) return;
  const it = gymItems(rec).find(x => x.id === t.dataset.id); const ex = exRec(rec, it);
  const s = (ex.sets[+t.dataset.i] ||= {}); s[t.dataset.f] = t.value.trim(); ex.name = it.name; save();
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset?.act === 'alt') {
    const { rec } = gymRec(); const it = GYM[rec.plan].items.find(x => x.id === t.dataset.id);
    const ex = exRec(rec, it); ex.name = t.value; ex.picked = true;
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
  // A gym visit left open on an earlier day is closed with what was ticked.
  for (const [x, d] of Object.entries(S.days)) if (x < today() && d.gym?.status === 'active' && Object.values(d.gym.ex || {}).some(e => (e.sets || []).some(s => s.ok))) { d.gym.status = 'done'; d.gym.cardioMin = gymCardio(d.gym); }
  save(); render(); if (gh.dirty) ghPush();
  if (n) toast(`Perkelta istorija iš senos versijos (${n} įrašai).`, 3500);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).then(reg => {
      const imgs = [...Object.values(MEDIA).flatMap(x => x.images || []), ...[...PL.YOGA.phases, ...Object.values(PL.YOGA.glue).map(segs => ({ segs }))].flatMap(p => p.segs.map(g => poseSrc(g.pose)))].filter(u => /^\.\//.test(u)).map(asset);
      const send = () => (reg.active || navigator.serviceWorker.controller)?.postMessage({ type: 'cache', urls: [...new Set(imgs)] });
      navigator.serviceWorker.addEventListener('controllerchange', send);
      if (reg.active) send(); else navigator.serviceWorker.ready.then(send);
    }).catch(() => {});
  }
  ghFromLink(); window.addEventListener('hashchange', ghFromLink);
  window.STEFIT2 = { S: () => S, timeline, homePlan, history, last7, advise, gymItems, weekStats, importV1, version: VERSION };
}
boot();
})();
