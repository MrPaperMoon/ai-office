import { avatar, ico, icon } from "./art.js";
import { types } from "./task-map.js";

export const pages = {
  answers: "Решения", people: "Команда", board: "Доска", flow: "Зависимости", time: "Хронология", artifacts: "Артефакты",
};
const short = { ...pages, flow: "Связи", time: "Время", artifacts: "Файлы" };
const states = {
  ask: ["Ждёт вас", "Ждут вас"], work: ["В работе", "В работе"],
  block: ["Заблокировано", "Заблокированы"], answered: ["Ответ записан", "Ждут PO"],
  queue: ["В очереди", "В очереди"], done: ["Готово", "Готово"], unknown: ["Запись", "Из журнала"],
};
const escape = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const text = value => String(value ?? "").replace(/[&<>"']/g, ch => escape[ch]);
export const button = (action, id, label, cls, attrs = "") =>
  `<button type="button" class="${cls}" data-action="${action}" data-id="${text(id)}" ${attrs}>${label}</button>`;
const pressed = value => `aria-pressed="${value}"`;
const head = (title, extra = "") => `<div class="pane-head"><h3>${title}</h3>${extra}</div>`;
const panel = (body, cls) => `<section class="pane ${cls}">${body}</section>`;
const ref = task => `<span class="mono">${task.assignment ? "Поручение" : text(task.id)}</span>`;
const badge = n => `<span class="badge">${n}</span>`;
const phase = state => `<span class="phase ${state}">${icon(state)}${states[state][0]}</span>`;
const tip = (symbol, body) => `<div class="tip automatic">${ico(symbol)}<span>${body}</span></div>`;
const fact = (state, body) => `<div class="fact ${state}">${icon(state)}<span>${body}</span></div>`;
const empty = (symbol, title, copy, action = "") =>
  `<div class="empty">${icon(symbol)}<h2>${title}</h2><p class="body-copy">${copy}</p>${action}</div>`;

function plural(n, forms) {
  const index = new Intl.PluralRules("ru").select(n);
  return `${n} ${forms[index === "one" ? 0 : index === "few" ? 1 : 2]}`;
}

function clock(value, date = false) {
  return new Date(value).toLocaleString("ru-RU", {
    hour: "2-digit", minute: "2-digit",
    ...(date ? { day: "numeric", month: "short" } : {}),
  });
}

function duration(ms) {
  const n = Math.floor(ms / 60000);
  if (n < 1) return "только что";
  if (n < 60) return n + " мин";
  if (n < 1440) return Math.floor(n / 60) + " ч " + (n % 60) + " мин";
  return Math.floor(n / 1440) + " дн.";
}

export class Dashboard {
  constructor(data, view) {
    this.data = data;
    this.view = view;
    this.now = Date.now();
    this.tasks = new Map(data.tasks.map(t => [t.id, t]));
    this.agents = data.agents.map((a, index) => ({...a, index}));
    this.documents = new Map((data.artifacts || []).map(doc => [doc.id, doc]));
    this.questions = data.questions;
    this.pending = this.questions.filter(q => !q.answer);
    this.selected = this.tasks.get(view.task) || data.tasks[0];
    this.question = this.questions.find(q => q.id === view.question) || this.pending[0] || this.questions[0];
  }

  status(task, agent) {
    const current = agent?.state || task.state;
    if (current !== "ask" || this.pending.some(q => q.task === task.id)) return current;
    // A reply is a recorded user decision. Only the PO can confirm the task has resumed.
    return "answered";
  }

  agentsFor(task) {
    return this.agents.filter(a => a.task === task.id);
  }

  owner(task, selected) {
    const a = selected || this.agentsFor(task)[0];
    const label = a ? text(a.name) : "Без исполнителя";
    const role = a ? text(a.role) : text(task.stage || "Задача");
    return `<div class="agent-info">${a ? avatar(a.index) : ico("goal")}
      <div class="owner-meta"><b>${label}</b><span class="caption">${role}</span></div></div>`;
  }

  brand() {
    const { project, chatId } = this.data;
    const title = chatId ? `${project} · Чат ${chatId}` : `${project} · Архив проекта, только чтение`;
    return `<span class="brand-mark" aria-hidden="true">${[7,14,20,12,6].map(h =>
      `<i style="height:${h}px"></i>`).join("")}</span>
      <div class="wordmark"><b>AI Office</b><span class="truncate" title="${text(title)}">${text(project)}</span></div>`;
  }

  bar() {
    const updated = this.data.updated;
    const time = updated ? `<span class="hour" title="Время обновления team.md">${ico("time")}${clock(updated, true)}</span>` : "";
    const id = this.data.chatId;
    const chat = id ? button("copy-id", "", text(id.slice(-8)), "thread-id",
      `aria-label="Скопировать ID чата ${text(id)}" title="Скопировать ID чата ${text(id)}"`)
      : '<span class="caption">Архив</span>';
    return `<h1>${pages[this.view.page]}</h1><div class="row">${chat}${time}</div>`;
  }

  navigation() {
    const count = this.pending.length;
    const items = Object.entries(pages).map(([id, title]) => {
      const n = id === "answers" ? count : 0;
      const label = `${icon(id === "artifacts" ? "lib" : id)}<span class="menu-text">${title}</span>
        <span class="mini-menu">${short[id]}</span>${n ? badge(n) : ""}`;
      return button("nav", id, label, "menu-item",
        `aria-label="${title}${n ? ", ждут ответа " + n : ""}" ${this.view.page === id ? 'aria-current="page"' : ""}`);
    }).join("");

    const amounts = Object.fromEntries(Object.keys(states).map(s => [s, 0]));
    for (const a of this.agents) amounts[this.status(this.tasks.get(a.task), a)]++;
    const active = Object.entries(amounts).filter(([,n]) => n);
    const segments = active.map(([s,n]) => `<i class="${s}" style="flex:${n}"></i>`).join("");
    const rows = active.map(([s,n]) => `<div class="line"><span>${states[s][1]}</span><b>${n}</b></div>`).join("");
    const caption = this.data.mode === "legacy" ? ["запись","записи","записей"] : ["агент","агента","агентов"];
    const summary = this.agents.length ? `<div class="crew-summary">
      <h3>${plural(this.agents.length, caption)}</h3><div class="segments" aria-hidden="true">${segments}</div>${rows}</div>` : "";
    return `<nav aria-label="Разделы">${items}</nav>${summary}`;
  }

  intro() {
    if (this.data.chatId === null) {
      return panel(empty("team", text(this.data.project), "Старый журнал проекта открыт только для чтения."), "intro");
    }
    const recorded = this.data.mode === "legacy";
    const copy = recorded
      ? "Открыт журнал team.md. У записей без явного статуса нет данных о текущем запуске."
      : "Панель покажет исполнителей, причины задержек и вопросы, когда PO добавит данные в team.md.";
    return panel(empty("team", text(this.data.project), copy,
      button("copy", "", "Скопировать запрос для Codex", "main-action")), "intro");
  }

  decisions() {
    const q = this.question;
    if (!q) {
      const records = this.data.mode === "legacy" && this.data.chatId !== null;
      return panel(empty("done", records ? "В журнале нет вопросов для панели" : "Решений пока не требуется",
        records ? "Чтобы принимать решения здесь, попросите PO добавить вопросы в team.md."
          : "Здесь появятся варианты и их последствия, когда команде понадобится ваш выбор.",
        records ? button("copy","","Скопировать запрос для Codex","main-action")
          : button("nav","people","К команде" + icon("next"),"main-action")), "intro") +
        panel(head("Состояние задач") + this.board(false), "summary-pane");
    }
    const task = this.tasks.get(q.task);
    const confirmed = q.answer && !this.view.editing;
    const j = this.view.choice ?? q.answer?.choice ?? 0;
    const next = this.pending.find(other => other !== q);
    const tabs = this.questions.map(row => button("question", row.id,
      icon(row.answer ? "done" : "ask") + text(row.tab || row.task),
      "switch-key", pressed(q.id === row.id))).join("");
    const choices = q.options.map((o, index) => button("pick", index,
      `<span class="radio"></span><span class="owner-meta"><b>${text(o.label)}</b>
       <span class="caption">${text(o.effect)}</span></span>`, "option", pressed(index === j))).join("");
    const advice = q.advice ? `<div class="tip">${ico("bulb")}<span><b>PO советует</b> ${text(q.advice)}</span></div>` : "";
    const archive = this.data.chatId === null;
    const saved = archive ? "Ответ из прежнего журнала проекта." :
      "Ответ сохранён для этого чата. PO увидит его при следующей проверке и обновит задачу.";
    const body = confirmed
      ? `<div class="answer-info"><span class="caption">Решение сохранено · ${clock(q.answer.at)}</span>
        <b>${text(q.options[j].label)}</b></div>${tip("ok", saved)}`
      : `<div class="options" role="group" aria-label="Варианты ответа">${choices}</div>${advice}`;
    const confirm = this.view.editing ? "Обновить выбор" : "Подтвердить выбор";
    const actions = archive ? tip("time", "Архив проекта доступен только для чтения.") : confirmed
      ? (next ? button("question", next.id, "Следующий вопрос" + icon("next"), "main-action") : "") +
        button("edit", q.id, "Изменить выбор", "soft-action")
      : button("save", q.id, icon("accept") + confirm, "main-action", this.view.saving ? "disabled" : "") +
        (this.view.editing ? button("cancel", q.id, "Отмена", "soft-action") : "");
    const left = panel(`<div class="switch" role="group" aria-label="Вопросы">${tabs}</div>
      <div class="pane-inner"><div class="line">${this.owner(task)}${phase(this.status(task))}</div>
      <div><h2>${text(q.title)}</h2><p class="body-copy">${text(q.context)}</p></div>
      ${body}<div class="action-tail">${actions}</div></div>`, "ask-pane");
    return left + panel(head("Предпросмотр", ref(task)) + this.preview(q, j) +
      `<div class="action-tail mobile-actions">${actions}</div>`, "preview-pane");
  }

  preview(q, j) {
    const option = q.options[j];
    if (option.image) {
      return `<div class="device-stage"><img class="preview" alt="${text(option.label)}"
        data-src="/api/preview/${q.version}/${j}"></div>
        <div class="device-state"><span class="row">${ico("app")}${text(option.effect)}</span></div>`;
    }
    const next = this.tasks.get(q.task).next;
    return `<div class="device-stage"><div class="outcome">
      <span class="caption">Ваш выбор</span><h2>${text(option.label)}</h2>
      <div class="fact done">${icon("done")}<span>${text(option.effect)}</span></div>
      ${next ? fact("open", text(next)) : ""}</div></div>
      <div class="device-state">${ref(this.tasks.get(q.task))}</div>`;
  }

  teamTabs() {
    const tab = (id, symbol, label, active) =>
      button("team-tab", id, ico(symbol) + label, "switch-key", pressed(active));
    const roster = this.data.mode === "legacy" ? "Записи" : "Агенты";
    return `<div class="switch team-tabs" role="group" aria-label="Команда и примеры">
      ${tab("agents", "team", roster + " " + badge(this.agents.length), !this.view.library)}
      ${tab("library", "lib", "Мои примеры", this.view.library)}</div>`;
  }

  award(agent) {
    return agent?.contribution && this.view.awards?.find(item => item.source === agent.source);
  }

  praise(agent) {
    if (!agent || this.data.mode === "legacy" || this.data.chatId === null) return "";
    if (this.view.libraryError) return tip("stop", text(this.view.libraryError));
    if (!this.view.awards) return "";
    if (!agent.contribution) return tip("team", "Попросите PO указать разные пути для этих поручений.");
    const award = this.award(agent);
    const label = award ? "Работа в «Моих примерах»" : "Понравилась работа агента?";
    const copy = award ? "В библиотеке есть приём и способ проверки." :
      "Сохраните решение в «Мои примеры», чтобы агенты могли повторить его в похожих задачах.";
    const action = award ? button("example", award.id, "Открыть" + ico("right"), "soft-action") :
      button("praise", "", ico("award") + "Похвалить", "soft-action", 'aria-haspopup="dialog"');
    return `<section class="recognition${award ? " awarded" : ""}">
      <div><h3>${award ? ico("award") : ""}${label}</h3><p class="caption">${copy}</p></div>${action}</section>`;
  }

  team() {
    const rows = this.agents.map(a => {
      const t = this.tasks.get(a.task);
      const state = this.status(t, a);
      const event = t.history?.findLast?.(e => e.state !== t.state);
      const since = t.history?.[event ? t.history.indexOf(event) + 1 : 0]?.at;
      let age = since && !a.state ? duration(this.now - Date.parse(since)) : "";
      if (state === "done" && since) age = clock(since);
      if (t.state === "ask" && state !== "ask") age = "";
      const active = this.selected?.id === a.task && this.selectedAgent()?.index === a.index;
      const medal = this.award(a) ? `<span class="medal" role="img" aria-label="Работа в моих примерах">${ico("award")}</span>` : "";
      return button("agent", a.index, `${avatar(a.index)}<span class="owner-meta">
        <span class="name"><b>${text(a.name)}${medal}</b><span class="caption">${text(a.role)}</span></span>
        <span class="caption truncate">${text(a.activity || t.title)}</span></span>
        <span class="status-stack">${phase(state)}<span class="caption">${age}</span></span>`,
        "who", pressed(active));
    }).join("");
    return this.teamTabs() + (rows ? `<div class="roster">${rows}</div>`
      : empty("team", "Нет назначений", "В проекте ещё не указаны исполнители задач."));
  }

  examples() {
    const {example, libraryError} = this.view;
    if (!this.view.examples && !libraryError) return panel(empty("lib", "Загружаю примеры", ""), "intro");
    const examples = this.view.examples || [];
    const current = examples.find(e => e.id === example) || examples[0];
    const copy = "Личная библиотека на этом компьютере. Агенты ищут здесь приёмы для похожих задач во всех ваших проектах.";
    const rows = examples.map(e => button("example", e.id,
      `<span class="award-icon">${ico("award")}</span><span class="owner-meta">
        <b>${text(e.title)}</b><span class="caption">${text(e.agent)} · ${text(e.role)}</span></span>${ico("right")}`,
      "example-row selectable", pressed(current === e))).join("");
    const list = rows ? `<div class="examples-list">${rows}</div>` :
      empty("award", libraryError ? "Библиотека недоступна" : "Пока нет примеров",
        text(libraryError || "Выберите агента во вкладке «Агенты» и нажмите «Похвалить» на карточке задачи."),
        button("team-tab", "agents", "К агентам" + icon("next"), "soft-action"));
    const left = panel(this.teamTabs() + `<p class="library-copy">${copy}</p>` + list, "list-pane");
    if (!current) return left;
    const back = button("back", "", icon("back") + "Мои примеры", "back-mobile");
    const del = button("forget", current.id, ico("remove"), "forget-example",
      'aria-label="Удалить из моих примеров" aria-haspopup="dialog" title="Удалить из моих примеров"');
    const item = (name, value) => `<div class="example-text"><h3>${name}</h3><p>${text(value)}</p></div>`;
    return left + panel(`<div class="pane-head">${back}<h3 class="desktop-title">Пример</h3>${del}</div>
      <div class="pane-inner">
        <div class="row"><span class="award-icon">${ico("award")}</span>
          <div class="owner-meta"><b>${text(current.agent)} · ${text(current.role)}</b>
          <span class="caption">Похвала сохранена · ${clock(current.saved, true)}</span></div></div>
        <h2>${text(current.title)}</h2>
        ${item("Приём", current.approach)}
        ${current.snippet ? `<pre class="example-code"><code>${text(current.snippet)}</code></pre>` : ""}
        ${item("Как проверить", current.check)}
        ${current.note ? `<div class="private-note">${item("Личная заметка", current.note)}</div>` : ""}
        <div class="action-tail">
          ${tip("lib", "Предложить пример для общего каталога можно отдельно. В черновике не будет имени агента и личной заметки.")}
          ${button("prepare", current.id, ico("pull") + "Подготовить для PR", "soft-action", 'aria-haspopup="dialog"')}
        </div>
      </div>`, "detail-pane");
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
    return (withHeading ? head("Задачи", badge(this.tasks.size)) : "") + `<div class="matrix">${lanes}</div>`;
  }

  flow() {
    const links = this.data.links;
    if (!links.length) {
      return head("Связи задач") + empty("flow", "Нет отмеченных связей",
        "Здесь появятся причины блокировок и зависимости между задачами.",
        button("nav", "board", "На доску" + icon("next"), "soft-action"));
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
      `<span><i class="${types[kind]}"></i>${kind === "связана с" ? "Связь" : text(kind[0].toUpperCase()+kind.slice(1))}</span>`).join("");
    const count = plural(ids.size, ["задача","задачи","задач"]) + " · " +
      plural(links.length, ["связь","связи","связей"]);
    return `<div class="pane-head map-header">
        <h3>Связи задач</h3><span class="caption">${count}</span>
        ${tool("arrange", "arrange", "Вернуть автоматическую раскладку")}
        ${tool("expand", "expand", "Развернуть или свернуть схему")}
      </div>
      <div class="map-shell">
        <div class="map-viewport" tabindex="0" role="region" aria-label="Схема связей задач. Масштаб меняют плюс и минус, ноль показывает всю схему.">
          <div class="map-world"><svg aria-hidden="true" class="edges"></svg>${cards}</div>
        </div>
        <div class="map-legend">${legend}</div>
        <div class="map-tools" role="group" aria-label="Масштаб">
          ${tool("minus","minus","Уменьшить")}
          <button type="button" data-map="actual" aria-label="Исходный масштаб" title="Исходный масштаб">100%</button>
          ${tool("plus","plus","Увеличить")}
          ${tool("fit","fit","Показать всю схему")}
        </div>
      </div>`;
  }

  events(task) {
    const events = [...(task.history || [])];
    for (const q of this.questions.filter(q => q.task === task.id && q.answer)) {
      events.push({ state: this.status(task), at: q.answer.at, text: "Ответ — " + q.options[q.answer.choice].label });
    }
    return events.sort((a,b) => Date.parse(a.at) - Date.parse(b.at));
  }

  timeline() {
    const dated = this.data.tasks.filter(t => this.events(t).length);
    if (!dated.length) {
      return head("Хронология") + empty("time", "Нет отметок времени",
        "Чтобы увидеть длительность работы и ожидания, добавьте время переходов в team.md.",
        button("copy", "", "Скопировать запрос для Codex", "soft-action"));
    }
    const first = Math.min(...dated.map(t => Date.parse(this.events(t)[0].at)));
    const last = Math.max(...dated.map(t => Date.parse(this.events(t).at(-1).at)));
    const end = Math.max(last, dated.every(t => t.state === "done") ? last + 60000 : this.now);
    const start = Math.min(first, end - 60000);
    const long = end - start >= 86400000;
    const marks = [start, (start + end)/2, end].map(d => `<span>${clock(d, long)}</span>`).join("");
    const used = new Set();
    const rows = dated.map(task => {
      const who = this.agentsFor(task)[0]?.name || task.stage || task.title;
      const events = this.events(task);
      const segments = events.map((e, i) => {
        const from = Date.parse(e.at);
        const to = events[i+1] ? Date.parse(events[i+1].at) : end;
        const x = 100 * (from - start) / (end - start);
        const width = 100 * (to - from) / (end - start);
        const label = clock(from, long) + " · " + states[e.state][0];
        used.add(e.state);
        return `<span class="interval ${e.state}" title="${label}" style="left:${x}%;width:${width}%">
          ${width > 12 && e.state !== "work" ? icon(e.state) : ""}</span>`;
      }).join("");
      return button("task", task.id, `<span class="owner-meta"><b class="truncate">${text(who)}</b>${ref(task)}</span>
        <span class="track">${segments}</span>`, "clockrow selectable", pressed(this.selected === task) +
        ` aria-label="${text(who)} · ${text(task.id)} · ${states[this.status(task)][0]}"`);
    }).join("");
    const legend = [...used].map(s => `<span class="keypair"><i class="interval ${s}"></i>${states[s][0]}</span>`).join("");
    return head("Переходы задач", badge(dated.length)) +
      `<div class="scale">${marks}</div><div class="times">${rows}</div><div class="keyline">${legend}</div>`;
  }

  selectedAgent() {
    return this.agentsFor(this.selected).find(a => a.index === this.view.agent) || this.agentsFor(this.selected)[0];
  }

  artifactLinks(task) {
    const links = (task.artifactIds || []).map(id => {
      const doc = this.documents.get(id);
      if (!doc) return "";
      return button("artifact", id, `${ico("lib")}<span class="owner-meta"><b>${text(doc.title)}</b>
        <span class="caption">${this.byline(doc)}</span></span>${ico("right")}`, "relation file-link");
    }).join("");
    return links ? `<div class="relations"><h3>Артефакты</h3>${links}</div>` : "";
  }

  byline(doc) {
    const version = doc.version || (doc.updated ? clock(doc.updated, true) : "");
    const missing = doc.available ? "" : "Файл недоступен";
    return [doc.owner, version, missing].filter(Boolean).map(text).join(" · ");
  }

  artifacts() {
    if (!this.documents.size) {
      return panel(empty("lib", "Артефактов пока нет",
        "Здесь появятся документы и сборки, которые PO добавит в журнал этого чата."), "intro");
    }
    const current = this.view.artifact ?? this.documents.keys().next().value;
    const rows = [...this.documents.values()].map(doc => {
      const count = this.data.tasks.filter(t => t.artifactIds?.includes(doc.id)).length;
      const label = doc.available ? ico("lib") : ico("stop");
      return button("artifact", doc.id, `${label}<span class="owner-meta">
        <b>${text(doc.title)}</b><span class="caption">${this.byline(doc)}</span></span>
        ${count ? badge(count) : ""}`, "file-row", pressed(current === doc.id));
    }).join("");
    const list = panel(head("Документы и сборки", badge(this.documents.size)) +
      `<div class="file-list">${rows}</div>`, "list-pane");
    const doc = this.documents.get(current);
    const back = button("back", "", icon("back") + pages.artifacts, "back-mobile");
    const download = doc?.available ? button("download", doc.id, ico("down") + "Скачать", "soft-action") : "";
    const header = `<div class="pane-head">${back}<h3 class="desktop-title">Просмотр</h3>${download}</div>`;
    if (!doc) {
      return list + panel(header + empty("stop", "Документ удалён из журнала",
        "Выберите другой артефакт этого чата."), "detail-pane");
    }
    const tasks = this.data.tasks.filter(t => t.artifactIds?.includes(doc.id)).map(t =>
      button("task", t.id, ref(t) + text(t.title) + ico("right"), "file-task")).join("");
    const preview = !doc.available ? tip("stop", "Файл недоступен. Проверьте путь и наличие файла у автора.")
      : doc.kind === "application/octet-stream" ? tip("down", "Скачайте файл, чтобы открыть его на устройстве.")
      : `<div class="file-preview" data-token="${text(doc.token)}" aria-live="polite">Загружаю файл…</div>`;
    const size = doc.available ? ` · ${text(doc.name)} · ${doc.size.toLocaleString("ru-RU")} Б` : "";
    return list + panel(header + `<div class="pane-inner">
      <div><h2>${text(doc.title)}</h2><p class="body-copy">${this.byline(doc)}${size}</p></div>
      ${tasks ? `<div class="file-tasks" aria-label="Связанные задачи">${tasks}</div>` : ""}
      ${preview}</div>`, "detail-pane file-pane");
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
      if (person === a && !person.activity && !person.path) return "";
      const label = person === a ? person.path : person.name + " · " + person.role;
      return fact(this.status(task, person), [label, person.activity].filter(Boolean).map(text).join(" · "));
    }).join("");
    const events = this.events(task).map(e => fact(e.state,
      `<span class="mono">${clock(e.at, true)}</span> ${text(e.text || states[e.state][0])}`)).join("");
    const related = this.data.links.filter(l => l.from === task.id || l.to === task.id);
    const routes = related.map(l => {
      const before = l.to === task.id;
      const target = before ? l.from : l.to;
      const description = `${text(l.from)} ${text(l.type)} ${text(l.to)}`;
      return button("related", target,
        `<span class="owner-meta"><b>${description}</b><span class="caption">${text(l.reason)}</span></span>${ico("right")}`,
        "relation " + (l.type === "блокирует" && before ? "block" : ""));
    }).join("");
    const actions = question ? button("question", question.id,
      (question.answer ? "Открыть решение" : "Ответить") + icon("next"), "main-action") : "";
    const notice = this.data.mode === "legacy"
      ? tip("time", "Это запись из team.md. Текущий статус запуска неизвестен.")
      : status === "answered" ? tip("ok", "Ответ записан. Ожидается обновление от PO.") : "";
    const stage = task.stage ? `<div class="caption">${text(task.stage)}</div>` : "";
    const facts = assignments + events + (task.next && task.state !== "done" ? fact("open", text(task.next)) : "");
    return panel(`<div class="pane-head">${back}<h3 class="desktop-title">Задача</h3>${ref(task)}</div>
      <div class="pane-inner">
        <div class="line">${this.owner(task, a)}${phase(status)}</div>
        <div>${stage}<h2>${text(task.title)}</h2>${note}</div>
        ${page === "people" ? this.praise(a) : ""}
        ${question && !question.answer ? tip("answer", text(question.title)) : ""}${notice}
        ${facts ? `<div class="facts">${facts}</div>` : ""}
        ${this.artifactLinks(task)}
        ${routes ? `<div class="relations">${routes}</div>` : ""}
        <div class="action-tail">${actions}</div>
      </div>`, "detail-pane");
  }

  body() {
    if (this.view.library) return this.examples();
    if (this.view.page === "artifacts") return this.artifacts();
    if (this.view.page === "people" && !this.tasks.size) return panel(this.team(), "list-pane");
    if (!this.tasks.size) return this.intro();
    const page = this.view.page;
    if (page === "answers") return this.decisions();
    const list = {people: this.team, board: this.board, flow: this.flow, time: this.timeline}[page];
    const pane = page === "flow" && this.data.links.length ? "list-pane map-pane" : "list-pane";
    return panel(list.call(this), pane) + this.detail();
  }
}
