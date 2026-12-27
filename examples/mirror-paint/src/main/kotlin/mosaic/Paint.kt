package mosaic

/**
 * Paints the selected cell and its mirror image in one stroke.
 *
 * Position 2 mirrors position 4. The center cell (3) counts as a single target.
 * A lock on any target blocks the entire stroke, even when the center is the only target.
 * Repeating the same color on an unlocked pair leaves [Applied.changed] empty.
 *
 * @param strip the original strip. Its colors stay unchanged regardless of the outcome.
 * @param position the selected cell’s position from left to right, from 1 to 5.
 * @param color the color to apply to both targets.
 * @return [Applied] with a new strip, or [Blocked] if at least one target is locked.
 * @throws IllegalArgumentException if [position] is out of range.
 * @sample samples.mirrorStroke
 */
fun paint(strip: Strip, position: Int, color: Color): PaintResult {
    require(position in 1..5)
    val targets = setOf(position, 6 - position)
    if (targets.any { strip[it].locked }) return Blocked

    val changed = targets.filterTo(mutableSetOf()) { strip[it].color != color }
    val cells = (1..5).map { index ->
        val cell = strip[index]
        if (index in changed) cell.copy(color = color) else cell
    }
    return Applied(Strip(cells), targets, changed)
}
