# Steering — HouseHaunt Code Style

## Architecture rules

- **Engine first.** All date and mood logic lives in `engine.js` as pure
  functions. UI code (`app.js`) never computes a date or a mood itself —
  it calls the engine and renders the answer. If a rule about dates is
  needed in two places, it belongs in the engine, once.
- **Dependency-free.** Vanilla HTML/CSS/JS only. No frameworks, no build
  step, no npm packages, no external requests (fonts, images, CDNs).
  The repo must run by opening `index.html` or serving the folder
  statically (e.g. GitHub Pages).
- **Dual-environment modules.** `engine.js` must load in the browser
  (`window.HouseHauntEngine`) and in Node (`module.exports`) so tests
  exercise shipped code, not a copy.

## Style

- ES5-compatible syntax in shipped JS (`var`, function declarations) —
  the app should run in any browser that supports localStorage, with no
  transpiler. (Tests may use modern Node syntax.)
- Two-space indentation, single quotes, semicolons.
- All user-supplied strings pass through `escapeHTML` before hitting
  `innerHTML`. No exceptions — creature names are user input.
- State mutations go through one path: update `state.systems`, `save()`,
  `renderAll()`. No ad-hoc DOM patching except transient classes (the
  feed glow, the focus flash), which must not carry data.
- Dates are stored as ISO `YYYY-MM-DD` strings. The engine's whole-day
  arithmetic is the only date math allowed.

## Testing

- Every engine change must keep `node tests/engine.test.js` green; the
  `run-tests-on-save` hook enforces this on save.
- New engine behavior needs an example test at its boundaries AND, where
  the behavior is a rule over a range, a property-style sweep test.
- Boundary values for moods are 0, 1, 7, 8, 30, 31 days — always test
  both sides of a threshold.
