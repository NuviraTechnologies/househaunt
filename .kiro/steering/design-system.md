# Steering — HouseHaunt Design System

This document governs every visual decision in HouseHaunt. When in doubt,
choose the option that keeps the house candlelit, legible, and coherent:
the product is a *complete experience*, not a proof of concept.

## Palette — candlelit gothic

| Token            | Value     | Use                                             |
|------------------|-----------|-------------------------------------------------|
| `--ink`          | `#0d0b14` | Page background (near-black plum)               |
| `--ink-2`        | `#14111f` | Panels, cards, house floors                     |
| `--ink-3`        | `#1d1930` | Raised surfaces, chips                          |
| `--parchment`    | `#e8dcc3` | Primary text (aged paper, never pure white)     |
| `--parchment-dim`| `#b8ab8d` | Secondary text                                  |
| `--candle`       | `#e8b34b` | Accent: candlelight amber — headings' details, |
|                  |           | focus rings, the roof-ridge lantern             |
| `--blood`        | `#b33951` | Reserved: serpent tongue, destructive hints     |
| `--line`         | `#332c4d` | Borders and dividers                            |

Rules:
- No pure white text and no pure black backgrounds; the house is lit by
  candles, not fluorescents.
- Amber is the only decorative accent. If everything glows, nothing does.

## Mood colors — fixed, never reassigned

| Mood     | Token              | Value     | Meaning                    |
|----------|--------------------|-----------|----------------------------|
| Calm     | `--mood-calm`      | `#7fb069` | fed, asleep                |
| Restless | `--mood-restless`  | `#e8b34b` | stirring (shares candle)   |
| Haunting | `--mood-haunting`  | `#e07a3f` | due within the week        |
| Furious  | `--mood-furious`   | `#d64045` | due / overdue              |

A mood color may appear ONLY as: the card's top border, the mood badge,
the banner's left border, count dots, and the creature's glow. Never as
body text. Mood is always ALSO carried by face, motion, and a text
label — color is the fourth channel, never the only one.

## Typography

- Display (house name, headlines, creature names, section titles):
  `"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif`
  with `font-variant: small-caps` and slight letter-spacing.
- Body/UI: system sans stack. No webfonts — the app must work fully
  offline with zero external requests.
- Flavor lines (creature "voice") are italic serif in parchment-dim.

## Creature rules

- One ghost body for every creature (see house-model design). Identity =
  hue + species accessory. Mood = face + motion. Never draw a new body
  per mood; the face changes, the creature doesn't.
- Motion escalates with mood: breathe (Calm) → sway (Restless) → hover
  (Haunting) → shake (Furious). All motion stops under
  `prefers-reduced-motion: reduce`.

## Voice

- Plain, warm, a little dry. The joke is the premise; the copy stays
  useful. Every spooky line must still tell the user something true
  ("Overdue by 5 days", "Fed every 90 days").
- Buttons say what happens: "Feed it — task done", "Banish", "Summon it".
- No third-party trademarks, no copyrighted text or imagery, no external
  assets of any kind.
