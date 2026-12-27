package mosaic

/** The result of one call to [paint]. */
sealed interface PaintResult

/**
 * At least one target is locked. Use the original strip for the next stroke.
 *
 * @sample samples.protectedReflection
 */
data object Blocked : PaintResult

/**
 * The stroke was allowed, even if every target already had the selected color.
 *
 * @property strip the new strip to use for the next stroke.
 * @property targets the distinct positions of the selected cell and its mirror image.
 * @property changed the positions in [targets] where the color actually changed.
 */
data class Applied(
    val strip: Strip,
    val targets: Set<Int>,
    val changed: Set<Int>,
) : PaintResult
