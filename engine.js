/*
 * HouseHaunt — due-date & mood engine.
 *
 * Pure logic: no DOM, no storage, no globals mutated. Runs in the browser
 * (window.HouseHauntEngine) and in Node (module.exports) so the exact code
 * the UI uses is the code the test suite exercises.
 *
 * The model:
 *   A "system" is one home-maintenance obligation (furnace filter, gutter
 *   clearing, detector batteries...). Each system has an interval in days
 *   and a lastDone date. daysUntilDue = intervalDays - ageInDays(lastDone).
 *
 *   The creature that embodies the system reads its mood from daysUntilDue:
 *     days > 30        -> Calm      (fed recently; asleep)
 *     8 <= days <= 30  -> Restless  (stirring)
 *     1 <= days <= 7   -> Haunting  (demanding attention)
 *     days <= 0        -> Furious   (due today or overdue; haunting in earnest)
 *
 *   "Feeding" a creature = marking its task done. Feeding sets lastDone to
 *   today, so daysUntilDue becomes the full interval again.
 */
(function (global) {
  'use strict';

  var DAY_MS = 24 * 60 * 60 * 1000;

  var MOODS = {
    calm:     { key: 'calm',     label: 'Calm',     rank: 0 },
    restless: { key: 'restless', label: 'Restless', rank: 1 },
    haunting: { key: 'haunting', label: 'Haunting', rank: 2 },
    furious:  { key: 'furious',  label: 'Furious',  rank: 3 }
  };

  // Mood thresholds, in days until due. Named so steering docs, specs and
  // tests all point at one source of truth.
  var THRESHOLDS = {
    hauntingMax: 7,   // 1..7 days  -> Haunting
    restlessMax: 30   // 8..30 days -> Restless; above -> Calm
  };

  function startOfDay(date) {
    // A date-only string ('2026-11-24') must parse as a LOCAL calendar day.
    // `new Date('2026-11-24')` parses as UTC midnight, which is the previous
    // evening in western timezones and silently shifts every count by a day.
    if (typeof date === 'string') {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
      if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    }
    var d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  // Whole days between two dates, ignoring time of day. Feeding a creature
  // at 11pm and checking at 1am must not cost it a day.
  function daysBetween(fromDate, toDate) {
    return Math.round((startOfDay(toDate) - startOfDay(fromDate)) / DAY_MS);
  }

  function toISODate(date) {
    var d = startOfDay(date);
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function validateSystem(system) {
    if (!system || typeof system !== 'object') {
      throw new TypeError('system must be an object');
    }
    if (!system.id) throw new TypeError('system.id is required');
    if (!system.name) throw new TypeError('system.name is required');
    if (!Number.isFinite(system.intervalDays) || system.intervalDays <= 0) {
      throw new RangeError('system.intervalDays must be a positive number');
    }
    if (!system.lastDone || isNaN(new Date(system.lastDone).getTime())) {
      throw new TypeError('system.lastDone must be a valid date');
    }
    return system;
  }

  // Returns the effective due date as an ISO string: the later of the
  // system's normal next-due date and any active snoozedUntil date.
  function effectiveDueDate(system) {
    var base = startOfDay(system.lastDone);
    base.setDate(base.getDate() + system.intervalDays);
    if (system.snoozedUntil) {
      var snoozeDay = startOfDay(system.snoozedUntil);
      if (!isNaN(snoozeDay.getTime()) && snoozeDay > base) {
        return toISODate(snoozeDay);
      }
    }
    return toISODate(base);
  }

  function daysUntilDue(system, now) {
    validateSystem(system);
    var due = effectiveDueDate(system);
    return daysBetween(now || new Date(), due);
  }

  function nextDueDate(system) {
    validateSystem(system);
    var due = startOfDay(system.lastDone);
    due.setDate(due.getDate() + system.intervalDays);
    return toISODate(due);
  }

  function moodForDays(days) {
    if (days <= 0) return MOODS.furious;
    if (days <= THRESHOLDS.hauntingMax) return MOODS.haunting;
    if (days <= THRESHOLDS.restlessMax) return MOODS.restless;
    return MOODS.calm;
  }

  function moodOf(system, now) {
    return moodForDays(daysUntilDue(system, now));
  }

  // Feeding never mutates the original system; it returns the fed copy.
  // Feeding always clears any active snooze.
  function feed(system, now) {
    validateSystem(system);
    var fed = Object.assign({}, system, { lastDone: toISODate(now || new Date()) });
    delete fed.snoozedUntil;
    return fed;
  }

  // Snoozing pushes the effective due date out by 7 days without marking
  // the task done. Stacking snoozes extends from the current effective due
  // date, not from today.
  function snooze(system, now) {
    validateSystem(system);
    var due = effectiveDueDate(system);
    var newSnooze = startOfDay(due);
    newSnooze.setDate(newSnooze.getDate() + 7);
    return Object.assign({}, system, { snoozedUntil: toISODate(newSnooze) });
  }

  // The house's overall state is its angriest creature, plus counts so the
  // UI can say "2 creatures demand attention" without re-deriving anything.
  function summarizeHouse(systems, now) {
    var counts = { calm: 0, restless: 0, haunting: 0, furious: 0 };
    var worst = MOODS.calm;
    (systems || []).forEach(function (s) {
      var m = moodOf(s, now);
      counts[m.key] += 1;
      if (m.rank > worst.rank) worst = m;
    });
    return {
      worst: worst,
      counts: counts,
      demanding: counts.haunting + counts.furious,
      total: (systems || []).length
    };
  }

  // Urgency order for lists: most overdue first, then soonest due.
  function byUrgency(now) {
    return function (a, b) {
      return daysUntilDue(a, now) - daysUntilDue(b, now);
    };
  }

  var api = {
    MOODS: MOODS,
    THRESHOLDS: THRESHOLDS,
    daysBetween: daysBetween,
    toISODate: toISODate,
    validateSystem: validateSystem,
    daysUntilDue: daysUntilDue,
    nextDueDate: nextDueDate,
    moodForDays: moodForDays,
    moodOf: moodOf,
    feed: feed,
    snooze: snooze,
    summarizeHouse: summarizeHouse,
    byUrgency: byUrgency
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.HouseHauntEngine = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
