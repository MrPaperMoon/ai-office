import { avatar, ico } from "./art.js";
import { langAttr, text, textLanguage } from "./views.js";

function controls(entry, personal) {
  const field = (name, label, rows, limit, required = true, placeholder = "") => {
    const attrs = `name="${name}"${langAttr(entry[name])} maxlength="${limit}" ${required ? "required" : ""} placeholder="${placeholder}"`;
    const value = text(entry[name]);
    const input = name === "note" ? `<input ${attrs} value="${value}">` :
      `<textarea ${attrs} rows="${rows}">${value}</textarea>`;
    return `<label class="example-field">${label}${input}</label>`;
  };
  return field("title", "Task", 1, 140, true, "When would this example help?") +
    field("approach", "Approach", 3, 1800, true, "What did the agent do?") +
    field("check", "How to verify", 2, 1000, true, "What should you do, and what result should you expect?") +
    `<details ${entry.snippet ? "open" : ""}><summary>Code snippet <span class="caption">optional</span></summary>
      ${field("snippet", "Snippet", 4, 4000, false, "Remove identifying details from the code")}</details>` +
    (personal ? field("note", 'Private note <span class="caption">for you only</span>', 1, 500, false,
      "What did you like most?") : "");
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
      button.textContent = "Prompt copied";
    } catch {
      window.prompt("Copy the prompt for Codex", prompt);
    }
  });
}

export class Examples {
  constructor(view, fetchLocal, changed) {
    this.view = view;
    this.fetch = fetchLocal;
    this.changed = changed;
    this.serial = 0;
    this.dialog = document.querySelector("#example-dialog");
    this.dialog.addEventListener("cancel", e => { if (this.busy) e.preventDefault(); });
    this.dialog.addEventListener("click", e => {
      if (e.target.closest("[data-dismiss]") && !this.busy) this.dialog.close();
    });
    this.dialog.addEventListener("input", ({target}) => {
      target.lang = textLanguage(target.value) || document.documentElement.lang;
    });
    this.dialog.addEventListener("submit", e => {
      e.preventDefault();
      if (!this.busy) this.submit(e.target);
    });
  }

  async refresh() {
    if (this.view.page !== "people" || this.dialog.open || document.hidden) return;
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
      const reason = error.status ? error.message : "Can’t connect to your library.";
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
    const title = personal ? "Praise agent" : remove ? "Remove this example?" : "Draft for PR";
    const cta = personal ? "Praise and save" : remove ? "Remove example" : "Download patch";
    const symbol = personal ? "award" : remove ? "remove" : "down";
    const hint = personal ?
      "Agents can reuse this example across all your projects on this computer. Remove names, links, and private code." :
      remove ? "This example will disappear from your library and from agent search results. Your project will stay unchanged." :
      "Use English for the shared catalog. Translate only this copy. Remove project names, personal information, and private code. Downloading the patch does not publish it.";
    const owner = personal ? `<div class="agent-info">${avatar(target.index)}
      <div class="owner-meta"><b${langAttr(target.name)}>${text(target.name)}</b><span class="caption"${langAttr(target.role)}>${text(target.role)} · ${text(target.task)}</span></div></div>` : "";
    const missing = personal && !target.example ?
      `<p class="draft-help">No draft yet. Describe the agent’s contribution or ask the agent to prepare an example.
        <button type="button" class="prompt-example">Copy prompt</button></p>` : "";
    this.dialog.innerHTML = `<form autocomplete="off">
      <header><h2 id="example-heading">${title}</h2>
        <button type="button" data-dismiss aria-label="Close">${ico("close")}</button></header>
      <div class="example-body">${owner}${remove ? `<b${langAttr(entry.title)}>${text(entry.title)}</b>` : ""}
        <p class="example-hint">${hint}</p>${missing}${remove ? "" : controls(entry, personal)}</div>
      <footer><p role="alert" hidden></p><div>
        <button type="button" class="soft-action" data-dismiss>Cancel</button>
        <button type="submit" class="main-action${remove ? " danger" : ""}">${ico(symbol)}${cta}</button>
      </div></footer></form>`;
    if (missing) copyRequest(this.dialog.querySelector(".prompt-example"),
      `Use $implement-android-code. In AI Office, prepare an anonymized example of the work actually done on the assignment ${textName(target)}. Have the PO add an example object only to this agent’s entry in team.md. Include the task, approach, and how to verify it. Leave all statuses unchanged and do not save the example to my personal library.`);
    this.dialog.showModal();
  }

  ready(file) {
    this.dialog.innerHTML = `<div class="example-body">
      <h2 id="example-heading">Patch ready</h2>
      <p class="example-hint">Copy the prompt and send it with <b>${text(file.name)}</b> in the Modern Android Patterns repository chat.</p>
      <p class="example-hint">Check the patch against the target branch. If the catalog has changed, export a fresh copy from the matching build. Your saved example is unchanged.</p>
      <button type="button" class="soft-action prompt-example">Copy prompt</button>
      <button type="button" class="main-action" data-dismiss>Done</button></div>`;
    const copy = this.dialog.querySelector(".prompt-example");
    copyRequest(copy, `Review the attached patch ${file.name} for Modern Android Patterns. Check that it contains only an anonymized example and a link in references/examples.md. Make sure it includes no private code or project data. Verify the example and its English wording. On a separate branch from the latest main, run git apply --check on the patch. If the context differs, request a fresh export from a matching build. If all checks pass, apply the patch and open a PR.`);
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
        const saved = await (await this.post("", {...fields, contribution:target.contribution})).json();
        entries = [saved, ...entries.filter(e => e.source !== saved.source)];
        view.example = saved.id;
      } else {
        await this.post("/remove", {id:target.id});
        entries = entries.filter(e => e.id !== target.id);
        view.example = entries[0]?.id;
      }
      view.awards = view.examples = entries;
      view.library = true;
      view.detail = action === "praise" && getComputedStyle(document.querySelector("main")).getPropertyValue("--small").trim() === "1";
      this.tag = null;
      this.dialog.close();
      this.changed(action === "praise" ? "Saved the agent’s work to My examples." : "Example removed.");
      this.refresh();
    } catch (error) {
      errorBox.textContent = error.status ? error.message : "Couldn’t complete the action. Check your connection and try again.";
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
