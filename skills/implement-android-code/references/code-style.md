# Declaration and modifier order in Kotlin

## Class structure

After the class header and primary constructor, place declarations in the following order. Skip any sections that do not apply.

1. Properties in the order `private` → `protected` → `internal` → `public`.
2. `init` blocks.
3. Secondary constructors.
4. Functions in the order `public` → `internal` → `protected` → `private`.
5. Nested types, including `inner` classes.
6. `companion object`.

For an `override` with no explicit visibility modifier, use the visibility of the original declaration to determine its group. Keep overloads of the same function together.

Preserve initialization order even when that means departing from this layout. Property initializers and `init` blocks run from top to bottom. Moving a property across an `init` block can change class behavior.

## Related properties

Place related properties together without a blank line, even when they have different visibility. Declare the mutable source first, immediately followed by the read-only property. Leave one blank line between unrelated properties or groups.

```kotlin
private var searchJob: Job? = null

private val _state = MutableStateFlow(UiState())
val state = _state.asStateFlow()

private val _query = MutableStateFlow("")
val query = _query.asStateFlow()
```

## When to use a region

You can group related declarations in a collapsible `//region Name` … `//endregion` block even when they have different visibility. Name the block for the shared task. Start with functions called from outside, then place their helpers. For a pair of related properties, keeping them adjacent is enough.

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

Here `changeZoom` stays next to both zoom commands. The group of public functions continues after `//endregion`. If several independent operations need a helper, keep it in the general `private` group.

## Declaration modifiers

Put KDoc first if needed, followed by annotations and modifiers in [Kotlin’s recommended order](https://kotlinlang.org/docs/coding-conventions.html#modifiers-order). Visibility comes before `expect` or `actual`, inheritance modifiers precede `override`, and `override` precedes `suspend`. Examples include `internal actual class`, `protected final override suspend fun`, and `private const val`.

In application code, omit redundant `public` unless the project requires explicit visibility. Such declarations still belong in the `public` group.
