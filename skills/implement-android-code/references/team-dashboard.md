# AI Office for the Product Owner

## How to open the dashboard

Identify the project root from the current workspace. Follow the [rules for storing the team chart locally](agent-team.md#save-the-team-chart-in-the-working-project). AI Office can display entries it recognizes in a legacy log without modifying the file. Confirm assignments with the relevant managers before marking them as active.

Run the commands below from the skill directory. Replace `PROJECT` with the path to the project root. For a standalone build, replace `python -B scripts/team_dashboard.py` with `./scripts/ai-office.exe` on Windows or `./scripts/ai-office` on macOS and Linux. To run from source, use Python 3.10 or later with the `sqlite3` module. If you run the commands from another directory, use the absolute path to the executable or script.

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

Keep **one** `team-dashboard` block in `.codex-agents/team.md`. Preserve the existing history and verification results. Update the JSON object whenever an assignment, task state, question, or dependency changes. Use the team’s regular status updates. You don’t need a separate agent to monitor progress.

```team-dashboard
{
  "project": "Podcasts",
  "tasks": [
    {
      "id": "CAT-12", "title": "Filter on app launch", "state": "ask",
      "stage": "Analysis", "next": "Document the acceptance criterion for app launch.",
      "history": [
        {"at": "2026-01-15T13:45:00Z", "state": "work", "text": "Reviewed the current catalog flows."},
        {"at": "2026-01-15T14:12:00Z", "state": "ask", "text": "Asked which filter to show when the app reopens."}
      ]
    },
    {
      "id": "QA-12", "title": "Verify the filter on app launch", "state": "block",
      "note": "QA needs to know which filter to expect when the app reopens."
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
    {"from": "CAT-12", "to": "QA-12", "type": "blocks", "reason": "QA can verify the filter once the team agrees on the launch behavior."}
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

- Give each task a unique `id`, a `title`, and a `state`. Valid states are `queue`, `work`, `ask`, `block`, and `done`. For `block`, explain the reason in `note`. For `ask`, include a question that references the task. Record the Jira workflow stage in `stage`. Append only observed transitions to `history`, in chronological order. Include a time zone in each timestamp. The last entry must match the current task state.
- Set `name`, `role`, and `task` for each agent. When several agents work on one task, describe each assignment in `activity` and set `path` to the agent’s actual path in the team hierarchy. Agents inherit the task state by default. If an agent can continue work independently, set that agent’s `state` explicitly.
- Record each [task link](jira-flow.md#task-links) once and specify its `reason`. For `blocks`, state what must happen to unblock the work. A link can block a single transition. Set the task’s overall state separately.
- Give each new question a unique `id`. Provide at least two `options` with distinct labels. Use the same input to illustrate the effect of each option. To attach a screenshot, save a PNG file of up to 5 MB in `.codex-agents/previews/` and add `"image": "first.png"` to the option. Use a new filename whenever you replace an image.

## How to praise an agent

When an agent reports a reusable approach they have verified, add it to that agent’s `agents[].example` at the next check-in. Include the task (`title`), what the agent did (`approach`), how to verify it and what to expect (`check`), and optionally a short code sample (`snippet`). Remove names, links, paths, secrets, and private code. Use `path` to distinguish agents with the same name on the same assignment. Preparing a draft does not require changing the task status, launching an agent, or waiting for a reply.

1. In “Team”, the user selects an agent and clicks “Praise”. If there is no draft, the user can fill in the fields or copy a prompt into the project chat. When you receive this prompt, verify the agent’s contribution and update that agent’s entry.
2. “Praise and save” adds the example to the user’s personal library at `~/.ai-office/examples.sqlite3`. All of the user’s projects on this computer share that library. [Searching before a similar task](examples.md#personal-examples) retrieves approved examples without retraining the model. The user can remove an example under “Team → My examples”.
3. “Prepare for PR” opens a separate copy. The user reviews it, downloads a `.patch` file, and attaches it to the copied prompt in the Modern Android Patterns repository chat. The patch adds an example file and a row to `references/examples.md`. The author’s name and private note stay in the library. Opening a PR is a separate action.

## How to process a reply

Before resuming a task that depends on a decision, read the latest replies to the project’s open questions.

```sh
python -B scripts/team_dashboard.py --project "PROJECT" --answers
```

Continue any work that is independent of the decision. To wait for a reply in the current session, replace `--answers` with `--wait 60 --after 3`. This command waits up to one minute for a reply with a revision greater than 3. Pass the last revision you processed to `--after`. Omit it on the first read. Both commands return a JSON array with the latest matching reply to each open question. An empty array means no reply met the filter. Keep the question open if you still need an answer.

AI Office stores only the reply history and the corresponding questions in `.codex-agents/team-answers.sqlite3`. Continue to maintain tasks, assignments, and dependencies in `team.md`.

The user can change a reply until the PO processes it. Check the latest revision, record the decision in the requirements, and [notify the affected PMs](agent-team.md#how-to-share-a-decision). Remove the resolved question from the JSON block and record the transition and the new task state. Before clearing a blocker, verify that its condition has been met. If the question or its options change, the previous reply no longer applies.
