# MVVM, MVI, and UDF

The TypeScript example shows how to identify the architecture from the code. For an implementation with native ViewModels in Kotlin Multiplatform, use the [Kotlin example](kmp-presentation.md), which moves operation dispatch and result handling out of the ViewModel.

<a name="где-меняется-состояние"></a>

## Where does state change?

**Where does an operation’s result go, and who decides how it changes state?** Trace one user action through the request, the response, and the next UI update. Look for three distinct properties of the implementation.

- **MVVM** defines responsibilities. The ViewModel exposes data for the View to render and commands for interacting with the application model.
- **UDF** defines the direction of data flow. State flows to the View and actions flow back to the state owner.
- **MVI** defines a state transition loop. User actions and operation results enter the loop as events. The current state and an event determine the next state and any effects to run. The entire loop can run inside a ViewModel.

### A single save scenario

A user taps “Save”. In this example, repeating the same command before the response arrives does not start a second request. The `saving` state lets you check that rule. Use the scenario to determine how the user knows that the app accepted the command and what they can do while waiting. Both TypeScript implementations call `save()` to send the request and `render(state)` to update the UI. They share the following state definition.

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

Here `submit()` decides whether to start a save and how to update the screen when the request finishes. If the request fails, the command calls `setState("failed")` directly.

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

Here `runSave()` reports failure through `dispatch("saveFailed")`. The same `update` function that handled the tap now computes the next state. You can check both rules by calling that function directly.

- `update("saving", "saveFailed")` returns `{ state: "failed" }`.
- `update("saving", "submitted")` returns `{ state: "saving" }` without emitting an effect that would repeat the request.

In both versions, the view calls the same command.

```ts
const vm = new SaveViewModel();
button.onclick = () => void vm.submit();
```

One entry point can route events to independent handlers, and several methods can feed a single event loop. To identify the architecture behind `vm.submit()`, follow the call to the response handler. Limit your conclusion to the transitions you actually traced.

<a name="границы-состояния-и-подписок"></a>

## State and subscription boundaries

In a document editor, typing should leave the zoom level unchanged, and zooming should preserve the text. The toolbar and preview can both read the title from the document. If each keeps its own editable copy, trace which title actually gets saved.

Consider ownership, consistency, and observation separately.

- **Who owns the value?** Route all title edits to one owner. Other consumers read the latest title from that owner.
- **What must change together?** If the preview shows text and a revision number, publish both in a single snapshot of the same document version. Zoom can change independently.
- **Which values does each component read?** The toolbar needs the title. The preview needs the document and the zoom level. Read each value where it is used. If a component only needs a derived value, check how often that value changes relative to its inputs.

One event loop can dispatch events to several reducers. To identify MVI, trace where the transition rules run and how results reenter the loop. To verify that a value has a single source of truth, look for competing writes to that value.

<a name="независимые-подписки-в-compose"></a>

## Independent subscriptions in Compose

In a document editor, editing text leaves the zoom level unchanged. Zooming preserves the text. Both actions can use the same event entry point while the UI observes two independent values. If the screen needs shared presentation logic, a [reducer](kmp-presentation.md) can delegate text edits and zoom changes to separate handlers. Each value still has one writer.

```kotlin
@Composable
fun EditorScreen(viewModel: EditorViewModel) {
    val document = viewModel.document.collectAsStateWithLifecycle()
    val scale = viewModel.scale.collectAsStateWithLifecycle()

    EditorContent(document, scale, viewModel::onEvent)
}
```

A component that needs only the zoom level can take just `scale`. Read `.value` where it affects rendering. If the document changes frequently but the title rarely does, check whether observing only a derived value would help.

```kotlin
val title by remember(document) { derivedStateOf { document.value.title } }
```

Before saving, capture the document and its revision in one consistent snapshot. If the user can keep typing, an acknowledgment for an earlier revision must preserve subsequent edits. If the UI disables input while saving, verify that it re-enables input after a failure.

Check state emissions separately from rendering. Change the zoom level and use the debugger to verify that the document remains unchanged and to see whether it is emitted again. To determine how many recompositions occur, measure them in the running UI.
