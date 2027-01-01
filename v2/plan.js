/* stefit home planner. Pure functions (no DOM, no storage), so node can test them.
   Every home session is built from the last 7 days: what is missing, what has to rest, what was done longest ago. */
(function (root) {
'use strict';
const W = (name, sec, o = {}) => ({ name, sec, ...o });
const S = { side: true }, A = { alt: true }, X = { extra: true };
const PREP = 10, MIN = 900, MAX = 1200;

/* ---------- home exercises ---------- */
// extra: not in the programme until it is ticked in "Pratimai". min: how many have to stay ticked.
const HOME = [
  { id: 'legs', title: 'Kojos ir sėdmenys', min: 3, items: [W('Goblet Squat', 40), W('Dumbbell Reverse Lunges', 40, A), W('Supported Split Squat', 50, S), W('Dumbbell Romanian Deadlift', 40), W('Glute Bridge', 40),
    W('Bodyweight Squats', 40, { ...X, cue: 'Pėdos pečių plotyje. Tūpk dubenį leisdama atgal ir žemyn, keliai seka pėdas. Ramus tempas, be svorio.' }), W('Supported Single-Leg RDL', 50, { ...S, ...X }), W('Dumbbell Step-ups', 40, { ...A, ...X }), W('Supported Cossack Squats', 40, { ...A, ...X }), W('Bodyweight Good Mornings', 40, X)] },
  { id: 'push', title: 'Krūtinė ir pečiai', min: 1, items: [W('Knee Push-ups', 40), W('Standing Dumbbell Shoulder Press', 40), W('Push-ups', 40), W('Seated Dumbbell Shoulder Press', 40, X)] },
  { id: 'pull', title: 'Nugara', min: 1, items: [W('Dumbbell Bent-over Row', 40), W('Single-Arm Dumbbell Row', 50, S)] },
  { id: 'core', title: 'Pilvas ir pusiausvyra', min: 3, items: [W('Dead Bug', 40, A), W('Side Plank', 50, S), W('Reverse Crunch', 40), W('Bird Dog', 40, A), W('Bear Plank Shoulder Taps', 40, A), W('Pilates Swimming', 30), W('Dumbbell Woodchop', 50, S), W('Supported Hip Airplane', 50, S), W('Single Leg Balance & Reach', 50, S), W('Lying Knee Raises', 40, X)] },
  { id: 'mobility', title: 'Mobilumas', min: 4, items: [W('Cat-Cow', 40), W('Quadruped Hip CARs', 50, S), W('Prone W Raises', 40), W('World’s Greatest Stretch', 50, S), W('Thread the Needle', 50, S), W('Adductor Rockbacks', 50, S), W('Wall Slides', 40), W('Open Book Rotations', 50, S), W('Shoulder CARs', 40, S), W('Prone Thoracic Extension', 40),
    W('90/90 Hip Switches', 40, { ...A, ...X }), W('Arm Circles', 40, X), W('Standing Leg Swings', 50, { ...S, ...X, cue: 'Laikykis atramos. Laisvai mojuok koja pirmyn ir atgal, liemuo ramus. Po signalo kita koja.' })] },
  { id: 'stretch', title: 'Tempimas', min: 4, items: [W('Hamstring Sweeps', 40, { ...A, sub: 'ham' }), W('Active Hamstring Stretch', 50, { ...S, sub: 'ham' }), W('Standing Elevated Hamstring Stretch', 50, { ...S, sub: 'ham' }), W('Seated Single Leg Hamstring Stretch', 50, { ...S, sub: 'ham' }), W('Half Split Stretch', 50, { ...S, sub: 'ham' }), W('Supine Hamstring Stretch', 50, { ...S, sub: 'ham' }),
    W('Half-Kneeling Hip Flexor Stretch', 60, { ...S, sub: 'hip' }), W('Pigeon Stretch', 60, { ...S, sub: 'hip' }), W('Supine Figure Four Stretch', 60, { ...S, sub: 'hip' }), W('Butterfly Stretch', 45, { sub: 'hip' }), W('Standing Quad Stretch', 50, { ...S, sub: 'hip' }),
    W('Doorway Chest Stretch', 50, { ...S, sub: 'upper' }), W('Child’s Pose with Side Reach', 50, { ...S, sub: 'upper' }), W('Puppy Pose', 40, { sub: 'upper' }), W('Downward Dog', 40, { sub: 'flow' }), W('Downward Dog to Upward Dog Flow', 50, { sub: 'flow' }),
    W('Calf Stretch', 50, { ...S, ...X, sub: 'ham' }), W('Standing Side Bend', 50, { ...S, ...X, sub: 'upper' })] },
  { id: 'calm', title: 'Atsipalaidavimas', min: 1, items: [W('Diaphragmatic Breathing', 60), W('Supine Windshield Wipers', 40, A), W('Happy Baby Pose', 45), W('Sphinx Pose', 30), W('Legs Up the Wall', 90)] }
];
const ITEM = {}, GROUP_OF = {};
for (const g of HOME) for (const i of g.items) { ITEM[i.name] = i; GROUP_OF[i.name] = g.id; }

/* ---------- what each exercise trains (share of one set) ---------- */
const TAGS = {
  'Goblet Squat': { quads: 1, glutes: .5 }, 'Dumbbell Reverse Lunges': { quads: 1, glutes: 1 }, 'Supported Split Squat': { quads: 1, glutes: 1 }, 'Dumbbell Romanian Deadlift': { hams: 1, glutes: 1 }, 'Glute Bridge': { glutes: 1, hams: .5 },
  'Bodyweight Squats': { quads: 1, glutes: .5 }, 'Supported Single-Leg RDL': { hams: 1, glutes: 1 }, 'Dumbbell Step-ups': { quads: 1, glutes: 1 }, 'Step-ups': { quads: 1, glutes: 1 }, 'Supported Cossack Squats': { quads: 1, glutes: 1 }, 'Bodyweight Good Mornings': { hams: 1, glutes: .5 },
  'Knee Push-ups': { chest: 1, shoulders: .5 }, 'Push-ups': { chest: 1, shoulders: .5 }, 'Standing Dumbbell Shoulder Press': { shoulders: 1 }, 'Seated Dumbbell Shoulder Press': { shoulders: 1 },
  'Dumbbell Bent-over Row': { back: 1 }, 'Single-Arm Dumbbell Row': { back: 1 },
  'Dead Bug': { core: 1 }, 'Side Plank': { core: 1 }, 'Reverse Crunch': { core: 1 }, 'Bird Dog': { core: 1, glutes: .3 }, 'Bear Plank Shoulder Taps': { core: 1, shoulders: .3 }, 'Pilates Swimming': { core: .6, back: .4 }, 'Dumbbell Woodchop': { core: 1 }, 'Supported Hip Airplane': { core: .6, glutes: .5 }, 'Single Leg Balance & Reach': { core: .6, glutes: .5 }, 'Lying Knee Raises': { core: 1 },
  'Prone W Raises': { mobility: 1, back: .3 },
  'Leg Press': { quads: 1, glutes: .5 }, 'Hack Squat': { quads: 1, glutes: .5 }, 'Hip Abduction Machine': { glutes: 1 }, 'Cable Hip Abduction': { glutes: 1 }, 'Seated Leg Curl': { hams: 1 }, 'Lying Leg Curl': { hams: 1 }, 'Cable Pull-through': { glutes: 1, hams: 1 },
  'Assisted Pull-ups': { back: 1 }, 'Lat Pulldown': { back: 1 }, 'Single-Arm Cable Pulldown': { back: 1 }, 'Seated Cable Row': { back: 1 }, 'Chest-Supported Dumbbell Row': { back: 1 },
  'Machine Chest Press': { chest: 1, shoulders: .3 }, 'Dumbbell Bench Press': { chest: 1, shoulders: .3 }, 'Machine Shoulder Press': { shoulders: 1 },
  'Pallof Press': { core: 1 }, 'Cable Crunch': { core: 1 }, 'Captain’s Chair Knee Raises': { core: 1 }, 'Wall Bar Knee Raises': { core: 1 }
};
for (const g of HOME) if (['mobility', 'stretch', 'calm'].includes(g.id)) for (const i of g.items) TAGS[i.name] ||= { mobility: 1 };
const mainTag = n => Object.entries(TAGS[n] || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

/* ---------- weekly goals: what a full week of the previous programme gave ---------- */
const GOAL = {
  glutes: { t: 14, p: 3, label: 'Sėdmenys', of: 'sėdmenims' }, quads: { t: 8, p: 3, label: 'Šlaunų priekis', of: 'šlaunų priekiui' }, hams: { t: 7, p: 3, label: 'Šlaunų galas', of: 'šlaunų galui' },
  back: { t: 9, p: 3, label: 'Nugara', of: 'nugarai' }, core: { t: 20, p: 2.5, label: 'Pilvas', of: 'pilvui' },
  chest: { t: 5, p: 2, label: 'Krūtinė', of: 'krūtinei' }, shoulders: { t: 5, p: 2, label: 'Pečiai', of: 'pečiams' }, mobility: { t: 35, p: 1, label: 'Mobilumas', of: 'mobilumui' }
};
const LEGS = ['quads', 'glutes', 'hams'];
const dayNum = k => Math.round(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)) / 864e5);
function tagSets(sets) { const o = {}; for (const [n, c] of Object.entries(sets || {})) for (const [t, v] of Object.entries(TAGS[n] || {})) o[t] = (o[t] || 0) + v * c; return o; }
function rng(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- history: [{ date, kind: 'home'|'gym', type, sets: {name: n} }] ---------- */
function state(date, history) {
  const d0 = dayNum(date), done = {}, byDay = {}, last = {}, kinds = {};
  for (const e of history || []) {
    const ago = d0 - dayNum(e.date); if (ago < 0 || ago > 20) continue;
    (kinds[ago] ||= []).push(e.kind === 'gym' ? 'GYM' : e.type);
    const t = tagSets(e.sets);
    byDay[ago] ||= {};
    for (const [g, n] of Object.entries(t)) { byDay[ago][g] = (byDay[ago][g] || 0) + n; if (ago <= 6) done[g] = (done[g] || 0) + n; }
    for (const n of Object.keys(e.sets || {})) last[n] = Math.min(last[n] ?? 99, ago);
  }
  const sum = (ago, gs) => gs.reduce((a, g) => a + (byDay[ago]?.[g] || 0), 0);
  const gym = ago => (kinds[ago] || []).includes('GYM');
  const rest = {};
  for (const ago of [0, 1]) {
    if (gym(ago) || sum(ago, LEGS) >= 3) LEGS.forEach(g => { rest[g] = true; });
    for (const g of ['back', 'chest', 'shoulders']) if (sum(ago, [g]) >= 2) rest[g] = true;
  }
  const hard = ago => (kinds[ago] || []).some(t => t === 'GYM' || t === 'STR');
  const easy = ago => !kinds[ago] || kinds[ago].every(t => ['FLEX', 'REC', 'PRE'].includes(t));
  let hardRun = 0, run = 0;
  for (let a = 1; a <= 7 && hard(a); a++) hardRun++;
  for (let a = 1; a <= 7 && !easy(a); a++) run++;
  return { done, last, rest, kinds, gymToday: gym(0), gymYesterday: gym(1), light: hardRun >= 3 || run >= 6 };
}
const balance = (date, history) => { const s = state(date, history); return Object.entries(GOAL).map(([id, g]) => ({ id, label: g.label, done: Math.round((s.done[id] || 0) * 10) / 10, target: g.t })); };

/* ---------- timing ---------- */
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

/* ---------- the planner ---------- */
const PRE = {
  A: ['Cat-Cow', 'Prone W Raises', 'Quadruped Hip CARs', 'Adductor Rockbacks', 'Wall Slides', 'Thread the Needle', 'Half-Kneeling Hip Flexor Stretch', 'Child’s Pose with Side Reach', 'Downward Dog'],
  B: ['Cat-Cow', 'Hamstring Sweeps', 'Quadruped Hip CARs', 'World’s Greatest Stretch', 'Open Book Rotations', 'Wall Slides', 'Half-Kneeling Hip Flexor Stretch', 'Butterfly Stretch', 'Downward Dog']
};
const isOn = (active, n) => (active ? active(n) : !ITEM[n].extra);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ir ' + a[a.length - 1];
// o: { date, history, active(name) → bool, gymLater, gymPlan }
function build(o) {
  const st = state(o.date, o.history), r = rng(o.date), jit = {};
  const on = {}; for (const g of HOME) { on[g.id] = g.items.filter(i => isOn(o.active, i.name)); g.items.forEach(i => { jit[i.name] = r(); }); }
  const used = new Set();
  const since = n => st.last[n] ?? 21;
  // the one done longest ago first
  const oldest = (arr, n) => { const out = arr.filter(i => !used.has(i.name)).sort((a, b) => since(b.name) - since(a.name) || jit[a.name] - jit[b.name]).slice(0, n); out.forEach(i => used.add(i.name)); return out; };
  const sub = s => on.stretch.filter(i => i.sub === s);
  const clean = i => { const { extra, sub: _, ...x } = i; return x; };
  const out = T => { for (const k of ['warm', 'flow', 'cool']) if (T[k]) T[k] = T[k].map(clean); if (T.circuit) T.circuit.items = T.circuit.items.map(clean); return T; };
  const fill = (T, key, min) => { const pool = [...on.mobility, ...on.stretch, ...on.calm]; while (timeline(T).total < min) { const x = oldest(pool, 1)[0]; if (!x) break; T[key].push(x); } return T; };
  const resting = LEGS.some(g => st.rest[g]);

  if (o.gymLater && !st.gymToday) {
    const plan = o.gymPlan || 'A', flow = PRE[plan].filter(n => isOn(o.active, n)).map(n => ITEM[n]); flow.forEach(i => used.add(i.name));
    return out(fill({ type: 'PRE', title: 'Mobilumas prieš salę', tag: 'Lengvai, kad kojos liktų šviežios', why: 'Šiandien dar eisi į salę, todėl namie tik paruošiam sąnarius.', flow }, 'flow', 420));
  }
  if (st.light && !st.gymToday) {
    const calm = oldest(on.calm, 4), end = calm.find(i => i.name === 'Legs Up the Wall');
    const T = { type: 'REC', title: 'Lengva diena', tag: 'Tempimas ir kvėpavimas', why: 'Kelias dienas iš eilės dirbai sunkiai, todėl šiandien kūnas atsigauna.', flow: [...calm.filter(i => i !== end), ...oldest(sub('hip'), 2), ...oldest(sub('ham'), 2), ...oldest(sub('upper'), 2)] };
    fill(T, 'flow', end ? MIN - 100 : MIN); if (end) T.flow.push(end);
    return out(T);
  }

  const def = {}; for (const [g, x] of Object.entries(GOAL)) def[g] = Math.max(0, x.t - (st.done[g] || 0));
  const short = Object.keys(GOAL).filter(g => g !== 'mobility' && !st.rest[g] && def[g] >= 1).sort((a, b) => GOAL[b].p * def[b] / GOAL[b].t - GOAL[a].p * def[a] / GOAL[a].t);
  const gain = (i, rounds) => {
    let g = 0; for (const [t, v] of Object.entries(TAGS[i.name])) g += GOAL[t].p * Math.min(v * rounds, def[t]) / GOAL[t].t;
    const s = since(i.name); return g * (s <= 1 ? .3 : s === 2 ? .6 : s === 3 ? .85 : 1 + Math.min(s - 4, 12) * .06) * (.96 + .08 * jit[i.name]);
  };
  const restsNow = x => mainTag(x) !== 'core' && (st.rest[mainTag(x)] || LEGS.some(g => TAGS[x][g] && st.rest[g]));
  const best = (arr, rounds) => {
    const c = arr.filter(i => !used.has(i.name) && !restsNow(i.name)).map(i => ({ i, g: gain(i, rounds) })).filter(x => x.g > .05).sort((a, b) => b.g - a.g)[0];
    if (!c) return null; used.add(c.i.name); for (const [t, v] of Object.entries(TAGS[c.i.name])) def[t] = Math.max(0, def[t] - v * rounds); return c.i;
  };
  // on a legs' rest day skip the balance drills that load the glutes, if enough others are ticked
  const calmCore = resting ? on.core.filter(i => !(TAGS[i.name].glutes >= .5)) : on.core, coreList = calmCore.length >= 3 ? calmCore : on.core;
  const CAP = { legs: 2, push: 2, pull: 1 }, n = { legs: 0, push: 0, pull: 0 }, strong = [];
  if (!st.gymToday) while (strong.length < 4) {
    const x = best(Object.keys(CAP).filter(g => n[g] < CAP[g]).flatMap(g => on[g]).filter(i => GROUP_OF[i.name] !== 'push' || !strong.some(q => mainTag(q.name) === mainTag(i.name))), 3);
    if (!x) break; n[GROUP_OF[x.name]]++; strong.push(x);
  }
  const restTxt = st.gymToday ? 'Salė šiandien jau padaryta' : st.gymYesterday ? 'Vakar buvai salėje, kojos ilsisi' : resting ? 'Kojos vakar dirbo ir šiandien ilsisi' : '';

  if (strong.length >= 2) {
    const core = []; while (strong.length + core.length < 5) { const x = best(coreList, 3) || oldest(coreList, 1)[0]; if (!x) break; core.push(x); }
    // legs, arms and abs take turns, so each gets a break
    const q = { legs: strong.filter(i => GROUP_OF[i.name] === 'legs'), up: strong.filter(i => GROUP_OF[i.name] !== 'legs'), core: [...core] }, items = [];
    while (items.length < strong.length + core.length) for (const k of ['legs', 'up', 'core']) if (q[k].length && (k !== 'core' || !q.legs.length || q.core.length > 1)) items.push(q[k].shift());
    const T = { type: 'STR', title: n.legs && n.push + n.pull ? 'Viso kūno jėga' : n.legs ? 'Kojos ir sėdmenys' : 'Nugara, krūtinė ir pečiai', tag: '3 ratai su hanteliais', why: `${restTxt ? restTxt + '. ' : ''}Per 7 dienas labiausiai trūksta darbo ${list(short.slice(0, 2).map(g => GOAL[g].of))}.`,
      warm: oldest(on.mobility, 2), circuit: { rounds: 3, rest: 15, roundRest: 30, items }, cool: [...oldest([...sub('ham')], 1), ...oldest([...sub('hip'), ...sub('upper')], 1)] };
    if (timeline(T).total > MAX && T.cool.length > 1) T.cool.pop();
    if (timeline(T).total > MAX && T.warm.length > 1) T.warm.pop();
    if (timeline(T).total > MAX && T.circuit.items.length > 4) T.circuit.items.pop();
    return out(fill(T, 'cool', MIN));
  }
  const y = st.kinds[1] || [], need = g => Math.max(0, GOAL[g].t - (st.done[g] || 0)) / GOAL[g].t;
  const ago = t => Math.min(99, ...Object.keys(st.kinds).filter(a => st.kinds[a].includes(t)).map(Number));
  const core = !st.gymToday && !y.includes('CORE') && (y.includes('FLEX') || y.includes('REC') || need('core') > need('mobility') || (need('core') === need('mobility') && ago('CORE') >= ago('FLEX')));
  if (core) {
    const items = [...strong]; while (items.length < 6) { const x = best(coreList, 2) || oldest(coreList, 1)[0]; if (!x) break; items.push(x); }
    const T = { type: 'CORE', title: 'Pilvas ir pilatesas', tag: 'Pilvas · laikysena · tempimas', why: `${restTxt ? restTxt + ', todėl šiandien' : 'Šiandien'} pilvas, laikysena ir tempimas.`, warm: oldest(on.mobility, 2), circuit: { rounds: 2, rest: 15, roundRest: 30, items }, cool: [...oldest(sub('ham'), 1), ...oldest([...sub('hip'), ...sub('upper')], 1)] };
    return out(fill(T, 'cool', MIN));
  }
  strong.forEach(i => used.delete(i.name));
  const T = { type: 'FLEX', title: 'Mobilumas ir tempimas', tag: 'Sąnariai · šlaunys · klubai', why: `${restTxt ? restTxt + ', todėl' : 'Šiandien'} ${restTxt ? 'šiandien ' : ''}sąnarių judrumas ir viso kūno tempimas.`, flow: [...oldest(on.mobility, 5), ...oldest(sub('flow'), 1), ...oldest(sub('ham'), 3), ...oldest(sub('hip'), 3), ...oldest(sub('upper'), 2)] };
  return out(fill(T, 'flow', MIN));
}

/* Older saved sessions have no exercise list: credit them roughly by their kind. */
const OLD = {
  STR: { 'Goblet Squat': 3, 'Dumbbell Romanian Deadlift': 3, 'Knee Push-ups': 3, 'Dumbbell Bent-over Row': 3, 'Dead Bug': 3, 'Cat-Cow': 4 },
  CORE: { 'Dead Bug': 2, 'Side Plank': 2, 'Reverse Crunch': 2, 'Bird Dog': 2, 'Dumbbell Woodchop': 2, 'Cat-Cow': 4 }, FLEX: { 'Cat-Cow': 10 }, PRE: { 'Cat-Cow': 9 }, REC: { 'Cat-Cow': 8 }
};
const ALIAS = { TONE: 'STR', G1: 'STR', G2: 'STR', COMP: 'STR', PIL: 'CORE', MOB: 'PRE', v1: 'CORE' };
const kindOf = t => ALIAS[t] || t;
function oldSets(tpl, partial) { const o = { ...(OLD[kindOf(tpl)] || OLD.FLEX) }; if (partial) for (const k in o) o[k] /= 2; return o; }

const api = { HOME, ITEM, GROUP_OF, TAGS, GOAL, LEGS, mainTag, tagSets, state, balance, timeline, build, kindOf, oldSets };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StefitPlan = api;
})(typeof window !== 'undefined' ? window : this);
