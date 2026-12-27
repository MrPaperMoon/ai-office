import { Dashboard, pages, text } from "./views.js";
import { TaskMap } from "./task-map.js";
import { Examples } from "./examples.js";

const root = document.querySelector("#dashboard");
const main = root.querySelector("main");
const alert = document.querySelector("#alert");
const announce = root.querySelector(".office-announce");
const apiHeaders = { "X-Team-Dashboard": "1" };
const demo = location.hash.startsWith("#demo");
const route = location.hash.replace(/^#(demo\/?)?/, "");
const view = {
  page: route === "examples" ? "people" : Object.hasOwn(pages, route) ? route : null,
  library: route === "examples", examples: null, awards: null, example: null, libraryError: "",
  task: null, agent: null, question: null, choice: null,
  detail: false, editing: false, saving: false,
};
let ui, tag, requestId = 0, alertTimer, previewUrl;
const taskMap = new TaskMap();
const examples = new Examples(view, demo, fetchLocal, notice => {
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
  const error = new Error(body.error || "Данные недоступны. Проверьте проект.");
  error.status = res.status;
  throw error;
}

async function loadPreview() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  const image = main.querySelector("img.preview");
  if (!image) return;
  const missing = () => {
    image.replaceWith(Object.assign(document.createElement("span"), {
      textContent: "Скриншот недоступен. Проверьте файл в previews.",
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
  document.title = "AI Office · " + (view.library ? "Мои примеры" : pages[view.page]) + " · " + ui.data.project;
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
  history.replaceState(null, "", "#" + (demo ? "demo/" : "") + (view.library ? "examples" : view.page));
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
      message("Вопрос или ответ изменился. Проверьте новый выбор.");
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
    view.task = data.links.find(l => l.type === "блокирует")?.to || data.links[0].to;
  }
  if (view.page === "people" && data.agents.length && !data.agents.some(a => a.task === view.task)) {
    view.task = data.agents[0].task;
  }
  ui = new Dashboard(data, view);
  render({reset: initial});
  if (initial) examples.refresh();
}

async function refresh(force = false) {
  if (demo || view.saving || examples.dialog.open || (!force && document.hidden)) return;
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
    const reason = error.status ? error.message : "Нет соединения с локальной панелью.";
    message(reason + (ui ? " Показана последняя доступная версия." : " Повторяю подключение."), true);
    if (!ui) main.innerHTML = `<section class="pane intro"><div class="empty"><h2>Проверяю проект</h2>
      <p class="body-copy">${text(reason)}</p><button class="soft-action" data-action="demo">Открыть демо</button></div></section>`;
  }
}

async function openDemo() {
  const data = await (await fetchLocal("/demo.json")).json();
  data.mode = "demo";
  data.agents.forEach((a, i) => { a.contribution = a.source = "demo-" + i; });
  if (view.page === "people") view.task = data.agents.find(a => a.example?.snippet)?.task;
  const saved = JSON.parse(sessionStorage.getItem("demo-replies") || "{}");
  for (const q of data.questions) {
    q.version = q.id;
    if (q.options[saved[q.id]?.choice]) q.answer = saved[q.id];
  }
  apply(data, true);
}

async function submit() {
  const q = ui.question;
  const choice = view.choice ?? q.answer?.choice ?? 0;
  view.saving = true;
  requestId++;
  render();
  try {
    if (demo) {
      q.answer = {choice, at:"2026-01-15T14:30:00Z", revision:(q.answer?.revision || 0) + 1};
      const saved = Object.fromEntries(ui.questions.map(item => [item.id, item.answer]));
      sessionStorage.setItem("demo-replies", JSON.stringify(saved));
    } else {
      await fetchLocal("/api/answer", {method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({version:q.version, previous:q.answer?.revision || 0, choice})});
    }
    clearDraft();
    announce.textContent = demo ? "Сохранён учебный выбор." : "Ответ сохранён для PO.";
  } catch (error) {
    message(error.status ? error.message : "Не удалось подтвердить запись. Проверяю состояние.");
    if (error.status === 409) clearDraft();
  } finally {
    view.saving = false;
    if (!demo) await refresh(true);
    render({focus: {action: ui.question?.answer ? "edit" : "save"}});
  }
}

async function copyPrompt() {
  const prompt = "Используй $implement-android-code. Обнови AI Office по фактическим поручениям текущего проекта. " +
    "Сохрани прежние записи team.md, укажи исполнителей, этапы, причины ожидания, известные отметки времени и открытые вопросы с вариантами. " +
    "Проверь ответы через --answers. Не запускай новых исполнителей.";
  try {
    await navigator.clipboard.writeText(prompt);
    message("Запрос скопирован. Вставьте его в чат проекта.");
  } catch {
    window.prompt("Скопируйте запрос для Codex", prompt);
  }
}

root.addEventListener("click", event => {
  const trigger = event.target.closest("button[data-action]");
  if (!trigger || view.saving || examples.dialog.open) return;
  const {action, id} = trigger.dataset;
  if (action === "demo" || action === "project") {
    location.hash = action === "demo" ? "demo" : "";
    location.reload();
    return;
  }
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
      announce.textContent = ui.question.options[view.choice].effect;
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
    announce.textContent = ui.selected.title;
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

if (demo) {
  openDemo().catch(() => message("Не удалось открыть демо. Обновите страницу.", true));
} else {
  refresh(true);
  function sync() {
    refresh();
    examples.refresh();
  }
  setInterval(sync, 3000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
  setInterval(() => {
    if (ui && !document.hidden && !view.saving && !examples.dialog.open && ["people", "time"].includes(view.page)) render();
  }, 60000);
}
