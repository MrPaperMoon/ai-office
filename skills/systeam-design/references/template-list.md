# The template list and the editor’s entry point

In the [MVP example](../../define-business-requirements/references/template-editor-mvp.md), the guest’s journey ended with a live preview. This design explores the branch in which the guest confirms the draft, sees the template in the list, and expects to find it there again after restarting the app.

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

Arrows represent direct build dependencies. The shared Kotlin module `:shared:templates` defines the `TemplateDraft` type and the `TemplateCollection` contract. The collection exposes two operations, `add` to save a template and `observe` to monitor saved templates. The implementation in `:data:templates-local` encapsulates the storage details.

## Why the list feature wires the components together

When the user chooses guest mode, the app shell opens `TemplatesEntry`. The list feature owns the rest of the creation flow. It opens the editor dialog and receives the draft when the guest confirms it. For that reason, `TemplatesEntry` calls `createCollection` and passes the collection to the list screen. The editor needs only the initial field values and a confirmation callback.

| Stage | Write and read paths | What the guest sees |
| --- | --- | --- |
| Editing | The editor updates `TemplateDraft`. The form fields and preview card read the same snapshot | The dialog shows a green card named “Books”. The collection has no entry for it yet |
| Confirmation | The list receives the draft and calls `add`. The implementation persists the template with an ID before `observe` emits the update | A single green “Books” card appears in the list |
| App restart | A new collection instance reads the same guest’s local data. Use the template ID to verify the name, subject, and message body | The same card appears in the list after the app restarts |

**Diamond dependency check.** Two dependency paths lead from `:feature:templates` to `:shared:templates`. The list receives a draft through `:feature:template-editor` and persists it through `:data:templates-local`. Both paths use the same `TemplateDraft` type, so the form and the stored record agree on the set of fields.

Changes to the dialog belong in the editor. Changes to the start destination belong in the app shell. If the storage format changes, check the storage adapter. If the signature of `createCollection` also changes, check its call site in `TemplatesEntry`. Whether the editor should keep the draft open after a failed save is a separate product decision. The successful save scenario leaves that behavior unspecified.
