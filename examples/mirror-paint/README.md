# Mirror stroke

Call `paint` once to color a cell and its mirror image. Start with five white cells and select the second cell to get ⬜🟦⬜🟦⬜. The function leaves the original strip untouched and returns a new strip you can use for the next stroke.

This example is a Kotlin/JVM library. The screenshots show pages from the API reference generated from KDoc.

[Run the example](#your-first-stroke) · [Understand the result](#targeted-cells-and-changed-cells) · [Look up a type](#api-reference) · [Build the HTML reference](#building-the-api-reference)

## Your first stroke

In `examples/mirror-paint`, run `gradle runSample`. This example was built with Gradle 9.6.0 and JDK 25. Gradle downloads the dependencies on the first run.

The [sample code](samples/MirrorStroke.kt) creates a strip of five cells. The API numbers positions from left to right, starting at 1.

```kotlin
val strip = Strip(List(5) { Cell() })
when (val result = paint(strip, 2, Color.BLUE)) {
    is Applied -> println(result.changed) // [2, 4]
    Blocked -> println("Choose another cell")
}
```

The sample prints `[2, 4]`. The mirror position is `6 − 2 = 4`. The center cell mirrors itself, so selecting position 3 changes only that cell.

### When the mirror cell is locked

The second call in the same sample uses a fresh strip and shows how to continue after a blocked stroke.

```kotlin
val strip = Strip(List(5) { Cell(locked = it == 3) })
if (paint(strip, 2, Color.BLUE) == Blocked) {
    println("Choose another cell")
    val next = paint(strip, 1, Color.BLUE)
    if (next is Applied) println(next.changed)
}
```

Here `it` is a zero-based list index, so the fourth cell is locked. Selecting the second cell prints “Choose another cell” and leaves the second cell white as well. The next call paints the unlocked pair and prints `[1, 5]`.

## Targeted cells and changed cells

Repeating the stroke on the same pair of blue cells returns `Applied` again. The `targets` set still contains positions 2 and 4, but `changed` is empty. The caller can tell which cells the stroke targeted and which ones need redrawing.

![Dokka lists the properties of Applied and explains the changed cells, the new strip, and all targets](docs/images/applied.png)

Which of the two counts the editor should display is [still an open question](../../skills/define-business-requirements/references/mirror-paint.md#what-still-needs-clarification). The library returns both sets.

## API reference

| Task | Contract |
|---|---|
| Prepare a strip | [Strip, Cell, and Color](src/main/kotlin/mosaic/Strip.kt) define the five cells, their colors, and whether they are locked. |
| Apply a stroke | Pass a position from 1 to 5 to [paint](src/main/kotlin/mosaic/Paint.kt). The function throws `IllegalArgumentException` for any other position. |
| Continue painting | [PaintResult](src/main/kotlin/mosaic/PaintResult.kt) distinguishes a successful stroke (`Applied`) from a blocked one (`Blocked`). If the stroke is blocked, reuse the original strip. |

## Building the API reference

Run this command in the example directory.

```sh
gradle runSample apiDocs
```

Extract all of `build/distributions/mirror-paint-api.zip`. Open `index.html` and follow the link to `mosaic.paint`. The **Samples** section shows the same call that `runSample` executed. Under **Return**, follow the link to `Blocked` for the second example with a locked cell.

![The Dokka page for paint shows parameters, return values, the exception, and a sample that selects the second cell](docs/images/paint.png)

## Related resources

- [Rules and acceptance examples](../../skills/define-business-requirements/references/mirror-paint.md)
- [Pseudocode and a manual walkthrough](../../skills/implement-android-code/references/feature-workflow.md#mirror-stroke)
- [Separating the rule from the screen](../../skills/systeam-design/references/mirror-paint.md)
- [Dokka configuration and packaging task](build.gradle.kts)
