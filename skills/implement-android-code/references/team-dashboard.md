# AI Office for the Product Owner

## How to open the dashboard

Identify the project root from the current context. Follow the [rules for storing the team chart locally](agent-team.md#save-the-team-chart-in-the-working-project). AI Office can display entries it recognizes in a legacy log without modifying the file. Confirm assignments with the relevant managers before marking them as active.

For the standalone build, run `./scripts/ai-office.exe` on Windows or `./scripts/ai-office` on macOS and Linux. In the examples below, replace `python -B scripts/team_dashboard.py` with that path. To run from source, use Python 3.10 or later with the `sqlite3` module. Replace `PROJECT` with the project path. Outside the skill directory, use the absolute path to the executable or script.

```sh
python -B scripts/team_dashboard.py --project "PROJECT" --check
python -B scripts/team_dashboard.py --project "PROJECT"
```

The first command validates the data and prints the mode and record counts. If an AI Office server is already running for this project root, reuse its URL. Otherwise, run the second command in the background and use the URL and port it prints. Verify that the dashboard responds on `127.0.0.1`.

- By default, open AI Office in the right pane of the current chat. Call `open_in_codex` with `placement: "right"` and `target: {type: "browser", url: address}`. A `queued` response means the pane will open when the user returns to the chat.
- If the user asks only for a link or the built-in pane is unavailable, share the verified URL in chat.
- Open an external browser only if the user explicitly requests it. For a running server, open its URL. For a new server, you can add `--open`. On Windows, `team-dashboard.cmd` also opens an external browser.

Once the user confirms a choice, [read the reply](#how-to-process-a-reply) from the same project. If the dashboard is empty, populate `team.md` with the team’s actual assignments.

## What to update in team.md

Keep **one** `team-dashboard` block in `.codex-agents/team.md`. Preserve the existing history and verification results. Update the block when you assign work, a task changes status, a question arises, or a dependency changes. Use the team’s regular status updates. You don’t need a separate agent to monitor progress.

```team-dashboard
{
  "project": "Podcasts",
  "tasks": [
    {
      "id": "CAT-12", "title": "Filter on app launch", "state": "ask",
      "stage": "Analysis", "next": "Document the acceptance criterion for app launch.",
      "history": [
        {"at": "2026-01-15T13:45:00Z", "state": "work", "text": "Reviewed the current catalog flows."},
        {"at": "2026-01-15T14:12:00Z", "state": "ask", "text": "Raised the question of what to show on relaunch."}
      ]
    },
    {
      "id": "QA-12", "title": "Verify the filter on app launch", "state": "block",
      "note": "First, we need to agree on which filter to show at launch."
    }
  ],
  "agents": [
    {"name": "Analyst", "role": "Requirements", "path": "/root/analyst", "task": "CAT-12"},
    {
      "name": "Tester", "role": "QA", "path": "/root/qa", "task": "QA-12",
      "example": {
        "title": "Detect unintended changes in list order",
        "approach": "Choose two items with the same timestamp and different IDs. Compare their order before and after a refresh.",
        "check": "Reload the same data in reverse order. A deterministic sort should preserve the order on screen."
      }
    }
  ],
  "links": [
    {"from": "CAT-12", "to": "QA-12", "type": "blocks", "reason": "Verification requires an acceptance criterion for app launch."}
  ],
  "questions": [
    {
      "id": "cat", "task": "CAT-12", "tab": "Filter",
      "title": "Which filter should the app show when it reopens?",
      "context": "The listener selects Favorites, closes the app, and opens it again.",
      "advice": "Keep the filter so the listener returns to the same list.",
      "options": [
        {"label": "Restore the last filter", "effect": "The app opens Favorites."},
        {"label": "Always show “All”", "effect": "The app opens the full catalog."}
      ]
    }
  ]
}
```

- Give each task a unique `id`, a `title`, and a `state`. Valid states are `queue`, `work`, `ask`, `block`, and `done`. For `block`, explain the reason in `note`. For `ask`, include a question that references the task. Record the Jira workflow stage in `stage`. Append only known transitions to `history`, in chronological order. Include a time zone in each timestamp. The last entry must match the current task state.
- Set `name`, `role`, and `task` for each agent. Several agents can work on one task. Describe each assignment in `activity` and set `path` to the agent’s actual path in the team hierarchy. Agents inherit the task state by default. If an agent continues working independently, set that agent’s `state` explicitly.
- Record each [task link](jira-flow.md#task-links) once and specify its `reason`. For `blocks`, state what must happen to unblock the work. A link can block just one transition. Set the task’s overall state separately.
- Give each new question a unique `id`. Provide at least two options and show their consequences using the same example. If a screenshot is available, save it as a PNG file of up to 5 MB in `.codex-agents/previews/` and add `"image": "first.png"` to the option. Use a new filename whenever you replace an image.

## How to praise an agent

When an agent shares a verified approach, record it at the next check-in. Set `agents[].example` only for the agent who did the work. Include the task (`title`), what the agent did (`approach`), how to verify it and what to expect (`check`), and optionally a short code sample (`snippet`). Remove names, links, paths, secrets, and private code. Use `path` to distinguish agents with the same name on the same assignment. Preparing a draft does not require changing the task status, launching an agent, or waiting for a reply.

1. In “Team”, the user selects an agent and clicks “Praise”. If there is no draft, the user can fill in the fields or copy a prompt into the project chat. When you receive this prompt, verify the agent’s contribution and update that agent’s entry.
2. “Praise and save” adds the example to the user’s personal library at `~/.ai-office/examples.sqlite3`. All of the user’s projects on this computer share that library. [Searching before a similar task](examples.md#personal-examples) retrieves approved examples without retraining the model. The user can remove an example under “Team → My examples”.
3. “Prepare for PR” opens a separate copy. The user reviews it, downloads a `.patch` file, and attaches it to the copied prompt in the Modern Android Patterns repository chat. The patch adds an example file and a row to `references/examples.md`. The author’s name and private note stay in the library. Opening a PR is a separate action.

## How to process a reply

Before resuming a task with an open question, read the current replies from that project.

```sh
python -B scripts/team_dashboard.py --project "PROJECT" --answers
```

Continue any independent work. If you need to wait for a decision in the current session, `--wait 60 --after 3` waits up to one minute for a reply with a revision number greater than 3. Substitute the last revision number you processed, or omit `--after` on the first read. The commands return JSON. An empty list means the decision is still pending.

AI Office stores only the reply history and the corresponding questions in `.codex-agents/team-answers.sqlite3`. Continue to maintain tasks, assignees, and links in `team.md`.

The user can change a reply until the PO processes it. Check the latest revision, record the decision in the requirements, and [notify the affected PMs](agent-team.md#how-to-share-a-decision). Remove the resolved question from the JSON block and record the transition and the new task state. Before clearing a blocker, verify that its condition has been met. If the question or its options change, the previous reply no longer applies.
