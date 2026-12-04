# Tasks — Due-Date & Mood Engine

- [x] 1. Scaffold `engine.js` as a dual browser/Node module with the
      `MOODS` table and `THRESHOLDS` constants.
- [x] 2. Implement whole-day date helpers (`startOfDay`, `daysBetween`,
      `toISODate`) and verify time-of-day independence.
- [x] 3. Implement `validateSystem` with TypeError/RangeError cases from
      Requirement 4.
- [x] 4. Implement `daysUntilDue` and `nextDueDate` (Requirement 1).
- [x] 5. Implement `moodForDays` / `moodOf` with the exact boundary table
      (Requirement 2).
- [x] 6. Implement immutable `feed()` (Requirement 3).
- [x] 7. Implement `summarizeHouse` and `byUrgency` (Requirement 5).
- [x] 8. Write example-based boundary tests (0, 1, 7, 8, 30, 31 days).
- [x] 9. Write property-based-style tests: monotonic rank sweep,
      overdue⇒Furious sweep, feed⇒Calm sweep, seeded randomized
      agreement check, summary invariants.
- [x] 10. Wire the test suite into the `run-tests-on-save` agent hook so
      engine edits are verified on save.
