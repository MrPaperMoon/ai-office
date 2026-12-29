import { Dashboard, pages, text } from "./views.js";
import { TaskMap } from "./task-map.js";
import { Examples } from "./examples.js";

const root = document.querySelector("#dashboard");
const main = root.querySelector("main");
const alert = document.querySelector("#alert");
const announce = root.querySelector(".office-announce");
const apiHeaders = { "X-Team-Dashboard": "1" };
const route = location.hash.slice(1);
const view = {
  page: route === "examples" ? "people" : Object.hasOwn(pages, route) ? route : null,
  library: route === "examples", examples: null, awards: null, example: null, libraryError: "",
  task: null, agent: null, question: null, choice: null,
  detail: false, editing: false, saving: false,
};
let ui, tag, requestId = 0, alertTimer, previewUrl;
const taskMap = new TaskMap();
const examples = new Examples(view, fetchLocal, notice => {
  if (!ui) return;
  if (notice) announce.textContent = notice;
  render({reset:!!notice, focus:notice ? {action:view.examples.length ? "prepare" : "team-tab"} : null});
});

function message(value, persistent = false) {
  clearTimeout(alertTimer);
  alert.textContent = value;
  alert.hidden = !value;
  if (!persistent) alertTimer = setTimeout(() => { alert.hidden = true; }, 6500);
}

async function fetchLocal(url, options = {}) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(8000),
    headers: { ...apiHeaders, ...options.headers } });
  if (res.ok || res.status === 304) return res;
  const body = await res.json().catch(() => ({}));
  const error = new Error(body.error || "Couldn’t load the project data. Check the project folder and .codex-agents/team.md.");
  error.status = res.status;
  throw error;
}

async function loadPreview() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  const image = main.querySelector("img.preview");
  if (!image) return;
  const missing = () => {
    image.replaceWith(Object.assign(document.createElement("span"), {
      textContent: "Can’t load the screenshot. Check the file in .codex-agents/previews/.",
    }));
  };
  try {
    const blob = await (await fetchLocal(image.dataset.src)).blob();
    if (!image.isConnected) return;
    image.onerror = missing;
    previewUrl = URL.createObjectURL(blob);
    image.src = previewUrl;
  } catch {
    missing();
  }
}

function render({reset = false, focus} = {}) {
  const previous = document.activeElement?.dataset;
  const target = focus || previous;
  const oldScroll = [...main.children].map(p => p.scrollTop);
  const tabScroll = main.querySelector(".switch")?.scrollLeft || 0;
  ui = new Dashboard(ui.data, view);
  document.title = "AI Office · " + (view.library ? "My examples" : pages[view.page]) + " · " + ui.data.project;
  root.dataset.page = view.page;
  root.dataset.focus = view.detail ? "detail" : "list";
  root.querySelector(".office-brand").innerHTML = ui.brand();
  root.querySelector(".office-bar").innerHTML = ui.bar();
  root.querySelector(".office-rail").innerHTML = ui.navigation();
  main.innerHTML = ui.body();
  if (!reset) [...main.children].forEach((el, i) => { el.scrollTop = oldScroll[i] || 0; });
  const tabs = main.querySelector(".switch");
  if (tabs) {
    tabs.scrollLeft = tabScroll;
    const active = tabs.querySelector('[aria-pressed="true"]');
    if (active) tabs.scrollLeft = active.offsetLeft - (tabs.clientWidth - active.clientWidth) / 2;
  }
  taskMap.mount(main, ui.data.links, view.task);
  loadPreview();
  if (target?.action) {
    const found = [...root.querySelectorAll("button")].find(el => el.dataset.action === target.action &&
      (target.id == null || el.dataset.id === String(target.id)) && el.getClientRects().length);
    found?.focus({preventScroll:true});
  }
  if (reset) window.scrollTo(0,0);
  history.replaceState(null, "", "#" + (view.library ? "examples" : view.page));
}

function clearDraft() {
  view.choice = null;
  view.editing = false;
}

function apply(data, initial = false) {
  const old = ui?.question;
  const q = data.questions.find(item => item.id === view.question) ||
    data.questions.find(item => !item.answer) || data.questions[0];
  if (!initial && (old?.version !== q?.version || old?.answer?.revision !== q?.answer?.revision)) {
    if (view.page === "answers" && old && (view.editing || view.choice != null)) {
      message("The question or reply changed. Review the current selection.");
    }
    clearDraft();
  }
  view.question = q?.id;
  if (ui && !ui.tasks.size && data.tasks.length && !view.library) view.page = null;
  if (ui && !initial && view.page === "people" && ui.selected) {
    const source = ui.selectedAgent()?.source;
    if (source) view.agent = data.agents.findIndex(a => a.source === source);
  }
  view.page ??= data.questions.some(item => !item.answer) ? "answers" : data.agents.length ? "people" : "board";
  if (!data.tasks.some(t => t.id === view.task)) {
    view.task = data.agents[0]?.task || data.tasks[0]?.id;
    view.agent = null;
    if (!view.library) view.detail = false;
  }
  if (view.page === "flow" && data.links.length && !data.links.some(l => [l.to,l.from].includes(view.task))) {
    view.task = data.links.find(l => l.type === "blocks")?.to || data.links[0].to;
  }
  if (view.page === "people" && data.agents.length && !data.agents.some(a => a.task === view.task)) {
    view.task = data.agents[0].task;
  }
  ui = new Dashboard(data, view);
  render({reset: initial});
  if (initial) examples.refresh();
}

