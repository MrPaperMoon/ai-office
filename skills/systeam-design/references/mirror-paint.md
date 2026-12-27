# Modules for a mirror stroke

A sample editor displays a strip of five cells. A stroke changes the color of a cell and its mirror image. The center cell counts once. A lock on any target blocks the entire stroke. The editor works locally and keeps changes until the drawing closes.

## From acceptance criterion to operation

| Criterion | Input | What to verify in the component that makes the decision |
| --- | --- | --- |
| C1. Symmetry | Tap 2 on a white strip | Only 2 and 4 change |
| C2. Center | Tap 3 | One target, one change |
| C3. Locked target | Tap cell 2 with cell 4 locked | All five cells retain their original colors. The UI explains why the stroke was blocked |
| C3. Interaction with C2 | Tap the locked center cell at position 3 | The stroke is blocked and the counter shows zero |

In all four cases, the selected color differs from the original one. If the colors already match, the question of whether to count targets or actual changes remains open. Keep both values in the result until the display rule is settled.

## Owners and contracts

- `:paint:rules` defines the immutable `Strip` type and the `paint(strip, position, color)` operation. Positions range from 1 to 5. The target set contains `position` and `6 − position`. A lock on any target produces `Blocked`. Otherwise, `Applied` carries a new strip, all targeted positions, and the subset that changed color.
- `:paint:screen` exposes `PaintRoute`. Its ViewModel holds the strip, the selected color, and the result of the last attempt. It processes input events sequentially. In one state transition, it publishes either the updated strip and stroke result or the unchanged strip and the reason the stroke was blocked.
- `:app` opens the route and controls when the editing session ends. The ViewModel is scoped to the route, so the drawing survives screen rotation. Leaving the route ends the session.

## Build dependency graph

```text
:app ── PaintRoute ──→ :paint:screen ── Strip, paint, PaintResult ──→ :paint:rules
```

The rules module owns the strip representation and the painting algorithm. The screen module handles taps and UI state. The app only needs to know how to open the route. Keeping the rules in a separate build module lets you test them with plain Kotlin tests without an Android runtime.

## Checking the boundary

Trace C3 from the screen. The ViewModel passes the current snapshot and position 2 to the rule. The rule computes the pair, finds that cell 4 is locked, and rejects the stroke before changing either cell. The UI receives the original strip and an explanation. Comparing the complete snapshot catches a partial change if the UI paints cell 2 before checking the rule.

Replace the tap with a keyboard selection. The mapping from user action to position changes. The rule tests stay the same. If drawings need to persist across sessions, revisit who owns loading and saving.
