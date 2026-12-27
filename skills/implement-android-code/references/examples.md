# Implementation examples

Use these examples to understand the design decision and how to test it. Choose names, APIs, and constraints that fit the app’s code and requirements.

| Task | What to look for |
|---|---|
| [Recognize MVVM and MVI in code](presentation.md#find-the-code-that-changes-state) | Which component chooses the next state when the user taps Save and when the server responds? |
| [Extract a shared reducer in KMP](kmp-presentation.md) | How can native ViewModels own screen state while sharing input validation, the decision to start work, and the handling of results? |
| [Add a row to a RecyclerView](recycler-view.md) | How does the adapter select a delegate for a position, rebind a recycled row, and handle a static divider? |
| [Bind color swatches in a palette](palette-rows.md) | How do you clear the old selection when a row is reused? |
| [Apply SDP and retry an offer](webrtc.md) | Who owns the PeerConnection, and which answer stops retries? |
| [Use Nearby with unidirectional data flow](mesh-connections.md) | Where does an SDK callback become an app event? Who handles each peer’s messages, and when is the service ready? |
| [Publish a document](repository.md) | Where do you verify authorship and persist an idempotency key so a retry uses the same key? |
| [Retry thumbnail generation](preview-client.md) | Who decides whether to retry, and how does coroutine cancellation reach the SDK? |
| [Display export progress](export-events.md) | How do two screens show the same progress when events from the previous attempt arrive late? |
| [Change how a Compose screen behaves](presentation.md#independent-subscriptions-in-compose) | Where does the UI read each value? Which fields can change independently and which must update together? |
| [Choose and position a UI component](design-components.md) | Does the theme or the call site set the button color? How should a form show an error? Where should the preview go as the window width changes? |
| [Submit a score](score-retry.md) | How do you retry after losing the response and verify the outcome with a new repository instance? |
