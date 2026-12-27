# Implementation examples

Use each example to understand the principle and how to verify it. Choose names, APIs, and constraints based on the app’s code and requirements.

| Task | What to trace |
|---|---|
| [Identify MVVM and MVI in code](presentation.md#where-state-changes) | Who chooses the next state after a tap and after a server response. |
| [Extract a Reducer in KMP](kmp-presentation.md) | How the native ViewModel retains state while both platforms share the logic for validating input, starting work, and processing the result stream. |
| [Add a RecyclerView row](recycler-view.md) | How to select a delegate by position, rebind a row, and handle a static divider. |
| [Palette rows](palette-rows.md) | How to reset selection when reusing a row. |
| [Apply SDP and resend an offer](webrtc.md) | Who owns the PeerConnection and which response ends the wait. |
| [Connect Nearby to UDF](mesh-connections.md) | Where the SDK callback ends, who manages peer communication, and when the service becomes ready. |
| [Publish a document](repository.md) | How to verify authorship and keep the same key when resubmitting after a failure. |
| [Retry thumbnail generation](preview-client.md) | How to cancel an SDK call and who decides whether to retry the request. |
| [Show export progress](export-events.md) | How to handle events from two attempts and show the shared result on two screens. |
| [Change Compose screen behavior](presentation.md#independent-subscriptions-in-compose) | Where the UI reads data, how to keep states independent, and how to check that changes are consistent. |
| [Choose a component and position it on screen](design-components.md) | How to find a button color in the theme or at the call site, display a form error, and position a preview as the window width changes. |
| [Submit an exercise result](score-retry.md) | How to retry a write when the response is lost and check it after recreating the repository. |
