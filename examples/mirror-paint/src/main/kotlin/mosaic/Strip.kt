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
 * @property locked whether to block the entire stroke if it targets this cell.
 */
data class Cell(val color: Color = Color.WHITE, val locked: Boolean = false)

/**
 * A snapshot of five cells, numbered from 1 to 5 from left to right.
 *
 * @param cells the initial cells. Later changes to the list do not affect the snapshot.
 * @throws IllegalArgumentException if the list does not contain exactly five cells.
 */
class Strip(cells: List<Cell>) {
    private val snapshot = cells.toList()

    init {
        require(snapshot.size == 5)
    }

    /**
     * Returns the cell at [position], from 1 to 5.
     * @throws IndexOutOfBoundsException if the position is outside the strip.
     */
    operator fun get(position: Int): Cell = snapshot[position - 1]
}
