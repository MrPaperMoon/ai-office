import { avatar, ico } from "./art.js";
import { text } from "./views.js";

const demoKey = "ai-office-demo-examples";

function controls(entry, personal) {
  const field = (name, label, rows, limit, required = true, placeholder = "") => {
    const attrs = `name="${name}" maxlength="${limit}" ${required ? "required" : ""} placeholder="${placeholder}"`;
    const value = text(entry[name]);
    const input = name === "note" ? `<input ${attrs} value="${value}">` :
      `<textarea ${attrs} rows="${rows}">${value}</textarea>`;
    return `<label class="example-field">${label}${input}</label>`;
  };
  return field("title", "Задача", 1, 140, true, "Когда пригодится этот пример?") +
    field("approach", "Приём", 3, 1800, true, "Что именно сделал агент?") +
    field("check", "Как проверить", 2, 1000, true, "Что сделать и какой результат ожидать?") +
    `<details ${entry.snippet ? "open" : ""}><summary>Фрагмент кода <span class="caption">по желанию</span></summary>
      ${field("snippet", "Фрагмент", 4, 4000, false, "Только обезличенный код")}</details>` +
    (personal ? field("note", 'Личная заметка <span class="caption">только для вас</span>', 1, 500, false,
      "Что особенно понравилось?") : "");
}

function draft(agent, task) {
  if (agent.example) {
    const {title, approach, check, snippet} = agent.example;
    return {title, approach, check, snippet};
  }
  return {title:task.title, approach:agent.activity || ""};
}

function download(file) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([file.patch], {type:"text/plain;charset=utf-8"}));
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function copyRequest(button, prompt) {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      button.textContent = "Запрос скопирован";
    } catch {
      window.prompt("Скопируйте запрос для Codex", prompt);
    }
  });
}

export class Examples {
  constructor(view, demo, fetchLocal, changed) {
    this.view = view;
    this.demo = demo;
    this.fetch = fetchLocal;
    this.changed = changed;
    this.serial = 0;
    this.dialog = document.querySelector("#example-dialog");
    this.dialog.addEventListener("cancel", e => { if (this.busy) e.preventDefault(); });
    this.dialog.addEventListener("click", e => {
      if (e.target.closest("[data-dismiss]") && !this.busy) this.dialog.close();
    });
    this.dialog.addEventListener("submit", e => {
      e.preventDefault();
      if (!this.busy) this.submit(e.target);
    });
    if (demo) view.awards = view.examples = JSON.parse(sessionStorage.getItem(demoKey) || "[]");
  }

  async refresh() {
    if (this.demo || this.view.page !== "people" || this.dialog.open || document.hidden) return;
    const serial = ++this.serial;
    const url = this.view.library ? "/api/examples" : "/api/examples/awards";
    try {
      const response = await this.fetch(url, {headers:this.tag ? {"If-None-Match":this.tag} : {}});
      const entries = response.status === 304 ? null : await response.json();
      if (serial !== this.serial || this.dialog.open || this.view.page !== "people") return;
      if (!entries && !this.view.libraryError) return;
      if (entries) {
        this.tag = response.headers.get("ETag");
        this.view.awards = entries;
        this.view.examples = this.view.library ? entries : null;
      }
      this.view.libraryError = "";
    } catch (error) {
      if (serial !== this.serial || this.dialog.open || this.view.page !== "people") return;
      const reason = error.status ? error.message : "Нет связи с личной библиотекой.";
      if (this.view.libraryError === reason) return;
      this.view.libraryError = reason;
    }
    if (this.view.library && !this.view.examples?.some(e => e.id === this.view.example)) {
      this.view.example = this.view.examples?.[0]?.id;
      this.view.detail = false;
    }
    this.changed();
  }

