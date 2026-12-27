# The template list and the editor’s entry point

The [MVP discussion](../../define-business-requirements/references/template-editor-mvp.md) stopped at a live preview. For this design, assume the user has agreed to persistence. A guest confirms the draft, sees the template in the list, and expects the same template to be there after restarting the app.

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

Arrows show direct build dependencies. The shared Kotlin module declares the draft type and the collection interface. The collection supports adding a template and observing saved templates. Its data layer implementation encapsulates persistence.

## Why the list feature wires the components together

After the user chooses guest mode, the app shell opens `TemplatesEntry`. The list feature owns the creation flow. It opens the editor dialog and receives the draft on confirmation. Its entry point therefore calls the collection factory and passes the collection to the list screen. The editor only needs the initial field values and a callback for confirmation.

| Stage | Who writes and who reads | What the guest sees |
| --- | --- | --- |
| Editing | The editor updates `TemplateDraft`. The form fields and preview card read the same snapshot | The dialog shows a green “Books” card. No template has been saved yet |
| Confirmation | The list receives the draft and calls `add`. The implementation persists the entry with an ID before `observe` emits the update | A single green “Books” card appears in the list |
| App restart | A new collection instance loads local data for the same guest. Use the template ID to verify the name, subject, and body | The same card appears after the app restarts |

**Diamond dependency check.** The list depends on the editor to produce a draft and on the local collection to persist it. Both dependency paths lead to `:shared:templates`. Sharing one draft type keeps the editor and persistence layer aligned on the same set of fields.

Changes to the dialog belong in the editor. Changes to the start destination belong in the app shell. If the storage format changes, check the adapter and, if the factory signature changes, the code that creates the collection. Whether the draft should stay open after a failed save is a separate product decision. The successful save flow tells us nothing about recovery from a failure.
