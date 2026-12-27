package mosaic

/** The result of one call to [paint]. */
sealed interface PaintResult

/**
 * A locked target prevented the entire stroke. Reuse the original strip for the next call.
 *
 * @sample samples.protectedReflection
 */
data object Blocked : PaintResult

/**
 * The stroke succeeded. If all targets already had the requested color, [changed] is empty.
 *
 * @property strip the new strip to use for the next stroke.
 * @property targets the positions of the selected cell and its mirror, counting the center only once.
 * @property changed the subset of [targets] whose cells changed color.
 */
data class Applied(
    val strip: Strip,
    val targets: Set<Int>,
    val changed: Set<Int>,
) : PaintResult
