# Mirror stroke

A single call to `paint` colors a cell and its mirror image. For example, choosing the second cell on a strip of five white cells produces ⬜🟦⬜🟦⬜. The original strip stays white. You can pass the new strip to the next call.

This example is a Kotlin/JVM library. The screenshots show pages from the API reference generated from KDoc.

[Run the example](#your-first-stroke) · [Understand the result](#targets-and-changes) · [Look up a type](#api-reference) · [Build the HTML reference](#build-the-reference)

## Your first stroke

In `examples/mirror-paint`, run `gradle runSample`. This example was built with Gradle 9.6.0 and JDK 25. Gradle downloads the dependencies on the first run.

The [sample code](samples/MirrorStroke.kt) creates a strip of five cells. Positions start at 1 on the left.

```kotlin
val strip = Strip(List(5) { Cell() })
when (val result = paint(strip, 2, Color.BLUE)) {
    is Applied -> println(result.changed) // [2, 4]
    Blocked -> println("Choose another cell")
}
```

The console prints `[2, 4]`. The mirror position is `6 − 2 = 4`. The center cell is its own mirror image, so a call for position 3 changes just one cell.

### When the mirror cell is locked

The second call in the same example shows how to continue after a blocked stroke.

```kotlin
val strip = Strip(List(5) { Cell(locked = it == 3) })
if (paint(strip, 2, Color.BLUE) == Blocked) {
    println("Choose another cell")
    val next = paint(strip, 1, Color.BLUE)
    if (next is Applied) println(next.changed)
}
```

Here `it` is a zero-based list index, so the fourth cell is locked. Selecting the second cell prints “Choose another cell”. The second cell stays white too. The next call paints an unlocked pair and prints `[1, 5]`.

## Targets and changes

Repeat the stroke on the pair you just painted blue and the operation returns `Applied` again. The `targets` set still contains positions 2 and 4, while `changed` is empty. The caller can tell which cells the stroke targeted and which ones need to be redrawn.

![Dokka lists the properties of Applied and explains the changed cells, the new strip, and all targets](docs/images/applied.png)

The team [has yet to decide](../../skills/define-business-requirements/references/mirror-paint.md#what-still-needs-clarification) which of the two counts the editor should display. The library returns both sets.

## API reference

| Task | Contract |
|---|---|
| Prepare a strip | [Strip, Cell, and Color](src/main/kotlin/mosaic/Strip.kt) define the five cells, their colors, and whether they are locked. |
| Apply a stroke | [paint](src/main/kotlin/mosaic/Paint.kt) accepts a position from 1 to 5. A position outside that range throws `IllegalArgumentException`. |
| Continue painting | [PaintResult](src/main/kotlin/mosaic/PaintResult.kt) distinguishes a successful stroke (`Applied`) from a blocked one (`Blocked`). If the stroke is blocked, reuse the original strip. |

## Build the reference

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
