# Design — Due-Date & Mood Engine

## Overview

`engine.js` is a pure-function module with no DOM, storage, or network
dependencies. It loads in the browser as `window.HouseHauntEngine` and in
Node via `module.exports`, so the test suite exercises the identical code
the UI ships.

## Architecture

```
app.js (DOM, localStorage) ──calls──> engine.js (pure)
tests/engine.test.js ──────requires──> engine.js
```

The UI never computes dates itself. It asks the engine for
`daysUntilDue`, `moodOf`, `nextDueDate`, and `summarizeHouse`, and renders
what it is told. This keeps every date bug in one file, and that file has
no side effects.

## Key decisions

- **Whole-day arithmetic.** All dates are normalized with `startOfDay`
  before subtraction. Feeding a creature at 23:00 and checking at 01:00
  must not cost a day.
- **Thresholds as named constants.** `THRESHOLDS = { hauntingMax: 7,
  restlessMax: 30 }` is the single source of truth referenced by the
  steering docs and the tests.
- **Immutability at the boundary.** `feed()` returns a new system object;
  the caller's state management decides what to do with it. This makes
  the "feeding always calms" property trivially testable.
- **Validation at the boundary.** Every public function that takes a
  system validates it first (`validateSystem`) and throws TypeError /
  RangeError with a specific message. The UI catches and refuses to save.

## Data model

```js
System {
  id: string,            // stable unique id
  name: string,          // "Furnace & HVAC"
  creature: string,      // "Furnace Fiend"
  species: string,       // icon/accessory key, UI-only
  room: string,          // room key, UI-only
  task: string,          // "Change the furnace filter"
  intervalDays: number,  // > 0
  lastDone: string,      // ISO date "YYYY-MM-DD"
  hue: number            // creature color, UI-only
}
```

The engine reads only `id`, `name`, `intervalDays`, `lastDone`; the rest
is presentation metadata it passes through untouched (e.g. in `feed()`).

## Mood state machine

```
days:   >30        8..30        1..7         <=0
mood:   Calm  ──>  Restless ──> Haunting ──> Furious
rank:    0          1            2            3
```

Time moves a creature strictly rightward along this chain; feeding moves
it back to the position implied by its full interval. There are no other
transitions, which is what makes the monotonicity property testable.

## Testing strategy

Example-based tests pin the exact boundaries (0, 1, 7, 8, 30, 31).
Property-based-style tests sweep ranges: rank monotonicity over
days ∈ [−400, 400], "every overdue system is Furious" over 0..720 days
overdue, "feeding a 90-day system always yields Calm" over ages 0..720,
and summary invariants (counts sum, worst = max rank). A seeded LCG
drives a 500-case randomized agreement check between `moodOf` and
`moodForDays(daysUntilDue(...))` so failures are reproducible.
