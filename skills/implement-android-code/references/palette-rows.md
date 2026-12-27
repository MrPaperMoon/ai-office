# Palette rows in RecyclerView

The sample palette contains color swatches and a static divider. Each row type specifies which XML layout to use and how to populate the resulting view. The adapter delegates binding to the current item.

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

In this example, the view type matches the layout ID. All rows of a given type must support the same method of creating a view holder.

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

Bind a selected “Ochre” swatch to a holder, then bind an unselected “Indigo” swatch to the same holder. Both the label and the selection state must change. A condition that only sets `isSelected` to true would leave the second row looking selected.

Insert a `Gap` between the swatches and check the types at all three positions. The divider has its own layout, so it never receives a swatch holder. This version uses a fixed list. If the data changes, also verify binding after reordering and check that any handlers you added are reset.
