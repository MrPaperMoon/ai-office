# MVVM, MVI, and UDF

The TypeScript example shows how to identify the architecture from the code. For native ViewModels in KMP, use the [Kotlin example](kmp-presentation.md), where the logic for handling results and starting work lives outside the ViewModel.

## Where state changes

**Where does the result of an operation go, and who decides how it changes state?** Trace one scenario from the user’s action through the response to the updated view. Distinguish three properties of the implementation.

- **MVVM** describes roles. The ViewModel provides the view with data to display and commands to interact with the application model.
- **UDF** describes the direction of flow. State goes to the view and actions return to the state owner.
- **MVI** describes a transition loop. User actions and operation results enter it as events. The loop uses the current state and event to determine the next state and necessary effects. It can run inside a ViewModel.

### One save scenario

The user taps “Save”. In this example, repeating the command before the response arrives does not create another request. The `saving` state lets you check this rule. Use the scenario to determine how users know the command was accepted and what they can do before the response arrives. In both TypeScript versions, `save()` makes the request and `render(state)` displays the state. They share the same state definition.

```ts
type State = "idle" | "saving" | "saved" | "failed";
```

#### MVVM with a direct command

```ts
class SaveViewModel {
  private state: State = "idle";

  private setState(state: State) {
    this.state = state;
    render(state);
  }

  async submit() {
    if (this.state === "saving") return;

    this.setState("saving");
    try {
      await save();
    } catch {
      this.setState("failed");
      return;
    }
    this.setState("saved");
  }
}
```

The `submit()` command decides whether saving can start and chooses the state after the response. On failure, it calls `setState("failed")` directly.

#### MVI inside a ViewModel

```ts
type SaveEvent = "submitted" | "saveSucceeded" | "saveFailed";
type Transition = { state: State; effect?: "save" };

function update(state: State, event: SaveEvent): Transition {
  if (event === "submitted" && state !== "saving") {
    return { state: "saving", effect: "save" };
  }
  if (state === "saving" && event === "saveSucceeded") {
    return { state: "saved" };
  }
  if (state === "saving" && event === "saveFailed") {
    return { state: "failed" };
  }
  return { state };
}

class SaveViewModel {
  private state: State = "idle";

  submit() {
    this.dispatch("submitted");
  }

  private dispatch(event: SaveEvent) {
    const next = update(this.state, event);
    if (next.state !== this.state) {
      this.state = next.state;
      render(this.state);
    }
    if (next.effect === "save") void this.runSave();
  }

  private async runSave() {
    try {
      await save();
    } catch {
      this.dispatch("saveFailed");
      return;
    }
    this.dispatch("saveSucceeded");
  }
}
```

The function that performs the save, `runSave()`, reports an error through `dispatch("saveFailed")`. The same `update` function that handled the tap computes the next state. You can check two rules by calling the function directly.

- `update("saving", "saveFailed")` returns `{ state: "failed" }`.
- `update("saving", "submitted")` returns `{ state: "saving" }` without an effect that would repeat the request.

In both versions, the view calls the same command.

```ts
const vm = new SaveViewModel();
button.onclick = () => void vm.submit();
```

A single entry point can route events to independent handlers. Several methods can feed a common loop. If all you see is a call to `vm.submit()`, trace the implementation to where it handles the response. Limit the conclusion to the transitions you could verify.

## State and subscription boundaries

In a document editor, text and zoom change independently. Zooming preserves the text. Editing the text preserves the zoom level. The toolbar and preview can get their titles from the same document. If both components hold their own editable copies of the title, find out which value gets saved in the document.

Examine three questions separately.

- **Who owns each fact?** Route title changes to a single owner. Other consumers get the current value from that owner.
- **What must change together?** If the preview shows text and a revision number, they must come from the same version of the document. Pass them together in a consistent snapshot. Zoom can update separately.
- **What does the consumer read?** The toolbar needs the title. The preview needs both the document and the zoom level. Read data where it is used. If a consumer needs only a derived value, check how often it changes relative to the source data.

A shared transition loop can route events to several reducers. When checking MVI, trace who applies the transition rules and where operation results return. When checking for a single source of truth, look for competing writes to the same fact.

## Independent subscriptions in Compose

Consider a document editor. Editing the text preserves the zoom level. Zooming preserves the text. Both operations can go through a single entry point even though the UI observes two independent values. If you need shared presentation logic, a [reducer](kmp-presentation.md) can delegate document edits and zoom changes to different handlers. Each value still has a single owner responsible for writes.

```kotlin
@Composable
fun EditorScreen(viewModel: EditorViewModel) {
    val document = viewModel.document.collectAsStateWithLifecycle()
    val scale = viewModel.scale.collectAsStateWithLifecycle()

    EditorContent(document, scale, viewModel::onEvent)
}
```

A component that needs only the zoom level can take just `scale`. Read `.value` where it affects rendering. If the document changes frequently but the title rarely changes, check whether observing only a derived value helps.

```kotlin
val title by remember(document) { derivedStateOf { document.value.title } }
```

Before saving, capture a consistent snapshot of the document and its version. If the user can keep typing, an acknowledgment that an older version was saved must leave newer edits intact. If input is locked, check that an error releases the lock.

Check emissions separately from rendering. When the zoom level changes, use the debugger to check whether the document stayed intact and whether it was emitted again. To draw conclusions about the number of recompositions, measure them in a running UI.
