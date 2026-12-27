# Ordering Kotlin declarations and modifiers

## Class structure

Use the following layout after the class header and primary constructor when the project has no ordering convention of its own. Skip groups that do not apply.

1. Properties in the order `private` → `protected` → `internal` → `public`.
2. `init` blocks.
3. Secondary constructors.
4. Functions in the order `public` → `internal` → `protected` → `private`.
5. Nested types, including `inner` classes.
6. `companion object`.

If an `override` omits the visibility modifier, use the visibility of the declaration it overrides to determine its group. Keep overloads of the same function together.

Preserve initialization order even if you have to depart from this layout. Kotlin runs property initializers and `init` blocks in declaration order. Moving a property across an `init` block can change the behavior of the class.

## Related properties

Keep related properties together with no blank line between them, even if their visibility differs. Declare the mutable backing property immediately before its read-only counterpart, as in `_state` and `state` below. Leave one blank line between unrelated properties or groups.

```kotlin
private var searchJob: Job? = null

private val _state = MutableStateFlow(UiState())
val state = _state.asStateFlow()

private val _query = MutableStateFlow("")
val query = _query.asStateFlow()
```

## When to use a folding region

You can group related declarations in a collapsible `//region Name` … `//endregion` block even when their visibility differs. Name the region after the task the declarations perform together. Put functions called from outside the class first, followed by their helpers. For a pair of related properties, simply declare them next to each other.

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

In this example, `changeZoom` stays next to `zoomIn` and `zoomOut`. The next public function, `clearSelection`, follows `//endregion`. If a helper serves several unrelated operations, keep it with the other `private` functions.

## Declaration modifiers

Place the KDoc comment, if any, before the annotations. Then list the modifiers in [Kotlin’s recommended order](https://kotlinlang.org/docs/coding-conventions.html#modifiers-order). Visibility precedes `expect` or `actual`, inheritance modifiers precede `override`, and `override` precedes `suspend`. Examples include `internal actual class`, `protected final override suspend fun`, and `private const val`.

In application code, omit redundant `public` unless the project requires explicit visibility. Such declarations still belong in the `public` group.
