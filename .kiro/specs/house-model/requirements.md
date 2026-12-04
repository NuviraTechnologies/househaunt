# Requirements — House Model & Presentation

## Introduction

The house model is how HouseHaunt presents the engine's numbers: a
cross-section of a haunted house where every home system lives as a
creature in a room. The spooky presentation is not decoration — the
creature's face, motion, and the house's headline state ARE the reminder
system. A homeowner should be able to read the whole house's condition
from one glance at the house view, the way you'd read a dashboard.

## Requirements

### Requirement 1: The house view

**User Story:** As a homeowner, I want to see my whole house at once with
a creature in each room, so that I can spot what needs attention the way
I'd spot a light left on.

#### Acceptance Criteria

1. The house SHALL be presented as stacked floors: Roofline, Attic, Main
   Floor (Hallway, Living Room, Laundry, Grounds), Basement.
2. Each system SHALL appear in the room it is assigned to, showing its
   creature, its name, and its mood label colored by mood.
3. WHEN a creature in the house is selected, the app SHALL scroll to and
   highlight that system's card.

### Requirement 2: Creature cards

**User Story:** As a homeowner, I want one card per system that tells me
what the task is, when it is due, and how the creature feels about it, so
that I can act without digging.

#### Acceptance Criteria

1. Cards SHALL be ordered by urgency: most overdue first.
2. Each card SHALL show: creature (with mood face and motion), creature
   name, system name, room, the maintenance task ("its feeding"), a
   due line (relative wording plus the exact due date), the feeding
   interval, and the last-fed date.
3. Each card SHALL offer three actions: Feed (mark done), Edit, Banish
   (remove).

### Requirement 3: Feeding interaction

**User Story:** As a homeowner, when I finish a task I want feeding the
creature to feel like the creature actually calmed down.

#### Acceptance Criteria

1. WHEN Feed is pressed, the system SHALL be fed via the engine (lastDone
   = today) and all views SHALL re-render with the new mood.
2. The fed card SHALL show a brief calming glow so the change is visible.

### Requirement 4: Managing systems

**User Story:** As a homeowner, I want to add my own systems and correct
mistakes, because no two houses have the same creatures.

#### Acceptance Criteria

1. The app SHALL provide a form to add a system: system name, creature
   name, room, task, interval in days, last-done date.
2. Each card SHALL provide an inline edit form for the same fields, and
   invalid values SHALL be refused (engine validation).
3. Banishing SHALL remove the system from every view.
4. The app SHALL offer "Restore the demo house" and "Empty the house".

### Requirement 5: Persistence & privacy

**User Story:** As a homeowner, I want my house to be exactly as I left
it when I come back, and I don't want an account or a server involved.

#### Acceptance Criteria

1. Systems SHALL persist in the browser's localStorage and reload on
   revisit.
2. On first run, the app SHALL seed a demo house whose creatures cover
   all four moods, so the product explains itself instantly.
3. The app SHALL make no network requests and require no account.

### Requirement 6: Mood is communicated three ways

**User Story:** As any user — including one who can't rely on color — I
want urgency readable without depending on a single channel.

#### Acceptance Criteria

1. Mood SHALL be encoded by face (expression), motion (calm breathing →
   furious shaking), color, and a text label — never by color alone.
2. Creature motion SHALL be disabled when the user prefers reduced
   motion.
3. A legend SHALL explain all four moods in plain words.
