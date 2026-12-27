# Ordering Kotlin declarations and modifiers

## Order of declarations in a class

After the class header and primary constructor, group declarations in the following order. Skip any groups that do not apply.

1. Properties in the order `private` → `protected` → `internal` → `public`.
2. `init` blocks.
3. Secondary constructors.
4. Functions in the order `public` → `internal` → `protected` → `private`.
5. Nested types, including `inner` classes.
6. `companion object`.

If an `override` omits the visibility modifier, use the visibility of the declaration it overrides to determine its group. Keep overloads of the same function together.

Preserve initialization order even if you have to depart from this layout. Property initializers and `init` blocks run from top to bottom. Moving a property across an `init` block can change how the class behaves.

## Related properties

Keep related properties together with no blank line between them, even if their visibility differs. Put the mutable backing property immediately before its read-only counterpart. Leave one blank line between unrelated properties or groups.

```kotlin
private var searchJob: Job? = null

private val _state = MutableStateFlow(UiState())
val state = _state.asStateFlow()

private val _query = MutableStateFlow("")
val query = _query.asStateFlow()
```

## When to use a folding region

You can group related declarations in a collapsible `//region Name` … `//endregion` block even when their visibility differs. Name the region after the task the declarations perform together. Put the functions called from outside the class first, followed by their helpers. A pair of related properties only needs to sit together.

```kotlin
//region Zoom
fun zoomIn() = changeZoom(1)

fun zoomOut() = changeZoom(-1)

private fun changeZoom(delta: Int) {
    zoom = (zoom + delta).coerceIn(1, 10)
}
//endregion

fun clearSelection() {
    selection.clear()
}
```

Here `changeZoom` stays next to the two commands that call it. The group of public functions resumes after `//endregion`. If a helper serves several unrelated operations, keep it with the other `private` functions.

## Declaration modifiers

Put KDoc first if needed, followed by annotations and modifiers in [Kotlin’s recommended order](https://kotlinlang.org/docs/coding-conventions.html#modifiers-order). Visibility comes before `expect` or `actual`, inheritance modifiers precede `override`, and `override` precedes `suspend`. Examples include `internal actual class`, `protected final override suspend fun`, and `private const val`.

In application code, omit redundant `public` unless the project requires explicit visibility. Such declarations still belong in the `public` group.
