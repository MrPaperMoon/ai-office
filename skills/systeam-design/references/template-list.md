# Template list and editor entry point

In the [MVP analysis](../../define-business-requirements/references/template-editor-mvp.md), the guest journey ended at the preview. Consider one possible next step. The guest has confirmed the input and seen the template in the list. They expect to find it again after restarting the app.

## Modules

```mermaid
flowchart TD
    app[":app"]
    list[":feature:templates"]
    editor[":feature:template-editor"]
    store[":data:templates-local"]
    model[":shared:templates"]
    app -->|TemplatesEntry| list
    list -->|TemplateEditor| editor
    list -->|createCollection| store
    list -->|observe, add| model
    editor -->|TemplateDraft| model
    store -->|TemplateCollection, TemplateDraft| model
```

The arrows show direct build dependencies. The shared Kotlin module defines the draft type and collection contract. The collection needs two operations, one to add a template and one to observe saved entries. The data layer implementation hides the storage mechanism.

## Why the list wires the dependencies

The shell opens `TemplatesEntry` after the user chooses guest mode. From there, the list controls creation, opens the dialog, and accepts the confirmed draft. That is why the list entry point calls the collection factory. The screen receives the collection. The editor needs only initial values and a confirmation handler.

| Stage | Who writes and who reads | What the guest sees |
| --- | --- | --- |
| Input | The editor updates `TemplateDraft`. The form fields and the card read the same snapshot | The dialog shows the name “Books” and the color green. The collection has no entry yet |
| Confirmation | The list accepts the draft and calls `add`. The implementation saves the entry with an ID, then `observe` publishes the update | A single green “Books” card appears in the list |
| Relaunch | A new collection reads local data for the same guest. Use the ID to check the name, subject, and content | The same card is visible after the app closes and restarts |

**Diamond check.** The list has two dependency paths. It receives a draft through the editor and passes it to storage through the local collection. Both paths converge on `:shared:templates`. A single draft type keeps the form and the stored record consistent with each other.

A change to the dialog stays in the editor. A change to the initial screen stays in the app shell. When replacing the storage format, check the adapter and, if the factory signature changes, the place where the collection is created. If saving fails, someone must decide whether to keep the draft open. The successful journey alone cannot settle that question.
