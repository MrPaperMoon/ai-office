# Binding color swatches in a RecyclerView

The sample palette contains color swatches and a static divider. Each row specifies an XML layout and how to bind its data to the inflated view. The adapter delegates binding to the item at the current position.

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

The adapter uses the layout resource ID as the view type. All rows with the same view type must be able to use a holder created the same way.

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

Bind a selected “Ochre” swatch, then reuse the same holder for an unselected “Indigo” swatch. Check both the label and the selection highlight. If the binding code only ever sets `isSelected` to true, Indigo will inherit Ochre’s highlight.

Insert a `Gap` between the swatches and check the view type at all three positions. The divider has its own layout, so RecyclerView never gives it a holder inflated for a swatch. This example uses a fixed list. For a mutable list, also test rebinding after reordering and check that any listeners you add are cleared when the holder is reused.
