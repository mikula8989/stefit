const test = require('node:test'), assert = require('node:assert/strict');
const P = require('../v2/plan.js');
const zone = a => Object.fromEntries(a.map(n => [n, 3]));
const GYM = { A: { 'Leg Press': 3, 'Assisted Pull-ups': 3, 'Seated Leg Curl': 2, 'Machine Chest Press': 2, ...zone(['Box Jumps', 'Kettlebell Swings', 'Squat to Overhead Press', 'Renegade Row']) }, B: { 'Dumbbell Romanian Deadlift': 3, 'Seated Cable Row': 3, 'Hip Abduction Machine': 3, ...zone(['Dumbbell Step-ups', 'Reverse Lunge to Overhead Press', 'Incline Push-ups', 'Farmer Carry']) } };
const dk = i => new Date(Date.UTC(2027, 0, 4 + i)).toISOString().slice(0, 10);
const setsOf = T => { const s = {}; P.timeline(T).ph.forEach(p => { if (p.kind === 'work') { const k = p.yoga ? 'Yoga' : p.ex; s[k] = (s[k] || 0) + 1; } }); return s; };
const stations = T => (T.blocks || (T.circuit ? [T.circuit] : [])).flatMap(c => c.items);
function simulate(gymDays, days = 42, active, noJump, prio) {
  const h = [], out = []; let plan = 'A';
  for (let i = 0; i < days; i++) {
    const date = dk(i);
    if (gymDays.includes(i % 7)) { const sets = { ...GYM[plan] }; if (sets['Box Jumps'] && !P.state(date, h).jumpOk) { delete sets['Box Jumps']; sets['Box Step-overs'] = 3; } h.push({ date, kind: 'gym', sets }); out.push({ gym: true, hard: true, jump: !!sets['Box Jumps'] }); plan = plan === 'A' ? 'B' : 'A'; }
    else {
      const T = P.build({ date, history: h, active, noJump, prio }), sets = setsOf(T);
      h.push({ date, kind: 'home', type: T.type, sets, yoga: T.yoga?.ids });
      out.push({ T, sets, total: P.timeline(T).total, hard: T.type === 'HIT', jump: Object.keys(sets).some(n => P.ITEM[n]?.jump) });
    }
    if (i >= 13) out[i].bal = P.balance(date, h);
  }
  return out;
}
const phaseOf = id => P.YOGA.phases.find(p => p.id === id);
for (const g of [[], [2], [0, 3], [2, 3], [0, 2, 4]]) test(`gym days a week: ${g.length} (${g})`, () => {
  const d = simulate(g);
  d.filter(x => x.T).forEach(x => {
    assert.ok(x.total >= 890 && x.total <= 1290, `${x.T.title} ${x.total}s`);
    const n = [...(x.T.warm || []), ...stations(x.T), ...(x.T.cool || []), ...(x.T.end || [])].map(b => b.name); assert.equal(new Set(n).size, n.length, 'no repeats');
  });
  for (let i = 1; i < d.length; i++) {
    if (d[i].T) assert.ok(!(d[i - 1].hard && d[i].hard), 'no complexes the day after a hard day ' + i);
    if (d[i].T && d[i].jump) assert.ok(!d[i - 1].jump, 'no jumps two days in a row ' + i);
    if (d[i].T) assert.notEqual(d[i].T.type, d[i - 1].T?.type, 'two same days in a row ' + i);
  }
  for (let i = 6; i < d.length; i++) assert.ok(d.slice(i - 6, i + 1).filter(x => x.jump).length <= 3, 'jump days a week ' + i);
  const avg = {}, w = d.filter(x => x.bal); w.forEach(x => x.bal.forEach(b => { avg[b.id] = (avg[b.id] || 0) + b.done / b.target / w.length; }));
  for (const [k, v] of Object.entries(avg)) assert.ok(v >= .8, `${k} ${v.toFixed(2)}`);
});
test('complexes: two rounds in a circuit, jump first, yoga last', () => {
  simulate([0, 3]).filter(x => x.T?.type === 'HIT').forEach(({ T }) => {
    const ph = P.timeline(T).ph, work = ph.filter(p => p.kind === 'work');
    for (let i = 1; i < work.length; i++) if (!work[i].yoga) assert.notEqual(work[i].ex, work[i - 1].ex, 'never the same exercise twice in a row');
    stations(T).forEach((b, i) => { assert.ok(b.sec <= 40); if (P.ITEM[b.name].jump) assert.equal(i, 0, 'jumps while the legs are fresh'); });
    assert.ok(work.at(-1).yoga && stations(T).filter(b => P.GROUP_OF[b.name] === 'complex').length >= 2);
  });
});
test('core day: one exercise from each of the five parts', () => {
  const c = simulate([0, 3]).filter(x => x.T?.type === 'CORE'); assert.ok(c.length > 4);
  c.forEach(({ T }) => assert.deepEqual(stations(T).map(b => P.GROUP_OF[b.name]).sort(), [...P.CORE].sort()));
});
test('no jumps when they are switched off', () => simulate([0], 42, null, true).filter(x => x.T).forEach(x => assert.ok(!x.jump)));
test('yoga: real transitions, both sides, no poses in common with the day before', () => {
  let last = null;
  simulate([0, 3], 70).forEach(x => {
    const y = x.T?.yoga; if (!y) { last = null; return; }
    let pos = null; for (const id of y.ids) { const p = phaseOf(id); assert.ok(!pos || pos === p.from || P.YOGA.glue[pos + '>' + p.from], `${pos}>${p.from}`); pos = p.to; }
    const side = s => y.segs.filter(g => g.name.endsWith('— ' + s)).map(g => g.name.split(' — ')[0]).sort(); assert.deepEqual(side('Left'), side('Right'));
    for (let i = 1; i < y.segs.length; i++) assert.notEqual(y.segs[i].name, y.segs[i - 1].name);
    const mains = y.ids.filter(i => phaseOf(i).kind === 'peak'); if (last) assert.ok(!mains.some(m => last.includes(m)), 'main sequence repeated'); last = mains;
  });
});
test('every ticked exercise comes up', () => {
  const seen = new Set([...simulate([0, 3], 140), ...simulate([], 140)].flatMap(x => Object.keys(x.sets || {})));
  const miss = P.HOME.filter(g => g.id !== 'yoga').flatMap(g => g.items).filter(i => !i.extra && !seen.has(i.name)).map(i => i.name); assert.deepEqual(miss, []);
  P.HOME.flatMap(g => g.items).filter(i => i.extra).forEach(i => assert.ok(!seen.has(i.name), i.name));
});
test('an unticked exercise never appears, a ticked extra does', () => {
  const on = n => n === 'Dead Bug' || n === 'Cat-Cow' ? false : n === 'Lying Knee Raises' ? true : !P.ITEM[n].extra;
  const seen = new Set(simulate([0], 84, on).flatMap(x => Object.keys(x.sets || {})));
  assert.ok(!seen.has('Dead Bug') && !seen.has('Cat-Cow') && seen.has('Lying Knee Raises'));
});
test('the smallest allowed list still gives a session', () => {
  const keep = new Set(P.HOME.flatMap(g => g.items.slice(0, g.min).map(i => i.name)));
  simulate([0, 3], 28, n => keep.has(n)).filter(x => x.T).forEach(x => { assert.ok(x.total >= 300); assert.ok(Object.keys(x.sets).every(n => n === 'Yoga' || keep.has(n))); });
});
test('gym later today keeps the morning light', () => {
  const T = P.build({ date: dk(0), history: [], gymLater: true, gymPlan: 'B' });
  assert.equal(T.type, 'PRE'); assert.ok(P.timeline(T).total < 660);
});
test('same day, same plan', () => assert.deepEqual(P.build({ date: dk(3), history: [] }), P.build({ date: dk(3), history: [] })));
const volume = (g, prio) => { const d = simulate(g, 56, null, false, prio).slice(7), out = {}; d.forEach(x => { if (!x.T) return; const t = P.tagSets(x.sets); out.yoga = (out.yoga || 0) + P.timeline(x.T).ph.filter(p => p.kind === 'work' && (p.yoga || P.mainTag(p.ex) === 'mobility')).reduce((a, p) => a + p.dur, 0) / 60; for (const p of P.PRIO) if (p.id !== 'yoga') out[p.id] = (out[p.id] || 0) + p.groups.reduce((a, k) => a + (t[k] || 0), 0); }); return out; };
for (const g of [[], [0, 3]]) for (const { id } of P.PRIO) test(`priority ${id}, gym ${g.length}: more gives more, less gives less`, () => {
  const lo = volume(g, { [id]: -1 })[id], mid = volume(g, {})[id], hi = volume(g, { [id]: 1 })[id];
  assert.ok(lo < mid && mid < hi, `${Math.round(lo)} < ${Math.round(mid)} < ${Math.round(hi)}`);
});
test('any mix of priorities keeps sessions short, rest days and jump limits', () => {
  for (let n = 0; n < 243; n += 7) {
    const prio = Object.fromEntries(P.PRIO.map((x, i) => [x.id, Math.floor(n / 3 ** i) % 3 - 1])), d = simulate([0, 3], 21, null, false, prio);
    d.forEach((x, i) => { if (x.T) { assert.ok(x.total >= 800 && x.total <= 1440, x.total + JSON.stringify(prio)); if (i) { assert.ok(!(d[i - 1].hard && x.hard)); assert.ok(!(d[i - 1].jump && x.jump)); } } });
  }
});
test('the same answer everywhere is no priority', () => assert.deepEqual(P.goals(Object.fromEntries(P.PRIO.map(x => [x.id, 1]))), P.goals()));
