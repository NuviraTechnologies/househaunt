# Requirements — Due-Date & Mood Engine

## Introduction

HouseHaunt turns home maintenance into creatures whose mood reflects how
urgent their upkeep is. The due-date engine is the heart of the product:
given a maintenance system (an interval in days and the date it was last
done), it computes how many days remain until the task is due and maps
that number to a creature mood. Every screen in the app is a rendering of
this engine's output, so the engine must be exact, pure, and testable
without a browser.

## Requirements

### Requirement 1: Days-until-due computation

**User Story:** As a homeowner, I want the app to tell me exactly how many
days I have before each maintenance task is due, so that nothing quietly
lapses into an expensive repair.

#### Acceptance Criteria

1. WHEN a system has interval I days and was last done A days ago, the
   engine SHALL report days-until-due = I − A.
2. WHEN the task is past due, the engine SHALL report a negative
   days-until-due whose magnitude is the number of overdue days.
3. The engine SHALL count whole calendar days; the time of day at which a
   task was done or checked SHALL NOT change the result.
4. WHEN asked for a due date, the engine SHALL return lastDone + interval
   as an ISO date (YYYY-MM-DD).

### Requirement 2: Mood mapping

**User Story:** As a homeowner, I want each task's urgency expressed as a
creature mood I can read at a glance, so that I know what needs me today
without reading a spreadsheet.

#### Acceptance Criteria

1. WHEN days-until-due is greater than 30, the mood SHALL be Calm (rank 0).
2. WHEN days-until-due is between 8 and 30 inclusive, the mood SHALL be
   Restless (rank 1).
3. WHEN days-until-due is between 1 and 7 inclusive, the mood SHALL be
   Haunting (rank 2).
4. WHEN days-until-due is 0 or negative, the mood SHALL be Furious (rank 3).
5. Mood rank SHALL be monotonic: as days-until-due decreases, rank SHALL
   never decrease.

### Requirement 3: Feeding

**User Story:** As a homeowner, when I finish a maintenance task I want
one action to mark it done, so that the creature calms down and its clock
restarts.

#### Acceptance Criteria

1. WHEN a system is fed, the engine SHALL return a new system whose
   lastDone is the feeding date and whose days-until-due equals its full
   interval.
2. Feeding SHALL NOT mutate the original system object.
3. WHEN a system with an interval greater than 30 days is fed, its mood
   SHALL become Calm regardless of how overdue it was.

### Requirement 4: Validation

**User Story:** As a maintainer of the app, I want malformed systems
rejected loudly at the engine boundary, so that bad data never renders as
a silently wrong mood.

#### Acceptance Criteria

1. The engine SHALL reject a system with a missing id or name.
2. The engine SHALL reject a system whose intervalDays is not a positive
   number.
3. The engine SHALL reject a system whose lastDone is not a parseable date.

### Requirement 5: House summary

**User Story:** As a homeowner, I want one headline state for the whole
house, so that I know in a second whether the house is at peace or
haunting me.

#### Acceptance Criteria

1. The house's overall mood SHALL be the highest-rank mood among its
   systems (Calm for an empty house).
2. The summary SHALL include per-mood counts that sum to the number of
   systems, and a "demanding" count equal to Haunting + Furious systems.
3. Sorting systems by urgency SHALL place the most overdue first.
