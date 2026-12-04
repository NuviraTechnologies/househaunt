/*
 * HouseHaunt engine tests — plain Node, no dependencies.
 * Run: node tests/engine.test.js
 *
 * Mix of example-based tests (exact boundaries) and property-based-style
 * tests (invariants checked across swept input ranges).
 */
'use strict';

const assert = require('node:assert');
const E = require('../engine.js');

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log('  ok - ' + name);
}

const NOW = new Date('2026-12-04T12:00:00');
function daysAgo(n) {
  const d = new Date(NOW);
  d.setDate(d.getDate() - n);
  return E.toISODate(d);
}
function sys(overrides) {
  return Object.assign(
    { id: 't1', name: 'Test System', intervalDays: 90, lastDone: daysAgo(10) },
    overrides || {}
  );
}

console.log('HouseHaunt engine tests');

// ---- Example-based: exact mood boundaries --------------------------------
test('mood boundaries: <=0 Furious, 1-7 Haunting, 8-30 Restless, >30 Calm', () => {
  assert.strictEqual(E.moodForDays(-40).key, 'furious');
  assert.strictEqual(E.moodForDays(-1).key, 'furious');
  assert.strictEqual(E.moodForDays(0).key, 'furious');
  assert.strictEqual(E.moodForDays(1).key, 'haunting');
  assert.strictEqual(E.moodForDays(7).key, 'haunting');
  assert.strictEqual(E.moodForDays(8).key, 'restless');
  assert.strictEqual(E.moodForDays(30).key, 'restless');
  assert.strictEqual(E.moodForDays(31).key, 'calm');
  assert.strictEqual(E.moodForDays(400).key, 'calm');
});

test('daysUntilDue subtracts age from interval', () => {
  assert.strictEqual(E.daysUntilDue(sys({ intervalDays: 30, lastDone: daysAgo(10) }), NOW), 20);
  assert.strictEqual(E.daysUntilDue(sys({ intervalDays: 30, lastDone: daysAgo(30) }), NOW), 0);
  assert.strictEqual(E.daysUntilDue(sys({ intervalDays: 30, lastDone: daysAgo(45) }), NOW), -15);
});

test('time of day does not change the day count', () => {
  const s = sys({ intervalDays: 30, lastDone: '2026-11-24' });
  assert.strictEqual(E.daysUntilDue(s, new Date('2026-12-04T00:05:00')), 20);
  assert.strictEqual(E.daysUntilDue(s, new Date('2026-12-04T23:55:00')), 20);
});

test('nextDueDate is lastDone + interval', () => {
  assert.strictEqual(E.nextDueDate(sys({ intervalDays: 30, lastDone: '2026-11-04' })), '2026-12-04');
});

test('feeding resets the clock to the full interval and does not mutate', () => {
  const hungry = sys({ intervalDays: 90, lastDone: daysAgo(200) });
  const fed = E.feed(hungry, NOW);
  assert.strictEqual(E.daysUntilDue(fed, NOW), 90);
  assert.strictEqual(hungry.lastDone, daysAgo(200)); // original untouched
});

test('validation rejects bad systems', () => {
  assert.throws(() => E.daysUntilDue(sys({ intervalDays: 0 }), NOW), RangeError);
  assert.throws(() => E.daysUntilDue(sys({ intervalDays: -5 }), NOW), RangeError);
  assert.throws(() => E.daysUntilDue(sys({ lastDone: 'not-a-date' }), NOW), TypeError);
  assert.throws(() => E.daysUntilDue({ intervalDays: 30, lastDone: daysAgo(1) }, NOW), TypeError);
});

// ---- Property-based-style: invariants over swept ranges -------------------
test('PROPERTY: mood rank is monotonic as the due date approaches', () => {
  // Sweep days-until-due from far future to deep overdue; rank must never
  // decrease as days shrink.
  let prevRank = -1;
  for (let days = 400; days >= -400; days -= 1) {
    const rank = E.moodForDays(days).rank;
    assert.ok(rank >= prevRank, `rank dropped at days=${days}`);
    prevRank = rank;
  }
});

test('PROPERTY: every overdue system is Furious', () => {
  for (let overdue = 0; overdue <= 720; overdue += 1) {
    const s = sys({ intervalDays: 30, lastDone: daysAgo(30 + overdue) });
    assert.strictEqual(E.moodOf(s, NOW).key, 'furious', `overdue=${overdue}`);
  }
});

test('PROPERTY: feeding a long-interval system always returns it to Calm', () => {
  for (let age = 0; age <= 720; age += 7) {
    const s = sys({ intervalDays: 90, lastDone: daysAgo(age) });
    const fed = E.feed(s, NOW);
    assert.strictEqual(E.moodOf(fed, NOW).key, 'calm', `age=${age}`);
    assert.strictEqual(E.daysUntilDue(fed, NOW), 90);
  }
});

