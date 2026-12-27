# AI Office for the Product Owner

## How to open the dashboard

Locate the project root using the current workspace and follow the [rules for storing the team chart locally](agent-team.md#save-the-team-chart-in-the-working-project). AI Office can display entries it recognizes in older logs without rewriting them. Confirm with the relevant managers which assignments are still active before marking them as such.

In the standalone build, use `./scripts/ai-office.exe` on Windows or `./scripts/ai-office` on macOS and Linux. Replace `python -B scripts/team_dashboard.py` in the examples below with that path. To run from source, use Python 3.10+ with the `sqlite3` module. Replace `PROJECT` with the project path. If you are outside the skill directory, use the absolute path to the executable or script.

```sh
python -B scripts/team_dashboard.py --project "PROJECT" --check
python -B scripts/team_dashboard.py --project "PROJECT" --open
```

The first command checks the data and prints the mode and record counts. The second starts a server on `127.0.0.1` and opens a browser. To share a link in chat, omit `--open` and send the address the command prints. Reuse an existing server for the same project. In demo mode, replies stay in the browser tab.

## What to update in team.md

Keep **one** `team-dashboard` block in `.codex-agents/team.md`. Preserve earlier entries and verification records. Update the block whenever someone receives an assignment, a task changes status, a question comes up, or a dependency changes. Use the team’s regular progress reports. There is no need to run a separate monitoring agent.

```team-dashboard
{
  "project": "Notes",
  "tasks": [
    {
      "id": "NOTE-1", "title": "Decide how to order pinned notes", "state": "ask",
      "stage": "Requirements analysis", "next": "Document the rule for ordering pinned notes.",
      "history": [
        {"at": "2026-01-15T10:00:00+03:00", "state": "work", "text": "Collected examples of pinned lists."},
        {"at": "2026-01-15T10:12:00+03:00", "state": "ask", "text": "Asked where to insert a newly pinned note."}
      ]
    },
    {
      "id": "NOTE-2", "title": "Verify the order of pinned notes", "state": "block",
      "note": "QA needs the agreed sort order before it can check the list."
    }
  ],
  "agents": [
    {"name": "Analyst", "role": "Requirements", "path": "/root/analyst", "task": "NOTE-1"},
    {"name": "Tester", "role": "QA", "path": "/root/qa", "task": "NOTE-2"}
  ],
  "links": [
    {"from": "NOTE-1", "to": "NOTE-2", "type": "blocks", "reason": "QA can verify the list once the sort order is agreed."}
  ],
  "questions": [
    {
      "id": "pin-order-1", "task": "NOTE-1", "tab": "Order",
      "title": "Where should a newly pinned note go?",
      "context": "A and B are already pinned. The user pins C.",
      "advice": "Put C first so the user sees the result immediately.",
      "options": [
        {"label": "Pin to the top", "effect": "The list shows C, A, B."},
        {"label": "Pin to the bottom", "effect": "The list shows A, B, C."}
      ]
    }
  ]
}
```

- Give each task a unique `id`, a `title`, and a `state`. Valid states are `queue`, `work`, `ask`, `block`, and `done`. For `block`, give the reason in `note`. For `ask`, add a question. Record the Jira-flow stage in `stage`. For the timeline, add only known transitions to `history`, in chronological order. Include the time zone and end with the current state.
- Provide each agent’s `name`, `role`, and `task`. When multiple agents share a task, use `activity` to describe each assignment and `path` for the agent’s actual path in the reporting tree. Agents inherit the task status by default. Give an agent a separate `state` if they can keep working while the task is blocked.
- Record each [task link](jira-flow.md#task-links) once, with its rationale. For `blocks`, specify the condition for removing the link. A dependency can block a single workflow transition while other work continues. Set the overall task status separately.
- Give each new question a new ID. Offer at least two options and illustrate the consequences of each using the same example. If you have a screenshot, put it in `.codex-agents/previews/` and add `"image": "first.png"` to the option (PNG, up to 5 MB). Use a new filename when replacing an image.

## How to process a reply

Before resuming a task with an open question, read the current replies from the project.

```sh
python -B scripts/team_dashboard.py --project "PROJECT" --answers
```

Continue any independent work. If you need to wait for a decision in the current session, `--wait 60 --after 3` waits up to one minute for a reply with a revision greater than 3. Substitute the last revision you processed, or omit `--after` on the first read. The commands return JSON. An empty list means the decision is still pending.

The dashboard stores only the reply history and the text of the questions in `.codex-agents/team-answers.sqlite3`. Keep tasks, assignees, and links in `team.md`.

Users can revise their answers until the PO processes them. Check the latest revision, record the decision in the requirements, and [notify the affected PMs](agent-team.md#how-to-share-a-decision). Remove the resolved question from the block and record the transition and current task state. Clear only the blockers whose conditions you have verified. If the question or its options have changed, the old reply no longer applies.
