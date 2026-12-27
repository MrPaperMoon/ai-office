# Choosing patterns for a mirror stroke

## The two input documents

**Requirements.** C1 requires painting a cell and its mirror image on a strip of five cells. C2 counts the center once. Under C3, a lock on any target blocks the entire stroke. Each check starts with a white strip and a different color selected.

**Module design.** The application module `:app` opens `PaintRoute` from `:paint:screen`. The screen calls `paint` in `:paint:rules`. The drawing survives screen rotation and stays in memory until the user closes it. There is no network or disk I/O.

## Decisions by module

| Module | Rationale | Choice and participants | Benefits and costs | When to reconsider | Verification |
| --- | --- | --- | --- | --- | --- |
| `:app` | Single route | Call `PaintRoute` directly | The app controls when the route closes without knowing how the strip is represented | If the app gains several independent entry points, consider whether they need a shared coordinator | Exit the editor and open a new drawing |
| `:paint:screen` | C1–C3, one snapshot | [MVVM with UDF](presentation.md) and a ViewModel scoped to the route | The drawing survives rotation. The ViewModel must publish the strip, count, and any reason for rejection together | Local state is enough for transient press feedback. Consider a reducer if results start arriving on independent streams | Rotate the screen after a blocked stroke and check the colors |
| `:paint:rules` | Interaction between C2 and C3 | [One use case](domain.md) implemented as a pure function, `paint` | Check precedence without the UI. The caller must retain and supply the snapshot | If multiple sources can update the strip, identify where writes are serialized | A locked center cell blocks the stroke and leaves every cell unchanged |

## End-to-end check

The user taps cell 2 while cell 4 is locked. The ViewModel passes the snapshot and selected color to `paint`. The rule computes the set {2, 4} and returns `Blocked`. The ViewModel preserves all the colors and publishes the reason with a count of zero. The screen shows why the stroke was blocked. Checking only the color of cell 4 would miss an erroneous change to cell 2.

The ViewModel is the only caller and makes one synchronous call at a time. A queue would need a lifecycle and a cancellation policy without helping satisfy C1–C3. If one cell already has the requested color, the display rule for the counter is still open. Keep the two counts separate until that decision is made.
