# Recognizing MVVM, MVI, and UDF in code

The TypeScript examples below show how to identify each pattern by tracing what the code does. For native ViewModels in KMP, see the [Kotlin example](kmp-presentation.md), which moves the decision to start work and the handling of results out of the ViewModel.

## Find the code that changes state

**Where does an operation’s result go, and who decides how it changes state?** Follow one user action through the request, the response, and the next UI update. Look for three distinct aspects of the implementation.

- **MVVM** describes roles. The ViewModel gives the View data to display and commands for interacting with the application model.
- **UDF** describes the direction of data flow. State flows to the View and actions flow back to the state owner.
- **MVI** describes a loop that processes user actions and operation results as events. Given the current state and an event, the loop determines the next state and any effects to run. The whole loop can live inside a ViewModel.

### Two ways to handle a tap on Save

A user taps Save twice before the first request finishes. In this example, the second tap must leave the original request in progress without starting another one. The `saving` state gives you a way to test that rule. Check how users know the first tap registered and what they can do while waiting. Both TypeScript implementations call `save()` to send the request and `render(state)` to update the UI. They use the same state definition.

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

Here `submit()` decides both whether to start a save and how to update the screen when the request finishes. If the request fails, the command calls `setState("failed")` directly.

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

Here `runSave()` reports failure by calling `dispatch("saveFailed")`. The same `update` function that handled the tap now computes the next state. You can test both rules by calling that function directly.

- `update("saving", "saveFailed")` returns `{ state: "failed" }`.
- `update("saving", "submitted")` returns `{ state: "saving" }` with no effect, so a second tap cannot trigger a duplicate request.

In both versions, the view calls the same command.

```ts
const vm = new SaveViewModel();
button.onclick = () => void vm.submit();
```

A single entry point can dispatch events to independent handlers, and several methods can feed a single event loop. Seeing `vm.submit()` at the call site tells you little about which design is in use. Follow the call to the response handler and limit your conclusion to the transitions you actually traced.

## Decide which state to share and what to observe

In a document editor, typing should leave the zoom level unchanged, and zooming should preserve the text. The toolbar and preview can both read the title from the document. If each keeps its own editable copy, trace which title actually gets saved.

Consider ownership, consistency, and observation separately.

- **Who owns the value?** Route all title edits to one owner. Other consumers read the latest title from that owner.
- **What must change together?** If the preview shows text and a revision number, publish both in a single snapshot of the same document version. Zoom can change independently.
- **Which values does each component read?** The toolbar needs the title. The preview needs the document and the zoom level. Read each value where it is used. If a component only needs a derived value, check how often that value changes relative to its inputs.

A single event loop can dispatch events to several reducers. To identify MVI, trace where transition rules run and where results reenter the loop. To verify a single source of truth, look for competing writes to the same value.

## Independent subscriptions in Compose

The editor can route text edits and zoom changes through one entry point while observing the document and zoom level separately. If the screen needs shared presentation logic, a [reducer](kmp-presentation.md) can delegate edits and zoom changes to separate handlers. Each value still has one writer. Changing either value must leave the other intact.

```kotlin
@Composable
fun EditorScreen(viewModel: EditorViewModel) {
    val document = viewModel.document.collectAsStateWithLifecycle()
    val scale = viewModel.scale.collectAsStateWithLifecycle()

    EditorContent(document, scale, viewModel::onEvent)
}
```

If a component only displays the zoom level, pass it just `scale`. Read `.value` in the composable that uses it for rendering. When the document changes much more often than its title, check whether observing a derived title reduces unnecessary updates.

```kotlin
val title by remember(document) { derivedStateOf { document.value.title } }
```

Before saving, capture the document and its revision in one consistent snapshot. If the user can keep typing, a response confirming an earlier save must preserve all subsequent edits. If the UI disables input while saving, verify that it re-enables input after a failure.

Check state emissions separately from rendering. Change the zoom level and use the debugger to verify that the document remains unchanged and to see whether it is emitted again. To count recompositions, measure them in the running UI.
