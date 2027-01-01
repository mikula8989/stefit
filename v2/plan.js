/* stefit home planner. Pure functions (no DOM, no storage), so node can test them.
   Every home session is built from the last 7 days: what is missing, what has to rest, what was done longest ago. */
(function (root) {
'use strict';
const W = (name, sec, o = {}) => ({ name, sec, ...o });
const S = { side: true }, A = { alt: true }, X = { extra: true };
const J = { jump: true };
const PREP = 10, MIN = 900, MAX = 1230;
const YOGA = typeof module !== 'undefined' && module.exports ? require('./yoga.js') : root.StefitYoga;
const yogaName = p => 'Yoga – ' + p.title;

/* ---------- home exercises ---------- */
// extra: not in the programme until it is ticked in "Pratimai". min: how many have to stay ticked.
const HOME = [
  { id: 'complex', title: 'Kompleksai visam kūnui', min: 4, items: [W('Reverse Lunge to Overhead Press', 40, A), W('Squat to Overhead Press', 40), W('Romanian Deadlift to Row', 40), W('Walkout to Push-up', 40), W('Renegade Row', 40, A), W('Glute Bridge with Floor Press', 40), W('Lunge with Rotation', 40, A), W('Lateral Lunge to Curl', 40, A)] },
  { id: 'pulse', title: 'Pulsas ir šuoliukai', min: 2, items: [W('Jump Squats', 30, J), W('Skater Jumps', 30, { ...A, ...J }), W('Jumping Jacks', 30, J), W('Mountain Climbers', 30, A), W('Low-Impact Burpees', 30), W('Lateral Steps with Reach', 30, A)] },
  { id: 'legs', title: 'Kojos ir sėdmenys', min: 3, items: [W('Goblet Squat', 40), W('Dumbbell Reverse Lunges', 40, A), W('Supported Split Squat', 50, S), W('Dumbbell Romanian Deadlift', 40), W('Glute Bridge', 40),
    W('Bodyweight Squats', 40, { ...X, cue: 'Pėdos pečių plotyje. Tūpk dubenį leisdama atgal ir žemyn, keliai seka pėdas. Ramus tempas, be svorio.' }), W('Supported Single-Leg RDL', 50, { ...S, ...X }), W('Dumbbell Step-ups', 40, { ...A, ...X }), W('Supported Cossack Squats', 40, { ...A, ...X }), W('Bodyweight Good Mornings', 40, X)] },
  { id: 'push', title: 'Krūtinė ir pečiai', min: 1, items: [W('Knee Push-ups', 40), W('Standing Dumbbell Shoulder Press', 40), W('Push-ups', 40), W('Seated Dumbbell Shoulder Press', 40, X)] },
  { id: 'pull', title: 'Nugara', min: 1, items: [W('Dumbbell Bent-over Row', 40), W('Single-Arm Dumbbell Row', 50, S)] },
  { id: 'coreF', title: 'Core: pilvo priekis', min: 1, items: [W('Dead Bug', 40, A), W('Reverse Crunch', 40), W('Bear Plank Shoulder Taps', 40, A), W('Plank Shoulder Taps', 40, A), W('Hollow Hold', 30), W('Lying Knee Raises', 40, X)] },
  { id: 'coreS', title: 'Core: šonai', min: 1, items: [W('Side Plank', 50, S), W('Side Plank Hip Lifts', 40, S), W('Russian Twist', 40, A), W('Dumbbell Woodchop', 50, S)] },
  { id: 'coreB', title: 'Core: nugaros apačia', min: 1, items: [W('Bird Dog', 40, A), W('Pilates Swimming', 30), W('Superman Hold', 30), W('Prone Back Extension', 40)] },
  { id: 'hipS', title: 'Core: klubų šonai', min: 1, items: [W('Fire Hydrant', 50, S), W('Clamshell', 50, S), W('Side-Lying Leg Raise', 50, S), W('Supported Hip Airplane', 50, S), W('Single Leg Balance & Reach', 50, S)] },
  { id: 'hipF', title: 'Core: klubų priekis ir vidinė šlaunų pusė', min: 1, items: [W('Seated Straight-Leg Lift', 40, A), W('Knee-Supported Copenhagen Plank', 40, S)] },
  { id: 'mobility', title: 'Mobilumas', min: 4, items: [W('Cat-Cow', 40), W('Quadruped Hip CARs', 50, S), W('Prone W Raises', 40), W('World’s Greatest Stretch', 50, S), W('Thread the Needle', 50, S), W('Adductor Rockbacks', 50, S), W('Wall Slides', 40), W('Open Book Rotations', 50, S), W('Shoulder CARs', 40, S), W('Prone Thoracic Extension', 40),
    W('90/90 Hip Switches', 40, { ...A, ...X }), W('Arm Circles', 40, X), W('Standing Leg Swings', 50, { ...S, ...X, cue: 'Laikykis atramos. Laisvai mojuok koja pirmyn ir atgal, liemuo ramus. Po signalo kita koja.' })] },
  { id: 'stretch', title: 'Tempimas', min: 4, items: [W('Hamstring Sweeps', 40, { ...A, sub: 'ham' }), W('Active Hamstring Stretch', 50, { ...S, sub: 'ham' }), W('Standing Elevated Hamstring Stretch', 50, { ...S, sub: 'ham' }), W('Seated Single Leg Hamstring Stretch', 50, { ...S, sub: 'ham' }), W('Half Split Stretch', 50, { ...S, sub: 'ham' }), W('Supine Hamstring Stretch', 50, { ...S, sub: 'ham' }),
    W('Half-Kneeling Hip Flexor Stretch', 60, { ...S, sub: 'hip' }), W('Pigeon Stretch', 60, { ...S, sub: 'hip' }), W('Supine Figure Four Stretch', 60, { ...S, sub: 'hip' }), W('Butterfly Stretch', 45, { sub: 'hip' }), W('Standing Quad Stretch', 50, { ...S, sub: 'hip' }),
    W('Doorway Chest Stretch', 50, { ...S, sub: 'upper' }), W('Child’s Pose with Side Reach', 50, { ...S, sub: 'upper' }), W('Puppy Pose', 40, { sub: 'upper' }), W('Downward Dog', 40, { sub: 'flow' }), W('Downward Dog to Upward Dog Flow', 50, { sub: 'flow' }),
    W('Calf Stretch', 50, { ...S, ...X, sub: 'ham' }), W('Standing Side Bend', 50, { ...S, ...X, sub: 'upper' })] },
  { id: 'calm', title: 'Atsipalaidavimas', min: 1, items: [W('Diaphragmatic Breathing', 60), W('Supine Windshield Wipers', 40, A), W('Happy Baby Pose', 45), W('Sphinx Pose', 30), W('Legs Up the Wall', 90)] },
  { id: 'yoga', title: 'Jogos sekos', min: 4, items: YOGA.phases.filter(p => p.kind === 'peak').map(p => W(yogaName(p), 0, { yoga: p.id, cue: 'Seka: ' + p.lt + '. ' + [...new Set(p.segs.map(g => g.name.split(' — ')[0]))].join(' → ') + '.' })) }
];
// stations of the free zone in the gym
const ZONE = [W('Box Jumps', 30, J), W('Box Step-overs', 40, A), W('Kettlebell Swings', 40), W('Incline Push-ups', 40), W('Farmer Carry', 40)];
const CORE = ['coreF', 'coreS', 'coreB', 'hipS', 'hipF'];
const ITEM = {}, GROUP_OF = {};
for (const i of ZONE) ITEM[i.name] = i;
for (const g of HOME) for (const i of g.items) { ITEM[i.name] = i; GROUP_OF[i.name] = g.id; }

/* ---------- what each exercise trains (share of one set) ---------- */
const TAGS = {
  'Goblet Squat': { quads: 1, glutes: .5 }, 'Dumbbell Reverse Lunges': { quads: 1, glutes: 1 }, 'Supported Split Squat': { quads: 1, glutes: 1 }, 'Dumbbell Romanian Deadlift': { hams: 1, glutes: 1 }, 'Glute Bridge': { glutes: 1, hams: .5 },
  'Bodyweight Squats': { quads: 1, glutes: .5 }, 'Supported Single-Leg RDL': { hams: 1, glutes: 1 }, 'Dumbbell Step-ups': { quads: 1, glutes: 1 }, 'Step-ups': { quads: 1, glutes: 1 }, 'Supported Cossack Squats': { quads: 1, glutes: 1 }, 'Bodyweight Good Mornings': { hams: 1, glutes: .5 },
  'Knee Push-ups': { chest: 1, shoulders: .5 }, 'Push-ups': { chest: 1, shoulders: .5 }, 'Standing Dumbbell Shoulder Press': { shoulders: 1 }, 'Seated Dumbbell Shoulder Press': { shoulders: 1 },
  'Dumbbell Bent-over Row': { back: 1 }, 'Single-Arm Dumbbell Row': { back: 1 },
  'Reverse Lunge to Overhead Press': { quads: 1, glutes: 1, shoulders: 1, pulse: 1 }, 'Squat to Overhead Press': { quads: 1, glutes: .5, shoulders: 1, pulse: 1 }, 'Romanian Deadlift to Row': { hams: 1, glutes: 1, back: 1, pulse: 1 }, 'Walkout to Push-up': { chest: 1, shoulders: .5, coreF: .5, pulse: 1 }, 'Renegade Row': { back: 1, coreF: .5, coreS: .5, pulse: 1 }, 'Glute Bridge with Floor Press': { glutes: 1, chest: 1, hams: .5, pulse: .5 }, 'Lunge with Rotation': { quads: 1, glutes: 1, coreS: 1, pulse: 1 }, 'Lateral Lunge to Curl': { quads: 1, glutes: 1, hipF: .5, pulse: 1 },
  'Jump Squats': { pulse: 1, quads: .5 }, 'Skater Jumps': { pulse: 1, hipS: .5 }, 'Jumping Jacks': { pulse: 1 }, 'Mountain Climbers': { pulse: 1, coreF: .5 }, 'Low-Impact Burpees': { pulse: 1, coreF: .3 }, 'Lateral Steps with Reach': { pulse: 1 },
  'Box Jumps': { pulse: 1, quads: .5, glutes: .5 }, 'Box Step-overs': { pulse: 1, quads: .5, glutes: .5 }, 'Kettlebell Swings': { hams: 1, glutes: 1, pulse: 1 }, 'Incline Push-ups': { chest: 1, shoulders: .5 }, 'Farmer Carry': { coreS: 1, back: .3, pulse: .5 },
  'Dead Bug': { coreF: 1 }, 'Reverse Crunch': { coreF: 1 }, 'Bear Plank Shoulder Taps': { coreF: 1 }, 'Plank Shoulder Taps': { coreF: 1, coreS: .3 }, 'Hollow Hold': { coreF: 1 }, 'Lying Knee Raises': { coreF: 1 },
  'Side Plank': { coreS: 1 }, 'Side Plank Hip Lifts': { coreS: 1 }, 'Russian Twist': { coreS: 1 }, 'Dumbbell Woodchop': { coreS: 1 }, 'Bird Dog': { coreB: 1 }, 'Pilates Swimming': { coreB: 1 }, 'Superman Hold': { coreB: 1 }, 'Prone Back Extension': { coreB: 1 },
  'Fire Hydrant': { hipS: 1 }, 'Clamshell': { hipS: 1 }, 'Side-Lying Leg Raise': { hipS: 1 }, 'Supported Hip Airplane': { hipS: 1 }, 'Single Leg Balance & Reach': { hipS: 1 }, 'Seated Straight-Leg Lift': { hipF: 1 }, 'Knee-Supported Copenhagen Plank': { hipF: 1, coreS: .3 },
  'Yoga': { mobility: .5 }, 'Kardio intervalai': { pulse: 1 },
  'Prone W Raises': { mobility: 1, back: .3 },
  'Leg Press': { quads: 1, glutes: .5 }, 'Hack Squat': { quads: 1, glutes: .5 }, 'Hip Abduction Machine': { hipS: 1, glutes: .5 }, 'Cable Hip Abduction': { hipS: 1, glutes: .5 }, 'Seated Leg Curl': { hams: 1 }, 'Lying Leg Curl': { hams: 1 }, 'Cable Pull-through': { glutes: 1, hams: 1 },
  'Assisted Pull-ups': { back: 1 }, 'Lat Pulldown': { back: 1 }, 'Single-Arm Cable Pulldown': { back: 1 }, 'Seated Cable Row': { back: 1 }, 'Chest-Supported Dumbbell Row': { back: 1 },
  'Machine Chest Press': { chest: 1, shoulders: .3 }, 'Dumbbell Bench Press': { chest: 1, shoulders: .3 }, 'Machine Shoulder Press': { shoulders: 1 },
  'Pallof Press': { coreS: 1 }, 'Cable Crunch': { coreF: 1 }, 'Captain’s Chair Knee Raises': { coreF: 1, hipF: .5 }, 'Wall Bar Knee Raises': { coreF: 1, hipF: .5 }
};
for (const g of HOME) if (['mobility', 'stretch', 'calm'].includes(g.id)) for (const i of g.items) TAGS[i.name] ||= { mobility: 1 };
const isOn = (active, n) => (active ? active(n) : !ITEM[n].extra);
const mainTag = n => Object.entries(TAGS[n] || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

/* ---------- weekly goals (sets in 7 days) ---------- */
const GOAL = {
  pulse: { t: 20, p: 3, label: 'Pulsas', of: 'pulsui' },
  glutes: { t: 13, p: 3, label: 'Sėdmenys', of: 'sėdmenims' }, quads: { t: 9, p: 3, label: 'Šlaunų priekis', of: 'šlaunų priekiui' }, hams: { t: 7, p: 3, label: 'Šlaunų galas', of: 'šlaunų galui' },
  back: { t: 8, p: 3, label: 'Nugara', of: 'nugarai' }, chest: { t: 6, p: 2.5, label: 'Krūtinė', of: 'krūtinei' }, shoulders: { t: 6, p: 2, label: 'Pečiai', of: 'pečiams' },
  coreF: { t: 9, p: 2.5, label: 'Pilvo priekis', of: 'pilvo priekiui' }, coreS: { t: 10, p: 2.5, label: 'Šonai', of: 'šonams' }, coreB: { t: 7, p: 2.5, label: 'Nugaros apačia', of: 'nugaros apačiai' }, hipS: { t: 9, p: 2.5, label: 'Klubų šonai', of: 'klubų šonams' }, hipF: { t: 6, p: 2.5, label: 'Klubų priekis', of: 'klubų priekiui' },
  mobility: { t: 35, p: 1, label: 'Joga ir mobilumas', of: 'mobilumui' }
};
// What matters more or less to her: -2 min, -1 less, 0 normal, 1 more, 2 max. Changes the weekly goals and the mix of days.
const PRIO = [
  { id: 'sweat', label: 'Prakaitas ir pulsas', groups: ['pulse'] },
  { id: 'legs', label: 'Kojos ir sėdmenys', groups: ['glutes', 'quads', 'hams'] },
  { id: 'upper', label: 'Rankos, pečiai ir nugara', groups: ['back', 'chest', 'shoulders'] },
  { id: 'core', label: 'Core ir klubai', groups: CORE },
  { id: 'yoga', label: 'Joga ir lankstumas', groups: ['mobility'] }
];
// The same answer everywhere means no priority at all.
const levels = prio => { const v = PRIO.map(x => Math.max(-2, Math.min(2, Math.round(prio?.[x.id] || 0)))), same = v.every(x => x === v[0]); return Object.fromEntries(PRIO.map((x, i) => [x.id, same ? 0 : v[i]])); };
function goals(prio) {
  const lv = levels(prio), out = {};
  for (const x of PRIO) for (const g of x.groups) { const k = { '-2': .3, '-1': .6, 0: 1, 1: 1.5, 2: 2 }[lv[x.id]]; out[g] = { ...GOAL[g], t: Math.round(GOAL[g].t * k), p: GOAL[g].p * k }; }
  return Object.fromEntries(Object.keys(GOAL).map(g => [g, out[g]]));
}
const LEGS = ['quads', 'glutes', 'hams'];
const dayNum = k => Math.round(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)) / 864e5);
function tagSets(sets) { const o = {}; for (const [n, c] of Object.entries(sets || {})) for (const [t, v] of Object.entries(TAGS[n] || {})) o[t] = (o[t] || 0) + v * c; return o; }
function rng(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- history: [{ date, kind: 'home'|'gym', type, sets: {name: n} }] ---------- */
function state(date, history) {
  const d0 = dayNum(date), done = {}, byDay = {}, last = {}, kinds = {}, yoga = {}, jumpDays = new Set();
  for (const e of history || []) {
    const ago = d0 - dayNum(e.date); if (ago < 0 || ago > 20) continue;
    (kinds[ago] ||= []).push(e.kind === 'gym' ? 'GYM' : e.type);
    const t = tagSets(e.sets);
    byDay[ago] ||= {};
    for (const [g, n] of Object.entries(t)) { byDay[ago][g] = (byDay[ago][g] || 0) + n; if (ago <= 6) done[g] = (done[g] || 0) + n; }
    for (const n of Object.keys(e.sets || {})) { last[n] = Math.min(last[n] ?? 99, ago); if (ITEM[n]?.jump && ago <= 6) jumpDays.add(ago); }
    for (const id of e.yoga || []) yoga[id] = Math.min(yoga[id] ?? 99, ago);
  }
  const sum = (ago, gs) => gs.reduce((a, g) => a + (byDay[ago]?.[g] || 0), 0);
  const gym = ago => (kinds[ago] || []).includes('GYM');
  const rest = {};
  for (const ago of [0, 1]) {
    if (gym(ago) || sum(ago, LEGS) >= 3) LEGS.forEach(g => { rest[g] = true; });
    for (const g of ['back', 'chest', 'shoulders']) if (sum(ago, [g]) >= 2) rest[g] = true;
  }
  const hard = ago => (kinds[ago] || []).some(t => t === 'GYM' || t === 'STR' || t === 'HIT');
  const easy = ago => !kinds[ago] || kinds[ago].every(t => ['FLEX', 'REC', 'PRE', 'YOGA'].includes(t));
  let hardRun = 0, run = 0;
  for (let a = 1; a <= 7 && hard(a); a++) hardRun++;
  for (let a = 1; a <= 7 && !easy(a); a++) run++;
  const count = t => [0, 1, 2, 3, 4, 5, 6].filter(a => kinds[a]?.includes(t)).length;
  return { done, last, rest, kinds, yoga, hits: count('HIT') + count('STR'), gyms: count('GYM'), jumpOk: !jumpDays.has(0) && !jumpDays.has(1) && jumpDays.size < 3, gymToday: gym(0), gymYesterday: gym(1), light: hardRun >= 3 || run >= 6 };
}
const balance = (date, history, prio) => { const s = state(date, history); return Object.entries(goals(prio)).map(([id, g]) => ({ id, label: g.label, done: Math.round((s.done[id] || 0) * 10) / 10, target: g.t })); };

/* ---------- timing ---------- */
function timeline(T) {
  const ph = [];
  const push = (kind, dur, o) => ph.push({ kind, dur, ...o });
  const block = (b, sec) => { push('prep', PREP, { ex: b.name, section: sec }); push('work', b.sec, { ex: b.name, side: !!b.side, alt: !!b.alt, cue: b.cue, section: sec }); };
  (T.warm || []).forEach(b => block(b, 'Apšilimas'));
  (T.flow || []).forEach(b => block(b, T.title));
  const blocks = T.blocks || (T.circuit ? [T.circuit] : []);
  blocks.forEach((c, n) => {
    for (let r = 1; r <= c.rounds; r++) c.items.forEach((b, i) => {
      const sec = `${blocks.length > 1 ? `${n + 1} blokas · ` : ''}Ratas ${r}/${c.rounds}`;
      if (r === 1 && i === 0) push('prep', n ? 30 : PREP, { ex: b.name, section: n ? `${n + 1} blokas` : sec });
      push('work', b.sec, { ex: b.name, side: !!b.side, alt: !!b.alt, cue: b.cue, section: sec, round: r });
      const last = i === c.items.length - 1;
      const rest = !last ? c.rest : r < c.rounds ? c.roundRest : 0;
      if (rest) push('rest', rest, { ex: (last ? c.items[0] : c.items[i + 1]).name, section: last ? 'Rato pertrauka' : sec });
    });
  });
  (T.cool || []).forEach(b => block(b, 'Tempimas'));
  if (T.yoga) {
    push('prep', PREP, { ex: T.yoga.segs[0].name, pose: T.yoga.segs[0].pose, section: 'Joga' });
    T.yoga.segs.forEach(g => push('work', g.sec, { ex: g.name, pose: g.pose, cue: g.cue, section: 'Joga · ' + T.yoga.title, yoga: true }));
  }
  (T.end || []).forEach(b => block(b, 'Pabaiga'));
  let t = 0; for (const p of ph) { p.t = t; t += p.dur; }
  return { ph, total: t };
}

/* ---------- yoga: opening → sun salutation → main sequences on both sides → closing, joined by real transitions ---------- */
function joinYoga(parts) {
  const out = []; let pos = null;
  const add = x => { const l = out[out.length - 1]; if (l && l.pose === x.pose && l.name === x.name) { l.sec = Math.max(l.sec, x.sec); l.cue = x.cue || l.cue; } else out.push({ ...x }); };
  for (const p of parts) {
    if (pos && pos !== p.from) { const g = YOGA.glue[pos + '>' + p.from]; if (!g) return null; g.forEach(add); }
    p.segs.forEach(add); pos = p.to;
  }
  return out;
}
// peaks: how many main sequences. calm: the legs or the whole body already worked, so fewer standing poses and less weight on the hands.
function makeYoga({ seed, last, active, target, peaks, calm }) {
  const r = rng(seed + ':yoga:' + peaks), by = k => YOGA.phases.filter(p => p.kind === k), base = new Set(YOGA.base);
  let pk = by('peak').filter(p => isOn(active, yogaName(p))); if (!pk.length) pk = by('peak');
  const pick = a => a[Math.floor(r() * a.length)];
  let best = null;
  for (let n = 0; n < 700; n++) {
    const parts = [pick(by('open')), pick(by('build')), ...Array.from({ length: Math.min(peaks, pk.length) }, () => pick(pk)), pick(by('close'))];
    if (new Set(parts).size < parts.length || parts.filter(p => p.lunge).length > 1) continue;
    const fam = parts.map(p => p.family).filter(Boolean); if (new Set(fam).size < fam.length) continue;
    const seen = new Set(); let clash = false;
    for (const p of parts) { const ks = new Set(p.segs.map(g => g.pose).filter(k => !base.has(k))); for (const k of ks) { if (seen.has(k)) clash = true; seen.add(k); } }
    if (clash && peaks < 3) continue;
    const segs = joinYoga(parts); if (!segs) continue;
    const raw = segs.reduce((a, g) => a + g.sec, 0), hold = segs.filter(g => g.sec >= 15).reduce((a, g) => a + g.sec, 0);
    const k = Math.max(1, Math.min(1.5, 1 + (target - raw) / hold));
    segs.forEach(g => { if (g.sec >= 15) g.sec = Math.round(g.sec * k); });
    const t = segs.reduce((a, g) => a + g.sec, 0);
    let score = Math.abs(t - target) / 5 + (clash ? 12 : 0) + r() * 8;
    for (const p of parts) { const ago = last[p.id]; if (ago != null) score += (p.kind === 'peak' ? 45 : 14) / Math.max(1, ago); if (calm) score += (p.legs || 0) * 7 + (p.hands || 0) * 4; }
    if (!best || score < best.score) best = { score, parts, segs };
  }
  const mains = best.parts.filter(p => p.kind === 'peak');
  return { ids: best.parts.map(p => p.id), title: mains.length === 1 ? mains[0].title : mains.length ? 'visas kūnas' : 'trumpa seka', flow: best.parts.map(p => p.lt), segs: best.segs };
}

/* ---------- the planner ---------- */
const PRE = {
  A: ['Cat-Cow', 'Prone W Raises', 'Quadruped Hip CARs', 'Adductor Rockbacks', 'Wall Slides', 'Thread the Needle', 'Half-Kneeling Hip Flexor Stretch', 'Child’s Pose with Side Reach', 'Downward Dog'],
  B: ['Cat-Cow', 'Hamstring Sweeps', 'Quadruped Hip CARs', 'World’s Greatest Stretch', 'Open Book Rotations', 'Wall Slides', 'Half-Kneeling Hip Flexor Stretch', 'Butterfly Stretch', 'Downward Dog']
};
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ir ' + a[a.length - 1];
// o: { date, history, active(name) → bool, gymLater, gymPlan }
function build(o) {
  const goal = goals(o.prio), lv = levels(o.prio);
  const st = state(o.date, o.history), r = rng(o.date), jit = {};
  const on = {}; for (const g of HOME) { on[g.id] = g.items.filter(i => isOn(o.active, i.name)); g.items.forEach(i => { jit[i.name] = r(); }); }
  const used = new Set();
  const since = n => st.last[n] ?? 21;
  // the one done longest ago first
  const oldest = (arr, n) => { const out = arr.filter(i => !used.has(i.name)).sort((a, b) => since(b.name) - since(a.name) || jit[a.name] - jit[b.name]).slice(0, n); out.forEach(i => used.add(i.name)); return out; };
  const sub = s => on.stretch.filter(i => i.sub === s);
  const clean = i => { const { extra, sub: _, jump, ...x } = i; return x; };
  const out = T => { for (const k of ['warm', 'flow', 'cool']) if (T[k]) T[k] = T[k].map(clean); if (T.end) T.end = T.end.map(clean); for (const c of [T.circuit, ...(T.blocks || [])]) if (c) c.items = c.items.map(clean); return T; };
  const fill = (T, key, min) => { const pool = [...on.mobility, ...on.stretch, ...on.calm]; while (timeline(T).total < min) { const x = oldest(pool, 1)[0]; if (!x) break; T[key].push(x); } return T; };
  const resting = LEGS.some(g => st.rest[g]);

  if (o.gymLater && !st.gymToday) {
    const plan = o.gymPlan || 'A', flow = PRE[plan].filter(n => isOn(o.active, n)).map(n => ITEM[n]); flow.forEach(i => used.add(i.name));
    return out(fill({ type: 'PRE', title: 'Mobilumas prieš salę', tag: 'Lengvai, kad kojos liktų šviežios', why: 'Šiandien dar eisi į salę, todėl namie tik paruošiam sąnarius.', flow }, 'flow', 420));
  }
  const restTxt = st.gymToday ? 'Salė šiandien jau padaryta' : st.gymYesterday ? 'Vakar buvai salėje' : resting ? 'Vakar dirbai sunkiai' : '';
  const yogaDay = why => {
    const end = oldest(on.calm, 1);
    const y = makeYoga({ seed: o.date, last: st.yoga, active: o.active, target: 980 - end.reduce((a, i) => a + i.sec + PREP, 0), peaks: 3, calm: resting || st.light });
    return out({ type: 'YOGA', title: 'Joga visam kūnui', tag: 'Lėta tėkmė su perėjimais', why, yoga: y, end });
  };
  if (st.light && !st.gymToday) return yogaDay('Kelias dienas iš eilės dirbai sunkiai, todėl šiandien kūnas atsigauna.');
  if (st.gymToday) return yogaDay(restTxt + ', todėl namie tik joga. Ji nebūtina.');

  const def = {}; for (const [g, x] of Object.entries(goal)) def[g] = Math.max(0, x.t - (st.done[g] || 0));
  const short = Object.keys(goal).filter(g => g !== 'mobility' && def[g] >= 1).sort((a, b) => goal[b].p * def[b] / goal[b].t - goal[a].p * def[a] / goal[a].t);
  const coreAll = CORE.flatMap(g => on[g]);
  // Also when a goal is already met: a bit more of what she wants more, less of what she wants less.
  const like = n => { let w = 0, all = 0; for (const [t, v] of Object.entries(TAGS[n])) { const l = lv[PRIO.find(x => x.groups.includes(t)).id]; all += v; w += v * { '-2': -.97, '-1': -.5, 0: 0, 1: .35, 2: .8 }[l]; } return w / all; };
  const gain = (i, rounds) => {
    let g = .02; for (const [t, v] of Object.entries(TAGS[i.name])) g += goal[t].p * Math.min(v * rounds, def[t]) / goal[t].t;
    g *= 1 + like(i.name);
    const s = since(i.name); return g * (s <= 1 ? .3 : s === 2 ? .6 : s === 3 ? .85 : 1 + Math.min(s - 4, 12) * .06) * (.96 + .08 * jit[i.name]);
  };
  const best = (arr, rounds) => {
    const c = arr.filter(i => !used.has(i.name)).map(i => ({ i, g: gain(i, rounds) })).sort((a, b) => b.g - a.g)[0];
    if (!c) return null; used.add(c.i.name); for (const [t, v] of Object.entries(TAGS[c.i.name])) def[t] = Math.max(0, def[t] - v * rounds); return c.i;
  };
  const y = st.kinds[1] || [], need = gs => gs.reduce((a, g) => a + Math.max(0, goal[g].t - (st.done[g] || 0)) / goal[g].t, 0) / gs.length;

  // Complexes: the heart rate goes up, the whole body works. Never the day after the gym or another hard day.
  if (!resting && !st.rest.back && !st.rest.chest && !st.rest.shoulders && st.hits < Math.max(1, 4 - Math.min(3, st.gyms) + lv.sweat)) {
    const jumps = st.jumpOk && !o.noJump, pulse = on.pulse.filter(i => jumps || !i.jump);
    const a = best(on.complex, 2), upper = ['back', 'chest', 'shoulders'], light = lv.upper < -1 ? [...on.complex, ...on.legs].filter(i => !upper.some(t => TAGS[i.name][t])) : on.complex;
    const b = best(light.filter(i => mainTag(i.name) !== mainTag(a?.name)), 2) || best(on.complex, 2);
    const strong = [...(lv.legs > 1 ? on.legs : []), ...(lv.upper > 1 ? [...on.push, ...on.pull] : [])], lift = [...on.complex, ...on.legs, ...on.push, ...on.pull];
    const c = best(strong.length ? strong : lift, 2);
    const easyP = pulse.filter(i => !i.jump), p = lv.sweat < -1 ? null : oldest(pulse.some(i => i.jump) ? pulse.filter(i => i.jump) : pulse, 1)[0];
    const p2 = lv.sweat > 0 ? oldest(easyP, 1)[0] : null;
    // Two stations belong to the core. At the extremes they go to what she wants most.
    const c1 = lv.core > -2 && (lv.sweat < 2 || lv.core > 1) ? best(coreAll, 2) : lv.sweat > 1 ? oldest(easyP, 1)[0] : best(lift, 2);
    const c2 = strong.length && lv.core < 2 ? best(strong, 2) : best(coreAll.filter(i => GROUP_OF[i.name] !== GROUP_OF[c1?.name]), 2);
    const c3 = lv.core > 1 ? best(coreAll, 2) : null, stretchOnly = lv.yoga < -1;
    const block = items => ({ rounds: 2, rest: 20, roundRest: 20, items: items.filter(Boolean).map(i => ({ ...i, sec: Math.min(i.sec, 40) })) });
    const T = { type: 'HIT', title: 'Kompleksai visam kūnui', tag: stretchOnly ? 'Pulsas · jėga' : 'Pulsas · jėga · joga', why: `Per 7 dienas labiausiai trūksta darbo ${list((short.length ? short : ['pulse']).slice(0, 2).map(g => goal[g].of))}. Du blokai po 2 ratus, pabaigoje ${stretchOnly ? 'trumpas tempimas' : 'joga'}.`, jumps: !!p?.jump,
      warm: oldest(on.mobility, 2), blocks: [block([p || c3, a, c1]), block([p2, b, c, c2, p && !p2 ? c3 : null])] };
    if (stretchOnly) T.cool = [...oldest([...sub('ham'), ...sub('hip')], 1), ...oldest([...sub('upper'), ...sub('flow')], 1)];
    else T.yoga = makeYoga({ seed: o.date, last: st.yoga, active: o.active, target: lv.yoga > 1 && !p2 && !c3 ? 480 : lv.yoga > 0 ? 400 : lv.yoga < 0 ? 200 : 290, peaks: lv.yoga < 0 ? 0 : 1, calm: true });
    return out(T);
  }

  const ago = t => Math.min(99, ...Object.keys(st.kinds).filter(a => st.kinds[a].includes(t)).map(Number));
  const wasYoga = y.some(t => ['YOGA', 'FLEX', 'REC'].includes(t));
  const lean = lv.core - lv.yoga, moreCore = need(CORE) > need(['mobility']) || (need(CORE) === need(['mobility']) && ago('CORE') >= Math.min(ago('YOGA'), ago('FLEX')));
  // Yoga first: a core day only when the last one is long ago. Core first: every time, except two days in a row.
  if (!y.includes('CORE') && (lean > 0 || (lean < 0 ? ago('CORE') >= 4 - 2 * lean : wasYoga || moreCore))) {
    // one exercise from every part of the core, the weakest part first
    const items = CORE.map(g => ({ g, n: def[g] / goal[g].t })).sort((a, b) => b.n - a.n).map(x => best(on[x.g], 3)).filter(Boolean);
    const T = { type: 'CORE', title: 'Core ir klubai', tag: 'Priekis · šonai · nugara · klubai', why: `${restTxt ? restTxt + ', todėl šiandien' : 'Šiandien'} core iš visų pusių: pilvas, šonai, nugaros apačia ir klubai.`, warm: oldest(on.mobility, 1), circuit: { rounds: lv.core > 1 ? 4 : lv.core < -1 ? 2 : 3, rest: 15, roundRest: 20, items }, cool: lv.core > 1 ? [] : [...oldest([...sub('ham'), ...sub('hip')], 1), ...oldest([...sub('upper'), ...sub('flow')], 1)] };
    return out(fill(T, 'cool', MIN));
  }
  return yogaDay(`${restTxt ? restTxt + ', todėl šiandien' : 'Šiandien'} lėta joga visam kūnui.`);
}

/* Older saved sessions have no exercise list: credit them roughly by their kind. */
const OLD = {
  STR: { 'Goblet Squat': 3, 'Dumbbell Romanian Deadlift': 3, 'Knee Push-ups': 3, 'Dumbbell Bent-over Row': 3, 'Dead Bug': 3, 'Cat-Cow': 4 },
  CORE: { 'Dead Bug': 2, 'Side Plank': 2, 'Reverse Crunch': 2, 'Bird Dog': 2, 'Dumbbell Woodchop': 2, 'Cat-Cow': 4 }, FLEX: { 'Cat-Cow': 10 }, PRE: { 'Cat-Cow': 9 }, REC: { 'Cat-Cow': 8 }
};
const ALIAS = { TONE: 'STR', G1: 'STR', G2: 'STR', COMP: 'STR', PIL: 'CORE', MOB: 'PRE', v1: 'CORE' };
const kindOf = t => ALIAS[t] || t;
function oldSets(tpl, partial) { const o = { ...(OLD[kindOf(tpl)] || OLD.FLEX) }; if (partial) for (const k in o) o[k] /= 2; return o; }

const api = { PRIO, levels, goals, CORE, ZONE, YOGA, yogaName, makeYoga, HOME, ITEM, GROUP_OF, TAGS, GOAL, LEGS, mainTag, tagSets, state, balance, timeline, build, kindOf, oldSets };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StefitPlan = api;
})(typeof window !== 'undefined' ? window : this);
