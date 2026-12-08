/* Marks, mastery and reports. Plain script: window.Scoring, or require() in Node.
   Self-test: node scoring.js --test */
(function (root) {
  'use strict';
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* Practice marks: full first try, half after one hint or retry, 0 after more or when shown. */
  function attemptMarks({ right, tries = 1, hints = 0, shown = false, max = 1 }) {
    if (!right || shown) return 0;
    const help = (tries - 1) + hints;
    return help === 0 ? max : help === 1 ? max / 2 : 0;
  }

  /* '1/2', '1 1/2', '0.5', '50%', '½', '-3' -> number, else NaN. "1,000" ok; decimal comma is not guessed. */
  function toNumber(s) {
    const v = { '½': ' 1/2', '¼': ' 1/4', '¾': ' 3/4', '⅓': ' 1/3', '⅔': ' 2/3' };
    let t = String(s).replace(/[½¼¾⅓⅔]/g, c => v[c]).replace(/[−–]/g, '-').trim();
    t = t.replace(/^-\s+/, '-').replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
    let m = t.match(/^(-?)(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/);
    if (m) return +m[4] === 0 ? NaN : (m[1] ? -1 : 1) * ((+m[2] || 0) + m[3] / m[4]);
    m = t.match(/^(-?(?:\d+\.?\d*|\.\d+))\s*(%?)$/);
    return m ? m[1] / (m[2] ? 100 : 1) : NaN;
  }
  const numberMatch = (given, answer, tol = 1e-9) => Math.abs(toNumber(given) - toNumber(answer)) <= tol;

  /* Placed answers: 'right' | 'nearly' | 'wrong'. Both edges count as inside. */
  function bandMark(value, target, tight, loose = tight * 2.5) {
    const d = Math.abs(value - target), e = 1e-9;
    return d <= tight + e ? 'right' : d <= loose + e ? 'nearly' : 'wrong';
  }

  /* "Choose all that apply": ticking everything can't earn marks when wrong options match right ones. */
  function setMark(chosen, correct, max = 1) {
    const c = new Set(correct), p = new Set(chosen);
    if (!c.size) return p.size ? 0 : max;
    let hit = 0, miss = 0;
    p.forEach(x => c.has(x) ? hit++ : miss++);
    return max * Math.max(0, hit - miss) / c.size;
  }

  /* Bayesian Knowledge Tracing. right = first try with no hint. */
  function mastery(L, right, { T = 0.1, S = 0.1, G = 0.25 } = {}) {
    const p = right ? L * (1 - S) / (L * (1 - S) + (1 - L) * G)
                    : L * S / (L * S + (1 - L) * (1 - G));
    return clamp(p + (1 - p) * T, 0.001, 0.999);
  }
  /* days = number of different days with a right answer */
  const level = (L, days = 0) => L >= 0.95 && days >= 2 ? 'mastered' : L >= 0.6 ? 'nearly' : 'learning';

  /* Sri Lanka O/L, certificate scale. Sources conflict for 2026: confirm on doenets.lk, pass another scale if needed. */
  const OL = [['A', 75], ['B', 65], ['C', 50], ['S', 35], ['W', 0]];
  const gradeFor = (pct, scale = OL) => scale.find(([, min]) => pct >= min)[0];

  const stars = pct => pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;

  /* attempts: [{ skill, marks, max, mistake? }] -> one strength, one thing to fix */
  function report(attempts) {
    const by = {}, count = {};
    let marks = 0, max = 0;
    for (const a of attempts) {
      marks += a.marks; max += a.max;
      const s = by[a.skill] = by[a.skill] || { skill: a.skill, marks: 0, max: 0 };
      s.marks += a.marks; s.max += a.max;
      if (a.mistake) count[a.mistake] = (count[a.mistake] || 0) + 1;
    }
    const pct = max ? Math.round(100 * marks / max) : 0;
    const list = Object.values(by).map(s => ({ ...s, pct: s.max ? 100 * s.marks / s.max : 0 })).sort((a, b) => b.pct - a.pct);
    const last = list[list.length - 1];
    const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
    return { marks, max, pct, stars: stars(pct),
      strength: list[0] && list[0].pct >= 70 ? list[0].skill : null,
      fix: last && last.pct < 70 ? last.skill : null,
      mistake: top ? { id: top[0], n: top[1] } : null };
  }

  const api = { attemptMarks, toNumber, numberMatch, bandMark, setMark, mastery, level, gradeFor, stars, report, OL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Scoring = api;

  if (typeof process !== 'undefined' && process.argv && process.argv.includes('--test')) {
    const a = require('assert');
    a.equal(attemptMarks({ right: true, max: 2 }), 2);
    a.equal(attemptMarks({ right: true, hints: 1, max: 2 }), 1);
    a.equal(attemptMarks({ right: true, tries: 2, hints: 1, max: 2 }), 0);
    a.equal(attemptMarks({ right: false, max: 2 }), 0);
    for (const x of ['0.5', '1/2', '½', '50%', ' 1 / 2 ', '.5']) a.ok(numberMatch(x, '1/2'), x);
    a.ok(numberMatch('1½', '3/2')); a.ok(numberMatch('-1 1/2', '-1.5')); a.ok(numberMatch('1,000', '1000'));
    a.ok(numberMatch('−3', '-3'));
    a.ok(!numberMatch('', '0')); a.ok(!numberMatch('abc', '1')); a.ok(!numberMatch('1/0', '1'));
    a.equal(bandMark(0.54, 0.5, 0.04), 'right'); a.equal(bandMark(0.58, 0.5, 0.04), 'nearly'); a.equal(bandMark(0.9, 0.5, 0.04), 'wrong');
    a.equal(setMark(['a', 'b'], ['a', 'b'], 2), 2); a.equal(setMark(['a', 'b', 'c', 'd'], ['a', 'b'], 2), 0); a.equal(setMark(['a'], ['a', 'b'], 2), 1);
    let L = 0.3; for (let i = 0; i < 6; i++) { const n = mastery(L, true); a.ok(n > L); L = n; } a.ok(L >= 0.95);
    a.ok(mastery(0.9, false) < 0.9); a.equal(level(0.97, 1), 'nearly'); a.equal(level(0.97, 2), 'mastered');
    a.equal(gradeFor(75), 'A'); a.equal(gradeFor(74.9), 'B'); a.equal(gradeFor(35), 'S'); a.equal(gradeFor(0), 'W');
    const r = report([{ skill: 'x', marks: 2, max: 2 }, { skill: 'y', marks: 0, max: 2, mistake: 'm' }]);
    a.deepEqual([r.pct, r.strength, r.fix, r.mistake.id], [50, 'x', 'y', 'm']);
    a.equal(report([]).pct, 0);
    console.log('scoring.js: all tests passed');
  }
})(typeof window !== 'undefined' ? window : globalThis);
