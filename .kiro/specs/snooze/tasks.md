# Tasks — Snooze (Appease)

## Implementation checklist

- [x] T1  Add `effectiveDueDate(system, now)` internal helper to engine.js
        (returns the later of nextDueDate and snoozedUntil).
- [x] T2  Update `daysUntilDue` in engine.js to use effectiveDueDate.
- [x] T3  Add `snooze(system, now)` export to engine.js: returns a new system
        with snoozedUntil set to effectiveDueDate + 7 days.
- [x] T4  Update `feed(system, now)` in engine.js to clear snoozedUntil.
- [x] T5  Expose `snooze` in the engine's api object and in module.exports.
- [x] T6  Add test: snoozing a due/overdue system moves its mood toward Calm.
- [x] T7  Add test: feeding a snoozed system clears the snooze.
- [x] T8  Add test: snoozing twice extends snoozedUntil by 14 days total.
- [x] T9  Run `node tests/engine.test.js` — all tests must pass.
- [x] T10 Add "Appease (snooze 7 days)" button to cardFor() in app.js.
- [x] T11 Wire appease button to E.snooze; persist and re-render.
- [x] T12 Show "Appeased until <date>" notice on the card when snoozedUntil
        is set.
- [x] T13 Mark all tasks above complete in this file.
