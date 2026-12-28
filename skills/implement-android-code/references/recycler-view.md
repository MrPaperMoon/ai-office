# A RecyclerView row delegate

To insert a static divider between two rows without adding a special case to the shared adapter, let each `RowDelegate` specify its layout and binding logic. The adapter selects the delegate by position and creates a `ViewHolder` for the view type. It calls `unbind` on the previous delegate when a different delegate takes over or the holder is recycled.

## From position to layout

In this example, the XML layout resource ID serves as the view type. The base delegate allows a no-op `bind`, so a static item needs only a layout resource.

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

## Which delegate receives the unbind event?

When a holder is reused, the same position may refer to a different item. Store the delegate that last bound the view in `Holder.bound`. This lets `release()` remove the correct listeners even if the holder is rebound without an intervening call to `onViewRecycled`.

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

On a full bind, the text row delegate must set every field that can change. In `unbind`, cancel any work scoped to the row. A click must act on the current model. If the delegate changes, partial updates for the previous row are insufficient.

**Verification.** Insert a `DividerRow()` between two rows. Scroll them off screen and back. Check that the labels and click actions match the current items. Bind two different rows of the same view type to one holder in succession. Verify that the first delegate receives `unbind` and that a tap triggers only the second row’s action.
