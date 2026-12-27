# RecyclerView row delegate

The task is to place a static divider between two rows without adding a branch to the shared adapter. A delegate describes the layout and binding for a particular row. The adapter selects the delegate by position, creates a holder, and notifies the delegate when the row is unbound.

## From position to layout

In this design, the XML resource ID serves as the view type. The base delegate allows binding to do nothing. A static item only needs to specify a resource.

```kotlin
abstract class RowDelegate {
    abstract val layoutId: Int
    open fun bind(view: View, payloads: List<Any>, onAction: (String) -> Unit) {}
    open fun unbind(view: View) {}
}

class DividerRow : RowDelegate() {
    override val layoutId = R.layout.row_divider
}
```

## Who receives the unbind event

When a holder is reused, the position may already refer to another item. Keep a reference to the delegate that actually populated the view. This lets you remove handlers even when rebinding without an intervening call to `onViewRecycled`.

```kotlin
class Rows(
    private val items: List<RowDelegate>,
    private val onAction: (String) -> Unit
) : RecyclerView.Adapter<Rows.Holder>() {
    class Holder(view: View) : RecyclerView.ViewHolder(view) {
        var bound: RowDelegate? = null
        fun release() {
            bound?.unbind(itemView)
            itemView.setOnClickListener(null)
            bound = null
        }
    }

    override fun getItemCount() = items.size
    override fun getItemViewType(position: Int) = items[position].layoutId

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): Holder {
        val inflater = LayoutInflater.from(parent.context)
        return Holder(inflater.inflate(viewType, parent, false))
    }

    override fun onBindViewHolder(holder: Holder, position: Int) {
        onBindViewHolder(holder, position, emptyList())
    }

    override fun onBindViewHolder(holder: Holder, position: Int, payloads: List<Any>) {
        val next = items[position]
        val same = holder.bound === next
        if (!same) holder.release()
        holder.bound = next
        next.bind(holder.itemView, if (same) payloads else emptyList(), onAction)
    }

    override fun onViewRecycled(holder: Holder) {
        holder.release()
        super.onViewRecycled(holder)
    }
}
```

During a full bind, a text delegate sets every mutable field. On unbind, it cancels work owned by the row. The click handler must reference the current model. If the delegate changes, partial data from the previous row is insufficient.

**Verification.** Insert `DividerRow()` between two rows. Scroll them off screen and back. Labels and actions must match the current items. Reuse one holder for two different rows of the same type. Check that the first received `unbind` and that tapping triggers only the second row’s action.
