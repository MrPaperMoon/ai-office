# Palette rows in a RecyclerView

The sample palette contains color swatches (`Swatch`) and a static divider (`Gap`). Each `PaletteRow` specifies an XML layout and defines how to bind the row’s data to the inflated view. The adapter delegates binding to the item at the current position.

```kotlin
sealed interface PaletteRow {
    val layout: Int
    fun bind(view: View)
}

data class Swatch(val title: String, val selected: Boolean) : PaletteRow {
    override val layout = R.layout.swatch

    override fun bind(view: View) {
        view.findViewById<TextView>(R.id.title).text = title
        view.isSelected = selected
    }
}

object Gap : PaletteRow {
    override val layout = R.layout.palette_gap
    override fun bind(view: View) = Unit
}
```

Here, `getItemViewType` returns the layout resource ID. Rows with the same view type must be compatible with the same `ViewHolder` creation logic.

```kotlin
class PaletteAdapter(private val rows: List<PaletteRow>) :
    RecyclerView.Adapter<PaletteAdapter.Cell>() {

    class Cell(view: View) : RecyclerView.ViewHolder(view)

    override fun getItemCount() = rows.size
    override fun getItemViewType(position: Int) = rows[position].layout

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): Cell {
        val inflater = LayoutInflater.from(parent.context)
        return Cell(inflater.inflate(viewType, parent, false))
    }

    override fun onBindViewHolder(holder: Cell, position: Int) {
        rows[position].bind(holder.itemView)
    }
}
```

Bind a selected “Ochre” swatch to a holder, then bind an unselected “Indigo” swatch to the same holder. Verify both the label and the selection highlight. If `bind` only sets `isSelected` when the new value is `true`, Indigo inherits Ochre’s highlight.

Insert a `Gap` between the swatches and check `getItemViewType` at all three positions. The divider has its own layout, so `RecyclerView` cannot give it a holder inflated for a swatch. This adapter uses a fixed list. For a list that changes, also verify rebinding after reordering and check that any listeners you add are cleared when the holder is reused.
