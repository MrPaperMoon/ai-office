# The Grill Me interview with the Product Owner

In Codex, the PO [opens AI Office](team-dashboard.md#how-to-open-the-dashboard) automatically when starting or resuming project work, including direct requests to a single skill. Only the PO handles the dashboard.

Start each new task with an interview, even when the user invokes a single skill directly. Run it once, before starting the Jira workflow, assigning work, writing requirements, or implementing the change. When resuming a task, retrieve the interview record and revisit only questions that are still open or have changed. Assignees use the results from the PO without repeating the interview.

## How to conduct the interview

1. **The PO runs Grill Me.** Ask a separate subagent with a clean context to invoke `$engineering-suite-grill-me:entry-grill-me`. Give it the original request, constraints, previous decisions, and project path. If delegation is unavailable, invoke the skill yourself and keep the interviewer and PO roles separate. If the Grill Me plugin is unavailable, use the [bundled interview procedure](grill-me/grilling.md).
2. **Grill Me interviews the PO.** Tell the interviewer, “Direct your questions to me, the PO. Number each question, include your recommended answer, and wait for my replies. Limit your work to the interview and fact-checking. Do not contact the user, edit the project, or start development.” Check the terminology and actual scenarios in the project. Do not create a glossary or an architecture decision record (ADR) during the interview.
3. **The PO answers first.** For each question, look for an answer in the request, earlier decisions, requirements, or verifiable project facts. Record the basis for the answer. Use the code to establish current behavior and agreed rules to determine expected behavior. Make decisions yourself within the scope of [explicitly delegated authority](agent-team.md#decision-boundaries).
4. **Only the PO asks the user.** Ask the user only when the answer is missing, sources conflict, or a new decision falls outside your authority. Use the same example to show how the options differ and recommend one. Keep the question open until the user answers. A recommendation, silence, or a request to “continue” does not settle it.
5. **Send the answers back to Grill Me.** Give the same interviewer the PO’s and the user’s answers. In the next round, address questions you can now ask without making assumptions. When no questions remain, the PO checks the summary against the interview record and confirms it with the interviewer. The user does not need to reconfirm settled decisions.

## What to hand off for the requirements specification

In each round, the PO records every question immediately, including those the PO answered personally. Record unresolved questions before asking the user. When an answer arrives, update the same row. Keep the question number when resuming the interview.

| No. | Grill Me question | Answer or “Open” | Who answered and on what basis | Affected scenario |
|---|---|---|---|---|
| Q1 | What happens when the user taps “+” a second time? | The quantity increases by one again | The PO, based on the explicit requirement for two taps | Changing the quantity before the server responds |

Keep the record with the task in the [PO’s local team chart](agent-team.md#save-the-team-chart-in-the-working-project). For discussion or when you cannot write files, keep it in the conversation. Pass the record to the analyst through the PM. If you are working alone, use it yourself. Include agreed rules and open questions with their consequences in the specification. Keep the interview history in the working record.

Defer the scenario that depends on the answer until you receive it. If the user requested only the interview, show them the record and questions, then stop before drafting the requirements.
