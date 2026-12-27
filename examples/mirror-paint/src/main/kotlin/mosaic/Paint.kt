package mosaic

/**
 * Paints the selected cell and its mirror image in one stroke.
 *
 * Selecting position 2 also targets position 4. The center cell (3) appears only once in the target set.
 * If any target is locked, this function returns [Blocked] without painting any cells. This also applies to the center.
 * Applying the same color again to an unlocked pair leaves [Applied.changed] empty.
 *
 * @param strip the input strip, which this function never modifies.
 * @param position the selected cell’s one-based position, counted from the left (1 to 5).
 * @param color the color to apply to every target.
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
