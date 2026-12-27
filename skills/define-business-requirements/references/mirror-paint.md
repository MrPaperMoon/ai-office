# A mirror stroke in a mosaic

In this exercise, an artist paints a strip of five cells. They want to create a symmetrical pattern with a single tap. Some cells are locked to prevent changes.

## User journey

The artist chooses a color, taps a cell, and sees the result across the entire strip. The leftmost cell is number 1. Cell 4 is the mirror image of cell 2. If the stroke is blocked, the artist can immediately choose a different cell.

## Acceptance criteria

- **C1.** A tap paints the selected cell and its mirror image across the center of the strip. All other cells keep their colors.
- **C2.** The center cell is its own mirror image. A single tap on it counts as painting one cell.
- **C3.** If either target is locked, reject the whole stroke. Even the unlocked cell must keep its original color. Show a count of zero for this attempt and tell the artist why the stroke was blocked.

## BDD examples

Each check starts with a white strip. A dot represents a white cell and X represents the selected color.

| Example | Given · locked cells | When · cell tapped | Then · strip and count | Acceptance criterion |
| --- | --- | --- | --- | --- |
| E1 | None | 2 | `.X.X.`, 2 | C1 |
| E2 | None | 3 | `..X..`, 1 | C2 |
| E3 | Cell 4 | 2 | `.....`, 0, message explaining that a cell is locked | C3 |
| E4 | Cell 3 | 3 | `.....`, 0, message explaining that a cell is locked | C3 takes precedence over C2 |

To check E3, compare the entire strip before and after the tap. Checking only the locked cell would miss a stroke that painted the other half of the pair.

## What still needs clarification

Suppose cell 2 already has the selected color and cell 4 is white. Should the counter show two cells targeted or one cell changed? Which result does the artist need? The colors after the stroke are known either way. Until the user decides, leave only the expected count for this case open.