  open(action, target, task) {
    if (!target) return;
    this.serial++;
    this.action = action;
    this.target = target;
    const personal = action === "praise";
    const remove = action === "forget";
    const entry = personal ? draft(target, task) : target;
    const title = personal ? "Похвалить агента" : remove ? "Удалить пример?" : "Черновик для PR";
    const cta = personal ? "Похвалить и сохранить" : remove ? "Удалить пример" : "Скачать патч";
    const symbol = personal ? "award" : remove ? "remove" : "down";
    const scope = this.demo ? "Демо. Пример останется только в этой вкладке." :
      "Агенты смогут применить этот пример во всех ваших проектах на этом компьютере.";
    const hint = personal ? `${scope} Уберите имена, ссылки и закрытый код.` :
      remove ? "Пример исчезнет из вашей библиотеки и из поиска для агентов. Работа в проекте сохранится." :
      "Уберите названия проектов, личные данные и закрытый код. Файл .patch добавит пример в общий каталог после ревью. На GitHub ничего не отправится.";
    const owner = personal ? `<div class="agent-info">${avatar(target.index)}
      <div class="owner-meta"><b>${text(target.name)}</b><span class="caption">${text(target.role)} · ${text(target.task)}</span></div></div>` : "";
    const missing = personal && !target.example ?
      `<p class="draft-help">Готового примера пока нет. Опишите вклад агента или попросите его подготовить пример.
        <button type="button" class="prompt-example">Скопировать запрос</button></p>` : "";
    this.dialog.innerHTML = `<form autocomplete="off">
      <header><h2 id="example-heading">${title}</h2>
        <button type="button" data-dismiss aria-label="Закрыть">${ico("close")}</button></header>
      <div class="example-body">${owner}${remove ? `<b>${text(entry.title)}</b>` : ""}
        <p class="example-hint">${hint}</p>${missing}${remove ? "" : controls(entry, personal)}</div>
      <footer><p role="alert" hidden></p><div>
        <button type="button" class="soft-action" data-dismiss>Отмена</button>
        <button type="submit" class="main-action${remove ? " danger" : ""}">${ico(symbol)}${cta}</button>
      </div></footer></form>`;
    if (missing) copyRequest(this.dialog.querySelector(".prompt-example"),
      `Используй $implement-android-code. Для поручения ${textName(target)} в AI Office подготовь по фактической работе обезличенный пример. Через PO добавь объект example только этому агенту в team.md. Укажи задачу, приём и способ проверки. Не меняй статусы и не сохраняй пример в личную библиотеку.`);
    this.dialog.showModal();
  }

  ready(file) {
    this.dialog.innerHTML = `<div class="example-body">
      <h2 id="example-heading">Патч подготовлен</h2>
      <p class="example-hint">Скопируйте запрос и отправьте его вместе с файлом <b>${text(file.name)}</b> в чат репозитория Modern Android Patterns.</p>
      <p class="example-hint">PR ещё не открыт. Личный пример остался без изменений.</p>
      <button type="button" class="soft-action prompt-example">Скопировать запрос</button>
      <button type="button" class="main-action" data-dismiss>Готово</button></div>`;
    const copy = this.dialog.querySelector(".prompt-example");
    copyRequest(copy, `Проверь вложенный патч ${file.name} для Modern Android Patterns. Убедись, что в нём только обезличенный пример и ссылка в references/examples.md, без закрытого кода и данных проекта. Проверь применимость и корректность примера. Если всё в порядке, примени в отдельной ветке от main и открой PR.`);
    copy.focus();
  }

  async post(path, body) {
    return this.fetch("/api/examples" + path, {method:"POST",
      headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)});
  }

  async submit(form) {
    const fields = Object.fromEntries(new FormData(form));
    const errorBox = form.querySelector('[role="alert"]');
    errorBox.hidden = true;
    const buttons = form.querySelectorAll("button");
    const {action, target, view} = this;
    this.busy = true;
    buttons.forEach(b => b.disabled = true);
    try {
      if (action === "prepare") {
        const file = await (await this.post("/patch", fields)).json();
        download(file);
        this.ready(file);
        return;
      }
      let entries = view.examples || [];
      if (action === "praise") {
        let saved;
        if (this.demo) {
          const content = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.trim()]));
          if (!content.title || !content.approach || !content.check) throw new Error("Заполните задачу, приём и проверку.");
          saved = {...content, source:target.source, id:target.source, agent:target.name, role:target.role,
            saved:"2026-01-15T14:30:00Z"};
        } else {
          saved = await (await this.post("", {...fields, contribution:target.contribution})).json();
        }
        entries = [saved, ...entries.filter(e => e.source !== saved.source)];
        view.example = saved.id;
      } else {
        if (!this.demo) await this.post("/remove", {id:target.id});
        entries = entries.filter(e => e.id !== target.id);
        view.example = entries[0]?.id;
      }
      if (this.demo) sessionStorage.setItem(demoKey, JSON.stringify(entries));
      view.awards = view.examples = entries;
      view.library = true;
      view.detail = action === "praise" && getComputedStyle(document.querySelector("main")).getPropertyValue("--small").trim() === "1";
      this.tag = null;
      this.dialog.close();
      this.changed(action === "praise" ? (this.demo ? "Учебный пример сохранён во вкладке." :
        "Работа агента добавлена в «Мои примеры».") : "Пример удалён.");
      this.refresh();
    } catch (error) {
      errorBox.textContent = error.status || this.demo ? error.message : "Не удалось выполнить действие. Проверьте подключение и повторите.";
      errorBox.hidden = false;
    } finally {
      this.busy = false;
      buttons.forEach(b => b.disabled = false);
    }
  }
}

function textName(agent) {
  return JSON.stringify([agent.task, agent.name, agent.role, agent.path].filter(Boolean));
}