test('PROPERTY: moodOf agrees with moodForDays(daysUntilDue) for random systems', () => {
  // Deterministic pseudo-random sweep (seeded LCG) — reproducible failures.
  let seed = 1234567;
  const rand = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  for (let i = 0; i < 500; i += 1) {
    const s = sys({ intervalDays: 1 + rand(730), lastDone: daysAgo(rand(900)) });
    assert.strictEqual(E.moodOf(s, NOW).key, E.moodForDays(E.daysUntilDue(s, NOW)).key);
  }
});

test('PROPERTY: house summary worst mood equals max creature rank; counts sum to total', () => {
  const house = [
    sys({ id: 'a', intervalDays: 90, lastDone: daysAgo(10) }),   // calm
    sys({ id: 'b', intervalDays: 30, lastDone: daysAgo(25) }),   // haunting (5 left)
    sys({ id: 'c', intervalDays: 30, lastDone: daysAgo(60) }),   // furious
    sys({ id: 'd', intervalDays: 60, lastDone: daysAgo(40) })    // restless (20 left)
  ];
  const sum = E.summarizeHouse(house, NOW);
  assert.strictEqual(sum.worst.key, 'furious');
  assert.strictEqual(sum.total, 4);
  assert.strictEqual(sum.counts.calm + sum.counts.restless + sum.counts.haunting + sum.counts.furious, 4);
  assert.strictEqual(sum.demanding, 2);
  assert.strictEqual(E.summarizeHouse([], NOW).worst.key, 'calm');
});

test('PROPERTY: urgency sort puts most overdue first', () => {
  const house = [
    sys({ id: 'calm', intervalDays: 90, lastDone: daysAgo(10) }),
    sys({ id: 'late', intervalDays: 30, lastDone: daysAgo(60) }),
    sys({ id: 'soon', intervalDays: 30, lastDone: daysAgo(25) })
  ];
  const sorted = house.slice().sort(E.byUrgency(NOW)).map((s) => s.id);
  assert.deepStrictEqual(sorted, ['late', 'soon', 'calm']);
});

// ---- Snooze (appease) tests -----------------------------------------------
test('snooze: snoozing a due/overdue system moves its mood toward Calm', () => {
  // Overdue by 5 days (interval=30, lastDone=35 days ago) -> Furious
  const overdue = sys({ intervalDays: 30, lastDone: daysAgo(35) });
  assert.strictEqual(E.moodOf(overdue, NOW).key, 'furious');

  const snoozed = E.snooze(overdue, NOW);
  // effectiveDue was 5 days ago; snooze adds 7 to that -> 2 days from now.
  // The creature is no longer furious.
  assert.strictEqual(E.daysUntilDue(snoozed, NOW), 2);
  assert.strictEqual(E.moodOf(snoozed, NOW).key, 'haunting');

  // Does not mutate the original
  assert.strictEqual(E.moodOf(overdue, NOW).key, 'furious');
  assert.strictEqual(overdue.lastDone, daysAgo(35));
  assert.ok(!overdue.snoozedUntil, 'original must be unmodified');
});

test('snooze: feeding a snoozed system clears the snooze', () => {
  const overdue = sys({ intervalDays: 30, lastDone: daysAgo(35) });
  const snoozed = E.snooze(overdue, NOW);
  assert.ok(snoozed.snoozedUntil, 'snoozedUntil should be set');

  const fed = E.feed(snoozed, NOW);
  assert.ok(!fed.snoozedUntil, 'snoozedUntil should be cleared after feeding');
  // daysUntilDue reflects the full interval with no snooze residue
  assert.strictEqual(E.daysUntilDue(fed, NOW), 30);
  // 30 days exactly is Restless (8-30 range); the snooze is gone, not Furious
  assert.strictEqual(E.moodOf(fed, NOW).key, 'restless');
  assert.ok(E.moodOf(fed, NOW).rank < E.moodOf(E.snooze(overdue, NOW), NOW).rank ||
            E.moodOf(fed, NOW).rank === E.moodOf(E.snooze(overdue, NOW), NOW).rank,
            'mood after feeding should not be worse than snoozed mood');
});

test('snooze: snoozing twice extends the date by 14 days total', () => {
  // System due exactly today (interval=30, lastDone=30 days ago)
  const due = sys({ intervalDays: 30, lastDone: daysAgo(30) });
  assert.strictEqual(E.daysUntilDue(due, NOW), 0);

  const once = E.snooze(due, NOW);
  assert.strictEqual(E.daysUntilDue(once, NOW), 7);

  const twice = E.snooze(once, NOW);
  assert.strictEqual(E.daysUntilDue(twice, NOW), 14);
  assert.strictEqual(E.moodOf(twice, NOW).key, 'restless');
});

console.log(`\nAll ${passed} tests passed.`);
