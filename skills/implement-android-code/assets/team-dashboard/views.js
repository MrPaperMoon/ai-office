import { avatar, ico, icon, phone } from "./art.js";
import { types } from "./task-map.js";

export const pages = {
  answers: "Decisions", people: "Team", board: "Board", flow: "Dependencies", time: "Timeline",
};
const short = { ...pages, flow: "Links", time: "Time" };
const states = {
  ask: ["Needs input", "Awaiting your reply"], work: ["In progress", "In progress"],
  block: ["Blocked", "Blocked"], answered: ["Reply saved", "Awaiting PO"],
  queue: ["Queued", "Queued"], done: ["Done", "Done"], unknown: ["Log entry", "From the log"],
};
const escape = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const text = value => String(value ?? "").replace(/[&<>"']/g, ch => escape[ch]);
export const button = (action, id, label, cls, attrs = "") =>
  `<button type="button" class="${cls}" data-action="${action}" data-id="${text(id)}" ${attrs}>${label}</button>`;
const pressed = value => `aria-pressed="${value}"`;
const head = (title, extra = "") => `<div class="pane-head"><h3>${title}</h3>${extra}</div>`;
const panel = (body, cls) => `<section class="pane ${cls}">${body}</section>`;
const ref = task => `<span class="mono">${task.assignment ? "Assignment" : text(task.id)}</span>`;
const badge = n => `<span class="badge">${n}</span>`;
const phase = state => `<span class="phase ${state}">${icon(state)}${states[state][0]}</span>`;
const tip = (symbol, body) => `<div class="tip automatic">${ico(symbol)}<span>${body}</span></div>`;
const fact = (state, body) => `<div class="fact ${state}">${icon(state)}<span>${body}</span></div>`;
const empty = (symbol, title, copy, action = "") =>
  `<div class="empty">${icon(symbol)}<h2>${title}</h2><p class="body-copy">${copy}</p>${action}</div>`;

function plural(n, forms) {
  return `${n} ${forms[n === 1 ? 0 : 1]}`;
}

function clock(value, demo, date = false) {
  return new Date(value).toLocaleString("en-GB", {
    hour: "2-digit", minute: "2-digit", timeZone: demo ? "UTC" : undefined,
    ...(date ? { day: "numeric", month: "short" } : {}),
  });
}

function duration(ms) {
  const n = Math.floor(ms / 60000);
  if (n < 1) return "just now";
  if (n < 60) return n + " min";
  if (n < 1440) return Math.floor(n / 60) + " h " + (n % 60) + " min";
  return Math.floor(n / 1440) + " d";
}

export class Dashboard {
  constructor(data, view) {
    this.data = data;
    this.view = view;
    this.demo = data.mode === "demo";
    this.now = this.demo ? Date.parse("2026-01-15T14:30:00Z") : Date.now();
    this.tasks = new Map(data.tasks.map(t => [t.id, t]));
    this.agents = data.agents.map((a, index) => ({...a, index}));
    this.questions = data.questions;
    this.pending = this.questions.filter(q => !q.answer);
    this.selected = this.tasks.get(view.task) || data.tasks[0];
    this.question = this.questions.find(q => q.id === view.question) || this.pending[0] || this.questions[0];
  }

  status(task, agent) {
    const current = agent?.state || task.state;
    if (current !== "ask" || this.pending.some(q => q.task === task.id)) return current;
    // A reply is a recorded user decision. Only the PO can confirm the task has resumed.
    return this.demo ? "work" : "answered";
  }

  agentsFor(task) {
    return this.agents.filter(a => a.task === task.id);
  }

  owner(task, selected) {
    const a = selected || this.agentsFor(task)[0];
    const label = a ? text(a.name) : "Unassigned";
    const role = a ? text(a.role) : text(task.stage || "Task");
    return `<div class="agent-info">${a ? avatar(a.index) : ico("goal")}
      <div class="owner-meta"><b>${label}</b><span class="caption">${role}</span></div></div>`;
  }

  brand() {
    const project = text(this.data.project);
    return `<span class="brand-mark" aria-hidden="true">${[7,14,20,12,6].map(h =>
      `<i style="height:${h}px"></i>`).join("")}</span>
      <div class="wordmark"><b>AI Office</b><span class="truncate" title="${project}">${project}</span></div>`;
  }

  bar() {
    const updated = this.data.updated;
    const time = this.demo ? clock(this.now, true) : updated ? clock(updated, false, true) : "";
    const switcher = this.demo
      ? button("project", "", "Project", "sample-mark")
      : button("demo", "", "Demo", "sample-mark", 'aria-label="Open demo"');
    return `<h1>${pages[this.view.page]}</h1><div class="sample-line">
      ${this.demo ? '<span class="demo-label">Demo</span>' : ""}
      ${time ? `<span class="hour" title="Last updated">${ico("time")}${time}</span>` : ""}
      ${switcher}</div>`;
  }

  navigation() {
    const count = this.pending.length;
    const items = Object.entries(pages).map(([id, title]) => {
      const n = id === "answers" ? count : 0;
      const label = `${icon(id)}<span class="menu-text">${title}</span>
        <span class="mini-menu">${short[id]}</span>${n ? badge(n) : ""}`;
      return button("nav", id, label, "menu-item",
        `aria-label="${title}${n ? ", " + n + " awaiting a reply" : ""}" ${this.view.page === id ? 'aria-current="page"' : ""}`);
    }).join("");

    const amounts = Object.fromEntries(Object.keys(states).map(s => [s, 0]));
    for (const a of this.agents) amounts[this.status(this.tasks.get(a.task), a)]++;
    const active = Object.entries(amounts).filter(([,n]) => n);
    const segments = active.map(([s,n]) => `<i class="${s}" style="flex:${n}"></i>`).join("");
    const rows = active.map(([s,n]) => `<div class="line"><span>${states[s][1]}</span><b>${n}</b></div>`).join("");
    const caption = this.data.mode === "legacy" ? ["entry", "entries"] : ["agent", "agents"];
    const summary = this.agents.length ? `<div class="crew-summary">
      <h3>${plural(this.agents.length, caption)}</h3><div class="segments" aria-hidden="true">${segments}</div>${rows}</div>` : "";
    return `<nav aria-label="Sections">${items}</nav>${summary}`;
  }

  intro() {
    const recorded = this.data.mode === "legacy";
    const copy = recorded
      ? "This view shows entries from team.md. If an entry has no status, AI Office can’t tell whether the agent is running."
      : "Once the PO adds data to team.md, you’ll see who’s working on each task, what’s holding it up, and any open questions.";
    return panel(empty("team", text(this.data.project), copy,
      button("copy", "", "Copy prompt for Codex", "main-action")), "intro") +
      panel(empty("answers", "How it works", "Try making two decisions for a team of seven agents building a podcast app. Your choices stay in this tab.",
        button("demo", "", "Try the demo" + icon("next"), "soft-action")), "intro");
  }

  decisions() {
    const q = this.question;
    if (!q) {
      const records = this.data.mode === "legacy";
      return panel(empty("done", records ? "No questions in the team log" : "No decisions needed yet",
        records ? "To make decisions here, ask the PO to add questions to team.md."
          : "When the team needs a decision, you’ll see the options here and what each one would change.",
        records ? button("copy","","Copy prompt for Codex","main-action")
          : button("nav","people","View team" + icon("next"),"main-action")), "intro") +
        panel(head("Task status") + this.board(false), "summary-pane");
    }
    const task = this.tasks.get(q.task);
    const confirmed = q.answer && !this.view.editing;
    const j = this.view.choice ?? q.answer?.choice ?? 0;
    const next = this.pending.find(other => other !== q);
    const tabs = this.questions.map(row => button("question", row.id,
      icon(row.answer ? "done" : this.demo ? row.id : "ask") + text(row.tab || row.task),
      "switch-key", pressed(q.id === row.id))).join("");
    const choices = q.options.map((o, index) => button("pick", index,
      `<span class="radio"></span><span class="owner-meta"><b>${text(o.label)}</b>
       <span class="caption">${text(o.effect)}</span></span>`, "option", pressed(index === j))).join("");
    const advice = q.advice ? `<div class="tip">${ico("bulb")}<span><b>PO recommendation</b><br>${text(q.advice)}</span></div>` : "";
    const saved = this.demo ? "Demo choice saved in this tab." :
      "Your reply is saved. The PO will update the task after reviewing it.";
    const body = confirmed
      ? `<div class="answer-info"><span class="caption">Decision saved · ${clock(q.answer.at, this.demo)}</span>
        <b>${text(q.options[j].label)}</b></div>${tip("ok", saved)}`
      : `<div class="options" role="group" aria-label="Options">${choices}</div>${advice}`;
    const confirm = this.view.editing ? "Update choice" : "Confirm choice";
    const actions = confirmed
      ? (next ? button("question", next.id, "Next question" + icon("next"), "main-action") : "") +
        button("edit", q.id, "Change choice", "soft-action")
      : button("save", q.id, icon("accept") + confirm, "main-action", this.view.saving ? "disabled" : "") +
        (this.view.editing ? button("cancel", q.id, "Cancel", "soft-action") : "");
    const left = panel(`<div class="switch" role="group" aria-label="Questions">${tabs}</div>
      <div class="pane-inner"><div class="line">${this.owner(task)}${phase(this.status(task))}</div>
      <div><h2>${text(q.title)}</h2><p class="body-copy">${text(q.context)}</p></div>
      ${body}<div class="action-tail">${actions}</div></div>`, "ask-pane");
    return left + panel(head("Preview", ref(task)) + this.preview(q, j) +
      `<div class="action-tail mobile-actions">${actions}</div>`, "preview-pane");
  }

  preview(q, j) {
    const option = q.options[j];
    const footer = `<div class="device-state"><span class="row">${ico(this.demo && q.id === "sleep" ? "time" : "app")}
      ${text(option.effect)}</span></div>`;
    if (this.demo) return phone(q.id, j) + footer;
    if (option.image) {
      return `<div class="device-stage"><img class="preview" alt="${text(option.label)}"
        data-src="/api/preview/${q.version}/${j}"></div>${footer}`;
    }
    const next = this.tasks.get(q.task).next;
    return `<div class="device-stage"><div class="outcome">
      <span class="caption">Your choice</span><h2>${text(option.label)}</h2>
      <div class="fact done">${icon("done")}<span>${text(option.effect)}</span></div>
      ${next ? fact("open", text(next)) : ""}</div></div>
      <div class="device-state">${ref(this.tasks.get(q.task))}</div>`;
  }

  team() {
    const title = this.data.mode === "legacy" ? "Entries from team.md" : "Agents";
    const rows = this.agents.map(a => {
      const t = this.tasks.get(a.task);
      const state = this.status(t, a);
      const event = t.history?.findLast?.(e => e.state !== t.state);
      const since = t.history?.[event ? t.history.indexOf(event) + 1 : 0]?.at;
      let age = since && !a.state ? duration(this.now - Date.parse(since)) : "";
      if (state === "done" && since) age = clock(since, this.demo);
      if (t.state === "ask" && state !== "ask") age = "";
      const active = this.selected?.id === a.task && this.selectedAgent()?.index === a.index;
      return button("agent", a.index, `${avatar(a.index)}<span class="owner-meta">
        <span class="name"><b>${text(a.name)}</b><span class="caption">${text(a.role)}</span></span>
        <span class="caption truncate">${text(a.activity || t.title)}</span></span>
        <span class="status-stack">${phase(state)}<span class="caption">${age}</span></span>`,
        "who", pressed(active));
    }).join("");
    return head(title, badge(this.agents.length)) + (rows ? `<div class="roster">${rows}</div>`
      : empty("team", "No assignments", "No one has been assigned to a task in this project yet."));
  }

  board(withHeading = true) {
    const lanes = Object.keys(states).map(s => {
      const tasks = this.data.tasks.filter(t => this.status(t) === s);
      if (!tasks.length) return "";
      const cards = tasks.map(t => {
        const owners = this.agentsFor(t).map(a => a.name).join(", ");
        return button("task", t.id, `<span class="line">${ref(t)}<span class="caption truncate">${text(owners)}</span></span>
          <span class="clamp">${text(t.title)}</span>`, "tile selectable " + s, pressed(t === this.selected && withHeading));
      }).join("");
      return `<div class="lane ${s}"><div class="line"><span class="row">${icon(s)}${states[s][1]}</span>
        ${badge(tasks.length)}</div>${cards}</div>`;
    }).join("");
    return (withHeading ? head("Tasks", badge(this.tasks.size)) : "") + `<div class="matrix">${lanes}</div>`;
  }

  flow() {
    const links = this.data.links;
    if (!links.length) {
      return head("Task links") + empty("flow", "No links recorded",
        "Dependencies and the reasons tasks are blocked will appear here.",
        button("nav", "board", "View board" + icon("next"), "soft-action"));
    }
    const ids = new Set(links.flatMap(link => [link.from, link.to]));
    const cards = [...ids].map(id => {
      const task = this.tasks.get(id);
      const owners = this.agentsFor(task);
      const names = owners.map(a => a.name).join(", ");
      return button("task", id, `<span class="line">${ref(task)}
        ${owners.length ? `<span class="map-owner" title="${text(names)}">${avatar(owners[0].index)}<span class="truncate">${text(names)}</span></span>` : ""}
        </span><b>${text(task.title)}</b>${phase(this.status(task))}`,
        "unit", pressed(this.selected === task) + ` title="${text(task.title)}"`);
    }).join("");
    const tool = (action, name, title) =>
      `<button type="button" data-map="${action}" title="${title}" aria-label="${title}">${ico(name)}</button>`;
    const legend = [...new Set(links.map(l => l.type))].map(kind =>
      `<span><i class="${types[kind]}"></i>${kind === "relates to" ? "Related" : text(kind[0].toUpperCase()+kind.slice(1))}</span>`).join("");
    const count = plural(ids.size, ["task", "tasks"]) + " · " +
      plural(links.length, ["link", "links"]);
    return `<div class="pane-head map-header">
        <h3>Task links</h3><span class="caption">${count}</span>
        ${tool("arrange", "arrange", "Restore automatic layout")}
        ${tool("expand", "expand", "Expand or collapse the map")}
      </div>
      <div class="map-shell">
        <div class="map-viewport" tabindex="0" role="region" aria-label="Task dependency map. Press plus or minus to zoom and zero to fit the entire map.">
          <div class="map-world"><svg aria-hidden="true" class="edges"></svg>${cards}</div>
        </div>
        <div class="map-legend">${legend}</div>
        <div class="map-tools" role="group" aria-label="Zoom">
          ${tool("minus","minus","Zoom out")}
          <button type="button" data-map="actual" aria-label="Reset zoom" title="Reset zoom">100%</button>
          ${tool("plus","plus","Zoom in")}
          ${tool("fit","fit","Fit entire map")}
        </div>
      </div>`;
  }

  events(task) {
    const events = [...(task.history || [])];
    for (const q of this.questions.filter(q => q.task === task.id && q.answer)) {
      events.push({ state: this.status(task), at: q.answer.at, text: "Reply · " + q.options[q.answer.choice].label });
    }
    return events.sort((a,b) => Date.parse(a.at) - Date.parse(b.at));
  }

  timeline() {
    const dated = this.data.tasks.filter(t => this.events(t).length);
    if (!dated.length) {
      return head("Timeline") + empty("time", "No timestamps",
        "Add transition times to team.md to see how long tasks spent in progress or on hold.",
        button("copy", "", "Copy prompt for Codex", "soft-action"));
    }
    const first = Math.min(...dated.map(t => Date.parse(this.events(t)[0].at)));
    const last = Math.max(...dated.map(t => Date.parse(this.events(t).at(-1).at)));
    const end = Math.max(last, dated.every(t => t.state === "done") ? last + 60000 : this.now);
    const start = this.demo ? end - 3600000 : Math.min(first, end - 60000);
    const long = end - start >= 86400000;
    const marks = [start, (start + end)/2, end].map(d => `<span>${clock(d, this.demo, long)}</span>`).join("");
    const used = new Set();
    const rows = dated.map(task => {
      const who = this.agentsFor(task)[0]?.name || task.stage || task.title;
      const events = this.events(task);
      const segments = events.map((e, i) => {
        const from = Date.parse(e.at);
        const to = events[i+1] ? Date.parse(events[i+1].at) : end;
        const x = 100 * (from - start) / (end - start);
        const width = 100 * (to - from) / (end - start);
        const label = clock(from, this.demo, long) + " · " + states[e.state][0];
        used.add(e.state);
        return `<span class="interval ${e.state}" title="${label}" style="left:${x}%;width:${width}%">
          ${width > 12 && e.state !== "work" ? icon(e.state) : ""}</span>`;
      }).join("");
      return button("task", task.id, `<span class="owner-meta"><b class="truncate">${text(who)}</b>${ref(task)}</span>
        <span class="track">${segments}</span>`, "clockrow selectable", pressed(this.selected === task) +
        ` aria-label="${text(who)} · ${text(task.id)} · ${states[this.status(task)][0]}"`);
    }).join("");
    const legend = [...used].map(s => `<span class="keypair"><i class="interval ${s}"></i>${states[s][0]}</span>`).join("");
    return head(this.demo ? "Last hour" : "Task transitions", badge(dated.length)) +
      `<div class="scale">${marks}</div><div class="times">${rows}</div><div class="keyline">${legend}</div>`;
  }

  selectedAgent() {
    return this.agentsFor(this.selected).find(a => a.index === this.view.agent) || this.agentsFor(this.selected)[0];
  }

  detail() {
    const task = this.selected;
    const {page} = this.view;
    const back = button("back", "", icon("back") + pages[page], "back-mobile");
    const a = this.selectedAgent();
    const question = this.questions.find(q => q.task === task.id && !q.answer) ||
      this.questions.find(q => q.task === task.id);
    const status = this.status(task, page === "people" ? a : null);
    const note = task.note && task.note !== task.title ? `<p class="body-copy">${text(task.note)}</p>` : "";
    const assignments = this.agentsFor(task).map(person => {
      if (!person.activity && !person.path && this.agentsFor(task).length === 1) return "";
      const label = person === a ? person.path : person.name + " · " + person.role;
      return fact(this.status(task, person), [label, person.activity].filter(Boolean).map(text).join(" · "));
    }).join("");
    const events = this.events(task).map(e => fact(e.state,
      `<span class="mono">${clock(e.at, this.demo, !this.demo)}</span> ${text(e.text || states[e.state][0])}`)).join("");
    const related = this.data.links.filter(l => l.from === task.id || l.to === task.id);
    const routes = related.map(l => {
      const before = l.to === task.id;
      const target = before ? l.from : l.to;
      const description = `${text(l.from)} ${text(l.type)} ${text(l.to)}`;
      return button("related", target,
        `<span class="owner-meta"><b>${description}</b><span class="caption">${text(l.reason)}</span></span>${ico("right")}`,
        "relation " + (l.type === "blocks" && before ? "block" : ""));
    }).join("");
    const actions = question ? button("question", question.id,
      (question.answer ? "View decision" : "Reply") + icon("next"), "main-action") : "";
    const notice = this.data.mode === "legacy"
      ? tip("time", "This is a team.md entry. The agent’s current status is unknown.")
      : status === "answered" ? tip("ok", "Reply saved. Waiting for the PO to update the task.") : "";
    const stage = task.stage ? `<div class="caption">${text(task.stage)}</div>` : "";
    const facts = assignments + events + (task.next && task.state !== "done" ? fact("open", text(task.next)) : "");
    return panel(`<div class="pane-head">${back}<h3 class="desktop-title">Task</h3>${ref(task)}</div>
      <div class="pane-inner">
        <div class="line">${this.owner(task, a)}${phase(status)}</div>
        <div>${stage}<h2>${text(task.title)}</h2>${note}</div>
        ${question && !question.answer ? tip("answer", text(question.title)) : ""}${notice}
        ${facts ? `<div class="facts">${facts}</div>` : ""}
        ${routes ? `<div class="relations">${routes}</div>` : ""}
        <div class="action-tail">${actions}</div>
      </div>`, "detail-pane");
  }

  body() {
    if (!this.tasks.size) return this.intro();
    const page = this.view.page;
    if (page === "answers") return this.decisions();
    const list = {people: this.team, board: this.board, flow: this.flow, time: this.timeline}[page];
    const pane = page === "flow" && this.data.links.length ? "list-pane map-pane" : "list-pane";
    return panel(list.call(this), pane) + this.detail();
  }
}
