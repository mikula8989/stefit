const test = require('node:test'), assert = require('node:assert/strict');
const P = require('../v2/plan.js');
const GYM = { A: { 'Leg Press': 3, 'Hip Abduction Machine': 2, 'Seated Leg Curl': 2, 'Assisted Pull-ups': 3, 'Machine Chest Press': 2, 'Pallof Press': 2 }, B: { 'Dumbbell Romanian Deadlift': 3, 'Step-ups': 2, 'Seated Cable Row': 2, 'Machine Shoulder Press': 2, 'Captain’s Chair Knee Raises': 2 } };
const dk = i => new Date(Date.UTC(2027, 0, 4 + i)).toISOString().slice(0, 10);
const setsOf = T => { const s = {}; P.timeline(T).ph.forEach(p => { if (p.kind === 'work') s[p.ex] = (s[p.ex] || 0) + 1; }); return s; };
function simulate(gymDays, days = 42, active) {
  const h = [], out = []; let plan = 'A';
  for (let i = 0; i < days; i++) {
    const date = dk(i);
    if (gymDays.includes(i % 7)) { h.push({ date, kind: 'gym', sets: GYM[plan] }); plan = plan === 'A' ? 'B' : 'A'; out.push({ gym: true, legs: 9 }); }
    else { const T = P.build({ date, history: h, active }), sets = setsOf(T), t = P.tagSets(sets); h.push({ date, kind: 'home', type: T.type, sets }); out.push({ T, sets, total: P.timeline(T).total, legs: P.LEGS.reduce((a, g) => a + (t[g] || 0), 0) }); }
    if (i >= 13) out[i].bal = P.balance(date, h);
  }
  return out;
}
for (const g of [[], [2], [0, 3], [2, 3], [0, 2, 4]]) test(`gym days a week: ${g.length} (${g})`, () => {
  const d = simulate(g);
  d.filter(x => x.T).forEach(x => { assert.ok(x.total >= 890 && x.total <= 1230, `${x.T.title} ${x.total}s`); const n = [...(x.T.warm || []), ...(x.T.flow || []), ...(x.T.circuit?.items || []), ...(x.T.cool || [])].map(b => b.name); assert.equal(new Set(n).size, n.length, 'no repeats'); });
  for (let i = 1; i < d.length; i++) if (d[i].T) assert.ok(!(d[i - 1].legs >= 3 && d[i].legs >= 3), 'legs rest after a leg day ' + i);
  const avg = {}; const w = d.filter(x => x.bal); w.forEach(x => x.bal.forEach(b => { avg[b.id] = (avg[b.id] || 0) + b.done / b.target / w.length; }));
  for (const [k, v] of Object.entries(avg)) assert.ok(v >= .95 && v <= 1.65, `${k} ${v.toFixed(2)}`);
});
test('every ticked strength and core exercise comes up', () => {
  const seen = new Set(simulate([0, 3], 84).flatMap(x => Object.keys(x.sets || {})));
  for (const g of P.HOME.filter(g => ['legs', 'push', 'pull', 'core'].includes(g.id))) for (const i of g.items) assert.equal(seen.has(i.name), !i.extra, i.name);
});
test('an unticked exercise never appears, a ticked extra does', () => {
  const on = n => n === 'Glute Bridge' || n === 'Cat-Cow' ? false : n === 'Supported Cossack Squats' ? true : !P.ITEM[n].extra;
  const seen = new Set(simulate([0], 56, on).flatMap(x => Object.keys(x.sets || {})));
  assert.ok(!seen.has('Glute Bridge') && !seen.has('Cat-Cow') && seen.has('Supported Cossack Squats'));
});
test('the smallest allowed list still gives a session', () => {
  const keep = new Set(P.HOME.flatMap(g => g.items.slice(0, g.min).map(i => i.name)));
  simulate([0, 3], 28, n => keep.has(n)).filter(x => x.T).forEach(x => { assert.ok(x.total >= 300); assert.ok(Object.keys(x.sets).every(n => keep.has(n))); });
});
test('gym later today keeps the morning light', () => {
  const T = P.build({ date: dk(0), history: [], gymLater: true, gymPlan: 'B' });
  assert.equal(T.type, 'PRE'); assert.ok(P.timeline(T).total < 660);
});
test('same day, same plan', () => assert.deepEqual(P.build({ date: dk(3), history: [] }), P.build({ date: dk(3), history: [] })));
