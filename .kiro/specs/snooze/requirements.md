# Requirements — Snooze (Appease)

## Background

Snoozing lets a user push a due date out by 7 days without marking the
task done. The creature calms down; the obligation is not forgotten.

## User stories

### US-1 Appease a creature for 7 days

> As a user I want to snooze a creature's feeding by 7 days so it stops
> haunting me while I wait for the right time to act.

Acceptance criteria:
- AC-1.1 Each creature card has an "Appease (snooze 7 days)" action.
- AC-1.2 Clicking it pushes the effective due date 7 days beyond the
  current effective due date (max of nextDueDate and any existing
  snoozedUntil).
- AC-1.3 Mood recalculates immediately from the new effective due date.
- AC-1.4 lastDone and intervalDays are not changed.

### US-2 See when an appeasement expires

> As a user I want to see that a creature is appeased and when the snooze
> expires so I am not confused why a nearly-due creature looks calm.

Acceptance criteria:
- AC-2.1 When snoozedUntil is set and extends past the normal due date,
  the card shows "Appeased until <date>".
- AC-2.2 The notice disappears once there is no active snooze.

### US-3 Feeding clears an active snooze

> Completing the task should clear the snooze so the schedule returns to
> its normal cadence.

Acceptance criteria:
- AC-3.1 "Feed it — task done" on a snoozed creature sets lastDone to today
  and removes snoozedUntil.
- AC-3.2 After feeding, daysUntilDue reflects the full interval with no
  residual snooze effect.

### US-4 Stacking snoozes extends further

> Snoozing a creature that is already snoozed adds 7 more days on top of
> the existing snoozedUntil, not on top of today or the base due date.

Acceptance criteria:
- AC-4.1 Snoozing twice from an overdue creature results in a snoozedUntil
  date 14 days beyond the original effective due date.
- AC-4.2 Each additional snooze adds exactly 7 days to the previous
  snoozedUntil.
