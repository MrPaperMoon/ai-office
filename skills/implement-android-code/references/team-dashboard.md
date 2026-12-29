# AI Office for the Product Owner

## How to open the dashboard

When starting or resuming project work in Codex, the PO opens AI Office automatically unless the user opts out. Identify the project root from the current context. An existing `team-dashboard` block is optional. Follow the [rules for storing the team chart locally](agent-team.md#save-the-team-chart-in-the-working-project). AI Office can display entries it recognizes in a legacy log without modifying the file. Confirm assignments with the relevant managers before marking them as active.

In a legacy log, use `Feature`, `Bug fix`, or `Research` as the task type and `Path and ID` as the first column heading for assignments. The parser also recognizes `Bugfix`, `Фича`, `Багфикс`, `Исследование`, and `Путь и ID`. Capitalization does not matter. Put each [task link](jira-flow.md#task-links) on its own line.

For the standalone build, run `./scripts/ai-office.exe` on Windows or `./scripts/ai-office` on macOS and Linux. In the examples below, replace `python -B scripts/team_dashboard.py` with that path. To run from source, use Python 3.10 or later with the `sqlite3` module. Replace `PROJECT` with the project path. Outside the skill directory, use the absolute path to the executable or script.

```sh
python -B scripts/team_dashboard.py --project "PROJECT" --check
python -B scripts/team_dashboard.py --project "PROJECT"
```

1. Run the first command to validate the snapshot and any attached PNG previews. Continue if the mode is `empty`, which is normal for a new project. If validation fails, report the error and preserve the existing log.
2. Reuse a responding AI Office server for this exact project root. Otherwise, run the second command in the background without `--open`. Use the URL it prints and verify that the dashboard responds on `127.0.0.1`.
3. Check the pane separately, even when reusing a server. If this project’s dashboard is already open in the current chat, keep its tab and selected view.

   - If the tab is missing, call `open_in_codex` with `placement: "right"` and `target: {type: "browser", url: address}`. A `queued` response means the pane will open when the user returns to the chat.
   - If the user asks only for a link or the built-in pane is unavailable, share the verified URL in chat instead.
   - Open an external browser only if the user explicitly requests it. For a running server, open its URL. For a new server, you can add `--open`. On Windows, `team-dashboard.cmd` also opens an external browser.

Once the user confirms a choice, [read the reply](#how-to-process-a-reply) from the same project. For a new chart, add one `team-dashboard` block with the actual assignments when project writes are allowed. For discussion or read-only work, keep the chart in chat.

## What to update in team.md

Keep **one** `team-dashboard` block in `.codex-agents/team.md`. Preserve the existing history and verification results. Update the block when you assign work, a task changes status, a question arises, or a dependency changes. Use the team’s regular status updates. You don’t need a separate agent to monitor progress.

When switching to the English dashboard, leave the existing log in its original language. Keep `project` and the entire object for each open question unchanged so saved replies still match. If the question itself changes, ask for a new answer. To preserve medals, keep the same project folder and the original assignment fields (`task`, `id`, `path`, `name`, and `role`).

To specify the language of the log for screen readers, set `"lang": "ru"` alongside `project` for Russian, or use the appropriate language tag for your project. This setting leaves the English controls, reply history, and medals unchanged. Without it, AI Office treats text containing Russian letters as Russian and otherwise uses the page language.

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
    {"name": "Tester", "role": "QA", "path": "/root/qa", "task": "QA-12"}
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
  AI Office builds from [`bec29d9`](https://github.com/MrPaperMoon/modern-android-patterns/commit/bec29d90b34a8b9ccab66680bfdfe38150a43359) onward accept both English and Russian link types. If an older dashboard also reads the log, keep the original Russian values (`блокирует`, `исправляет`, `исследует`, `связана с`). Older builds reject a snapshot containing English link types.
- Give each new question a unique `id`. Provide at least two options and show their consequences using the same example. If a screenshot is available, save it as a PNG file of up to 5 MB in `.codex-agents/previews/` and add `"image": "first.png"` to the option. Use a new filename whenever you replace an image.

<a name="как-похвалить-агента"></a>

## How to praise an agent

When an agent shares a verified approach, record it at the next check-in. Set `agents[].example` only for the agent who did the work. Include the task (`title`), what the agent did (`approach`), how to verify it and what to expect (`check`), and optionally a short code sample (`snippet`). Remove names, links, paths, secrets, and private code. Use `path` to distinguish agents with the same name on the same assignment. Preparing a draft does not require changing the task status, launching an agent, or waiting for a reply.

1. In “Team”, the user selects an agent and clicks “Praise”. If there is no draft, the user can fill in the fields or copy a prompt into the project chat. When you receive this prompt, verify the agent’s contribution and update that agent’s entry.
2. “Praise and save” adds the example to the user’s personal library at `~/.ai-office/examples.sqlite3`. All of the user’s projects on this computer share that library. [Searching before a similar task](examples.md#personal-examples) retrieves approved examples without retraining the model. The user can remove an example under “Team → My examples”.
3. “Prepare for PR” opens a separate copy. Translate that copy into English for the shared catalog and remove private project details. The original, the agent’s name, and your private note stay in the local library. Download the `.patch` file and attach it to the copied prompt in the Modern Android Patterns repository chat. Before applying it, review the new example and the row it adds to `references/examples.md`. Run `git apply --check example.patch` on the target branch using the downloaded filename. If the table has changed, export the example again from a build that matches the target revision. Opening a PR is a separate action.

<a name="как-принять-ответ"></a>

## How to process a reply

Before resuming a task with an open question, read the current replies from that project.

```sh
python -B scripts/team_dashboard.py --project "PROJECT" --answers
```

Continue any independent work. To wait for a new reply in this session, replace `--answers` with `--wait 60 --after 3`. This waits up to one minute for a revision greater than 3. Use the last revision you processed, or omit `--after` on the first read. Both commands return a JSON array with the latest matching reply to each current question. An empty array means no reply met the filter. Check the open questions against `--answers` without `--after` before waiting again. Keep a question open if you still need an answer.

AI Office stores only the reply history and the corresponding questions in `.codex-agents/team-answers.sqlite3`. Continue to maintain tasks, assignees, and links in `team.md`.

The user can change a reply until the PO processes it. Check the latest revision, record the decision in the requirements, and [notify the affected PMs](agent-team.md#how-to-share-a-decision). Remove the resolved question from the JSON block and record the transition and the new task state. Before clearing a blocker, verify that its condition has been met. If the question or its options change, the previous reply no longer applies.
