# HouseHaunt

**Feed your house before it haunts you.**

HouseHaunt is a home-maintenance tracker disguised as a haunted house.
Every system in your home — the furnace, the water heater, the gutters,
the smoke detectors — is a creature living in a room of the house. Each
creature needs a regular "feeding": its maintenance task. A due-date
engine tracks when each feeding is due, and the creature's mood shows it:

| Mood | When | What it means |
|------|------|---------------|
| **Calm** | More than 30 days until due | Fed and fast asleep |
| **Restless** | 8–30 days out | Stirring in its sleep |
| **Haunting** | Due within 7 days | Scratching at the walls |
| **Furious** | Due or overdue | The haunting is in earnest |

The spooky skin *is* the reminder system: a creature's face, its motion,
and the house's headline state all escalate with urgency, so the whole
house's condition reads at a glance — no spreadsheets, no nagging push
notifications, just a house that visibly gets haunted when you neglect it.
Mark a task done ("Feed it") and the creature calms down and its clock
restarts.

## Run it

No build step, no dependencies, no server, no account.

- **Simplest:** open `index.html` in a browser.
- **Or serve the folder:** `python3 -m http.server` (or any static host —
  it deploys as-is to GitHub Pages).
- Your data lives in your browser's localStorage. Nothing leaves your
  machine.

On first run you get a seeded demo house with one creature in every mood,
so the idea explains itself in five seconds. Add your own systems with
the "Summon a New Creature" form, edit or banish creatures from their
cards, or restore the demo house any time.

## How it works

- `engine.js` — the pure due-date/mood engine (days-until-due, mood
  thresholds, feeding, house summary). No DOM, no storage; runs in the
  browser and in Node.
- `app.js` — UI layer: creature catalog, house cross-section rendering,
  cards, forms, localStorage persistence.
- `styles.css` — the candlelit gothic design system.
- `tests/engine.test.js` — the engine test suite, including
  property-based-style invariant tests (mood monotonicity, overdue ⇒
  Furious, feeding ⇒ Calm).

Run the tests:

```sh
node tests/engine.test.js
```

## Built with Kiro

This project is organized spec-first, the way Kiro works, and the
snooze feature was implemented by Kiro itself in a spec-driven Kiro
CLI session: Kiro wrote the spec first, then implemented it task by
task against the steering docs, added its own tests, and ran the
suite green (15/15). The `/.kiro` directory is part of the product,
not an afterthought:

- `/.kiro/specs/due-date-engine/` — requirements (user stories +
  acceptance criteria), design, and task list for the engine.
- `/.kiro/specs/house-model/` — the same for the house model and
  presentation layer.
- `/.kiro/specs/snooze/` — the spec Kiro wrote and then executed in
  the CLI session: the "appease" (snooze a feeding by 7 days)
  feature, requirements through task checklist.
- `/.kiro/steering/design-system.md` — the gothic palette, mood-color
  rules, typography, and creature rules every visual decision follows.
- `/.kiro/steering/code-style.md` — architecture rules (engine-first,
  dependency-free, dual-environment modules).
- `/.kiro/hooks/run-tests-on-save.kiro.hook` — an agent hook that runs
  the engine test suite whenever the engine or its tests are edited.

## License

MIT — see `LICENSE`.
