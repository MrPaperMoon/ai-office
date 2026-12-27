# AI Office for the Product Owner

## Open the dashboard

Identify the working project’s root directory from the current context. Follow the [rules for the local team chart](agent-team.md#save-the-team-chart-in-the-working-project). For older logs, you can view the entries the dashboard recognizes without modifying the file. Check assignments with the managers before showing them as active.

In the standalone build, use `./scripts/ai-office.exe` on Windows or `./scripts/ai-office` on macOS and Linux. Replace `python -B scripts/team_dashboard.py` in the examples below with that path. To run from source, use Python 3.10+ with the `sqlite3` module. Replace `PROJECT` with the project path. If you are outside the skill directory, use the absolute path to the executable or script.

```sh
python -B scripts/team_dashboard.py --project "PROJECT" --check
python -B scripts/team_dashboard.py --project "PROJECT" --open
```

The first command checks the data and prints the mode and record counts. The second starts a server on `127.0.0.1` and opens a browser. To share a link in chat, omit `--open` and send the address the command prints. Reuse an existing server for the same project. In demo mode, replies stay in the browser tab.

## What to update in team.md

Maintain **one** `team-dashboard` block in `.codex-agents/team.md`. Preserve earlier entries and verification details. Update the block when you assign work, a task changes stage, a question comes up, or a dependency changes. Use the team’s regular updates. There is no need for a separate observer.

```team-dashboard
{
  "project": "Notes",
  "tasks": [
    {
      "id": "NOTE-1", "title": "Pinned note order", "state": "ask",
      "stage": "Analysis", "next": "Record the sorting criterion.",
      "history": [
        {"at": "2026-01-15T10:00:00+03:00", "state": "work", "text": "Collected examples."},
        {"at": "2026-01-15T10:12:00+03:00", "state": "ask", "text": "The order needs a decision."}
      ]
    },
    {
      "id": "NOTE-2", "title": "Verify sorting", "state": "block",
      "note": "The list can be checked against the expected order once the sorting criterion is agreed."
    }
  ],
  "agents": [
    {"name": "Analyst", "role": "Requirements", "path": "/root/analyst", "task": "NOTE-1"},
    {"name": "Tester", "role": "QA", "path": "/root/qa", "task": "NOTE-2"}
  ],
  "links": [
    {"from": "NOTE-1", "to": "NOTE-2", "type": "blocks", "reason": "The sorting criterion is required."}
  ],
  "questions": [
    {
      "id": "pin-order-1", "task": "NOTE-1", "tab": "Order",
      "title": "Where should a newly pinned note go?",
      "context": "A and B are already pinned. The user pins C.",
      "advice": "Put C first so the user sees the result immediately.",
      "options": [
        {"label": "Add to the top", "effect": "The order becomes C, A, B."},
        {"label": "Add to the end", "effect": "The order becomes A, B, C."}
      ]
    }
  ]
}
```

- Give each task a unique `id`, a `title`, and a `state`. Valid states are `queue`, `work`, `ask`, `block`, and `done`. For `block`, give the reason in `note`. For `ask`, add a question. Record the Jira-flow stage in `stage`. For the timeline, add only known transitions to `history`, in chronological order. Include the time zone and end with the current state.
- Specify `name`, `role`, and `task` for each assignee. A task may have several assignees. Use `activity` to distinguish their assignments and `path` to record each agent’s actual path. The dashboard shows the task state by default. Give assignees their own `state` if they continue working independently.
- Record each [link](jira-flow.md#task-links) once and explain why it exists. For `blocks`, state what will remove the block. A link may block just one transition. Record the status of the task as a whole separately.
- Give each new question a new ID. Offer at least two options and illustrate the consequences of each using the same example. If you have a screenshot, put it in `.codex-agents/previews/` and add `"image": "first.png"` to the option (PNG, up to 5 MB). Use a new filename when replacing an image.

## Process a reply

Before resuming a task with an open question, read the current replies from the project.

```sh
python -B scripts/team_dashboard.py --project "PROJECT" --answers
```

Continue any independent work. If you need to wait for a decision in the current session, `--wait 60 --after 3` waits up to one minute for a reply with a revision greater than 3. Substitute the last revision you processed, or omit `--after` on the first read. The commands return JSON. An empty list means the decision is still pending.

The dashboard stores only the reply history and the text of the questions in `.codex-agents/team-answers.sqlite3`. Keep tasks, assignees, and links in `team.md`.

The user can change a reply until you process it. Check the latest revision, record the decision in the requirements, and [relay it to the affected PMs](agent-team.md#how-to-share-a-decision). Remove the question you processed from the block. Record the transition and the current task state. Remove a block only after verifying that its condition has been met. If the wording or options change, the previous reply no longer applies.
