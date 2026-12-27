# Modules for a mirror stroke

A sample editor displays a strip of five cells. A stroke changes the color of a cell and its mirror image. The center cell counts once. A lock on any target blocks the entire stroke. The editor works locally and keeps changes until the drawing closes.

## From criterion to operation

| Criterion | Input | What to check with the decision owner |
| --- | --- | --- |
| C1. Symmetry | Tap 2 on a white strip | Only 2 and 4 change |
| C2. Center | Tap 3 | One target, one change |
| C3. Protection | Tap 2 with cell 4 locked | All five colors are preserved and the reason for blocking the stroke is visible |
| C3. Overlap with C2 | Tap the locked cell at 3 | The stroke is blocked and the counter shows zero |

In all four cases, the selected color differs from the original one. If the colors already match, the question of whether to count targets or actual changes remains open. Keep both values in the result until the display rule is settled.

## Owners and contracts

- `:paint:rules` defines the immutable strip `Strip` and the operation `paint(strip, position, color)`. The position ranges from 1 to 5. The target set contains `position` and `6 − position`. If any target is locked, the operation returns `Blocked`. Otherwise, `Applied` contains the new strip, the target set, and the set of positions that changed.
- `:paint:screen` exposes `PaintRoute`. Its ViewModel holds the strip, selected color, and result of the last attempt. It processes input events sequentially. In one transition, the ViewModel either publishes a new snapshot with the result or keeps the strip and shows why the stroke was blocked.
- `:app` opens the route and determines when the drawing closes. The route owns the ViewModel. Rotating the screen preserves the drawing. Leaving the route ends the session.

## Build dependency graph

```text
:app ── PaintRoute ──→ :paint:screen ── Strip, paint, PaintResult ──→ :paint:rules
```

The strip data and stroke rule sit at the center. Screen state and tap handling sit outside them. The app shell knows only the route. Building the rules separately lets ordinary Kotlin tests verify them without Android.

## Check the boundary

Trace C3 from the screen. The ViewModel passes the original snapshot and position 2. The rule forms the pair, finds that cell 4 is locked, and rejects the stroke before changing any colors. The screen receives the original strip and an explanation. If the UI paints cell 2 first, checking the entire snapshot catches the partial change.

Replace the tap with a keyboard selection. The mapping from user action to position changes. The rule tests stay the same. If drawings need to persist across sessions, revisit who owns loading and saving.
