# Design — Snooze (Appease)

## Architecture fit

The existing split is: `engine.js` owns all date/mood logic (pure
functions, no DOM); `app.js` owns rendering and interactions.  The snooze
feature follows the same boundary without exception.

```
app.js  ──snooze(system, now)──>  engine.js  (returns new system)
app.js  ──daysUntilDue(system, now)──>  engine.js  (reads snoozedUntil)
app.js  ──feed(system, now)──>  engine.js  (clears snoozedUntil)
```

## Data model change

One optional field is added to the system object:

```js
System {
  // ... all existing fields unchanged ...
  snoozedUntil: string | undefined   // ISO date "YYYY-MM-DD", optional
}
```

`snoozedUntil` is the date at which the snooze expires.  When present and
after the normal due date, it becomes the effective due date.  Absent (or
equal to / before the normal due date) the field has no effect.

The engine reads only `snoozedUntil`; it passes all other fields through
untouched (same as today with `hue`, `species`, etc.).

## Engine changes

### effectiveDueDate(system, now)  [new, internal helper]

```
effectiveDue = max(nextDueDate(system), snoozedUntil || nextDueDate(system))
```

Returns the later of the two dates as an ISO string.  Used by
`daysUntilDue` and by `snooze`.

### daysUntilDue(system, now)  [changed]

Was: `intervalDays - daysBetween(lastDone, now)`
Now: `daysBetween(now, effectiveDueDate(system, now))`

For systems with no `snoozedUntil`, the result is identical to before —
`daysBetween(now, lastDone + intervalDays)` is the same arithmetic.

### snooze(system, now)  [new export]

```
effectiveDue = effectiveDueDate(system, now)
newSnoozedUntil = effectiveDue + 7 days
return Object.assign({}, system, { snoozedUntil: newSnoozedUntil })
```

Does not mutate the input.  Stacking two snoozes on a system whose base
due date is today produces `snoozedUntil = today + 14 days`.

### feed(system, now)  [changed]

Returns a copy with `lastDone` set to today **and** `snoozedUntil`
deleted (or set to `undefined`).  Clears the snooze unconditionally.

### validateSystem  [unchanged]

`snoozedUntil` is optional; `validateSystem` does not require it.  If
present it must be a valid ISO date — validation is handled inline in
`effectiveDueDate` (non-date strings are ignored).

## UI changes (app.js)

### Appease button

Added to `cardFor()` alongside the existing Feed button:

```html
<button type="button" class="btn btn-small btn-appease"
        data-act="appease">Appease (snooze 7 days)</button>
```

Its click handler mirrors the feed handler:

```js
state.systems = state.systems.map(function (s) {
  return s.id === system.id ? E.snooze(s, new Date()) : s;
});
save(); now = new Date(); renderAll();
```

### Appeased-until notice

In `cardFor()`, after the due-line paragraph, insert conditionally:

```js
if (system.snoozedUntil) {
  html += '<p class="snooze-notice">Appeased until ' +
          fmtDate(system.snoozedUntil) + '</p>';
}
```

The notice is only shown when `snoozedUntil` is set on the system object.
No separate "is snooze active" check is needed in the UI — if the engine
returns a normal daysUntilDue and mood without snooze influence, the user
already sees the right mood; the notice is purely informational.

## Persistence

No change needed.  `save()` already serialises all fields of
`state.systems` via `JSON.stringify`.  `snoozedUntil` will round-trip
through localStorage automatically.

## Mood computation unchanged

`moodForDays` and `MOODS` and `THRESHOLDS` are not touched.  The only
change is what number is passed to `moodForDays` — it comes from the
effective due date instead of the raw interval arithmetic, but the
thresholds (0 / 7 / 30) stay identical.