async function refresh(force = false) {
  if (examples.dialog.open || (!force && (view.saving || document.hidden))) return;
  const id = ++requestId;
  try {
    const res = await fetchLocal("/api/state", {headers: tag && !force ? {"If-None-Match":tag} : {}});
    const data = res.status === 304 ? null : await res.json();
    if (id !== requestId) return;
    if (root.dataset.stale === "true") message("");
    root.dataset.stale = "false";
    if (data) {
      apply(data, !ui);
      tag = res.headers.get("ETag");
    }
  } catch (error) {
    if (id !== requestId) return;
    root.dataset.stale = "true";
    const reason = error.status ? error.message : "Can’t connect to the local dashboard.";
    message(reason + (ui ? " Showing the last successfully loaded data. It may be out of date." : " Reconnecting…"), true);
    if (!ui) main.innerHTML = `<section class="pane intro"><div class="empty"><h2>Checking the project</h2>
      <p class="body-copy">${text(reason)}</p><button class="soft-action" data-action="retry">Try again</button></div></section>`;
  }
}

async function submit() {
  const q = ui.question;
  const choice = view.choice ?? q.answer?.choice ?? 0;
  view.saving = true;
  requestId++;
  render();
  try {
    await fetchLocal("/api/answer", {method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({version:q.version, previous:q.answer?.revision || 0, choice})});
    clearDraft();
    announce.textContent = "Reply saved for the PO.";
  } catch (error) {
    message(error.status ? error.message : "Couldn’t verify that your reply was saved. Checking for updates…");
    if (error.status === 409) clearDraft();
  } finally {
    await refresh(true);
    view.saving = false;
    render({focus: {action: ui.question?.answer ? "edit" : "save"}});
  }
}

async function copyPrompt() {
  const prompt = "Use $implement-android-code. Update AI Office with the current agent assignments for this project. " +
    "Preserve existing entries in team.md. Use a single team-dashboard block with distinct agent paths for assignments. Include assignees, workflow stages, reasons for waiting, known timestamps, and each open question with its options. " +
    "Read the current replies with --answers. Do not launch agents assigned to project tasks.";
  try {
    await navigator.clipboard.writeText(prompt);
    message("Prompt copied. Paste it into the project chat.");
  } catch {
    window.prompt("Copy this prompt for Codex", prompt);
  }
}

root.addEventListener("click", event => {
  const trigger = event.target.closest("button[data-action]");
  if (!trigger || view.saving || examples.dialog.open) return;
  const {action, id} = trigger.dataset;
  if (action === "retry") return refresh(true);
  if (action === "copy") return copyPrompt();
  if (action === "save") return submit();
  if (action === "praise") return examples.open(action, ui.selectedAgent(), ui.selected);
  if (action === "prepare" || action === "forget") {
    return examples.open(action, view.examples.find(e => e.id === id));
  }

  const mobile = getComputedStyle(main).getPropertyValue("--small").trim() === "1";
  let reset = false, focus;
  switch (action) {
    case "nav":
      view.page = id;
      view.library = false;
      view.detail = false;
      clearDraft();
      apply(ui.data, true);
      announce.textContent = pages[id];
      return;
    case "team-tab":
      view.library = id === "library";
      view.detail = false;
      reset = true;
      examples.refresh();
      break;
    case "example":
      view.example = id;
      view.library = true;
      view.detail = mobile;
      reset = true;
      focus = {action:"prepare", id};
      examples.refresh();
      break;
    case "agent":
      view.agent = Number(id);
      view.task = ui.agents[view.agent].task;
      view.detail = mobile;
      break;
    case "related":
    case "task":
      view.agent = null;
      view.task = id;
      if (view.page === "answers" || (action === "related" && view.page === "people" &&
          !ui.data.agents.some(a => a.task === id))) {
        view.page = "board";
        reset = true;
      }
      view.detail = mobile;
      break;
    case "question":
      clearDraft();
      view.question = id;
      view.task = ui.questions.find(q => q.id === id).task;
      view.page = "answers";
      view.detail = false;
      reset = true;
      break;
    case "back": view.detail = false; break;
    case "pick":
      view.choice = Number(id);
      announce.innerHTML = ui.logText(ui.question.options[view.choice].effect);
      break;
    case "edit":
      view.editing = true;
      focus = {action: "pick", id:ui.question.answer.choice};
      break;
    case "cancel":
      clearDraft();
      focus = {action:"edit"};
      break;
    default: return;
  }
  if (mobile && view.detail) focus = {action:"back"};
  render({reset: reset || (mobile && view.detail), focus});
  if (["agent","task","related"].includes(action)) {
    const detail = main.querySelector(".detail-pane");
    if (detail) detail.scrollTop = 0;
    announce.innerHTML = ui.logText(ui.selected.title);
  }
  if (action === "related" || action === "back") {
    const selected = main.querySelector('.list-pane [aria-pressed="true"]:not(.switch-key)');
    if (selected?.getClientRects().length) {
      if (view.page === "flow") taskMap.reveal(view.task);
      else selected.scrollIntoView({block:"nearest"});
      selected.focus({preventScroll:true});
    }
  }
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || examples.dialog.open) return;
  if (taskMap.expanded) taskMap.action("close");
  else if (view.editing) main.querySelector('[data-action="cancel"]')?.click();
  else if (view.detail) main.querySelector(".back-mobile")?.click();
});

function sync() {
  refresh();
  examples.refresh();
}

refresh(true);
setInterval(sync, 3000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
setInterval(() => {
  if (ui && !document.hidden && !view.saving && !examples.dialog.open && ["people", "time"].includes(view.page)) render();
}, 60000);
