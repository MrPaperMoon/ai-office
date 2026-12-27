# Choosing patterns for a mirror stroke

## Two input documents

**Requirements.** C1 requires painting a cell and its mirror image on a strip of five cells. C2 counts the center once. Under C3, a lock on any target blocks the entire stroke. Each check starts with a white strip and a different color selected.

**Module diagram.** The app shell `:app` opens `PaintRoute` from `:paint:screen`. The screen calls `paint` from `:paint:rules`. The strip survives rotation and lives until the drawing closes. The task involves neither network nor disk access.

## Decisions by module

| Module | Basis | Choice and participants | Benefits and costs | When to reconsider | Check |
| --- | --- | --- | --- | --- | --- |
| `:app` | One route | Call `PaintRoute` directly | The shell knows nothing about the strip format. It owns the end of the route | If several independent entry points appear, check whether they need a shared coordinator | Exit and open a new drawing |
| `:paint:screen` | C1–C3, one snapshot | [MVVM with UDF](presentation.md) and a ViewModel scoped to the route | Rotation preserves the drawing. The strip, counter, and reason for rejection must be published consistently | Local state is enough for a transient press effect. If independent result streams appear, check whether a reducer is needed | After a blocked stroke, rotate the screen and check the colors |
| `:paint:rules` | Overlap between C2 and C3 | [One use case](domain.md) with a pure `paint` operation | The order of checks can be tested without the UI. The caller must retain and pass in the snapshot | If several sources modify one strip, determine where the changes are serialized | A locked center blocks the stroke and produces zero changes |

## End-to-end check

The user taps cell 2 while cell 4 is locked. The ViewModel passes the snapshot and selected color to `paint`. The rule computes the set {2, 4} and returns `Blocked`. The ViewModel preserves all the colors and publishes the reason with a count of zero. The screen shows why the stroke was blocked. Checking only the color of cell 4 would miss an erroneous change to cell 2.

A single owner makes the calls synchronously and in sequence. A separate queue would require lifetime and cancellation rules without adding any benefit for C1–C3. If one target already has the desired color, the meaning of the counter is still open. Keep the target count and actual change count distinct until that decision is made.
