package mosaic

/** A cell color in the sample palette. */
enum class Color {
    /** The initial background color. */
    WHITE,

    /** The pattern color. */
    BLUE,
}

/**
 * One cell in the mosaic.
 *
 * @property color the current fill color.
 * @property locked whether targeting this cell blocks the entire stroke.
 */
data class Cell(val color: Color = Color.WHITE, val locked: Boolean = false)

/**
 * A snapshot of five cells. Positions run from 1 on the left to 5 on the right.
 *
 * @param cells the cells to copy into the snapshot. Later changes to the list have no effect.
 * @throws IllegalArgumentException if the list does not contain exactly five cells.
 */
class Strip(cells: List<Cell>) {
    private val snapshot = cells.toList()

    init {
        require(snapshot.size == 5)
    }

    /**
     * Returns the cell at the one-based [position] (1 to 5).
     * @throws IndexOutOfBoundsException if the position is outside the strip.
     */
    operator fun get(position: Int): Cell = snapshot[position - 1]
}
