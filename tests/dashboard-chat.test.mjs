import assert from "node:assert/strict";
import test from "node:test";
import { Dashboard } from "../skills/implement-android-code/assets/team-dashboard/views.js";

function dashboard(chatId) {
  return new Dashboard({
    project: "Подкасты", mode: "project", chatId,
    tasks: [{id: "T-1", title: "Выбор", state: "ask"}], agents: [], links: [],
    questions: [{id: "Q", task: "T-1", title: "Фильтр", context: "Список",
      options: [{label: "Все", effect: "Сбросить"}, {label: "Последний", effect: "Сохранить"}]}],
  }, {});
}

test("Same project shows distinct thread IDs in the dashboard header", () => {
  const first = dashboard("018f1abb-840a-7048-8d01-a15b9f7cf4e1");
  const second = dashboard("018f1abb-840a-7048-8d01-a15b9f7cf4e2");
  assert.notEqual(first.brand(), second.brand());
  assert.ok(first.brand().includes(first.data.chatId));
  assert.ok(first.bar().includes(first.data.chatId));
  assert.match(first.bar(), /data-action="copy-id"/);
  assert.match(first.decisions(), /data-action="save"/);
});

test("The old project-wide log cannot collect new decisions", () => {
  const archive = dashboard(null);
  assert.match(archive.brand(), /Архив/);
  assert.doesNotMatch(archive.decisions(), /data-action="(?:edit|save)"/);
  archive.question.answer = {choice: 1, at: "2026-01-01T00:00:00Z"};
  assert.match(archive.decisions(), /Последний/);
  assert.doesNotMatch(archive.decisions(), /data-action="(?:edit|save)"/);
});

test("A document can be opened from two tasks and carries both backlinks", () => {
  const d = dashboard("chat-a");
  d.data.tasks.push({id:"T-2", title:"Активные", state:"work"});
  for (const task of d.data.tasks) task.artifactIds = ["bdd"];
  d.data.artifacts = [{id:"bdd", title:"BDD <тест>", owner:"po", version:"v2", available:true,
    token:"a".repeat(64), name:"bdd.md", size:123, kind:"text/plain"}];
  for (const task of d.data.tasks) {
    const view = new Dashboard(d.data, {task:task.id, page:"board"});
    assert.match(view.detail(), /data-action="artifact" data-id="bdd"/);
    assert.match(view.detail(), /BDD &lt;тест&gt;/);
  }
  const view = new Dashboard(d.data, {page:"artifacts", artifact:"bdd"});
  assert.match(view.navigation(), /Артефакты/);
  assert.match(view.body(), /po · v2/);
  assert.match(view.body(), /data-action="task" data-id="T-1"/);
  assert.match(view.body(), /data-action="task" data-id="T-2"/);
  assert.match(view.body(), /data-action="download"/);
  d.data.artifacts[0].available = false;
  assert.match(view.body(), /Файл недоступен/);
  assert.doesNotMatch(view.body(), /data-action="download"/);
});

test("Separate specs remain distinct and deleting one never opens a replacement", () => {
  const d = dashboard("chat-a");
  d.data.tasks = [];
  d.data.artifacts = ["tz-one", "tz-two"].map(id => ({id, title:id, owner:"Лира", available:true,
    token:id, name:id+".md", size:16, kind:"text/plain"}));
  const view = {page:"artifacts", artifact:"tz-one"};
  assert.match(new Dashboard(d.data, view).body(), /data-token="tz-one"/);
  d.data.artifacts.shift();
  const after = new Dashboard(d.data, view).body();
  assert.match(after, /Документ удалён/);
  assert.doesNotMatch(after, /data-token="tz-two"/);
});

test("Markdown preview formats examples without running embedded HTML or loading outside images", async () => {
  const {documentText} = await import("../skills/implement-android-code/assets/team-dashboard/artifacts.js");
  const md = "# Пример\n\n| Вход | Ответ |\n|---|---|\n| **А** | 1 |\n" +
    "\n```\n<script>oops</script>\n```\n![IMG](https://invalid.example)\n<img onerror=alert(1)>";
  const rendered = documentText("doc.md", md);
  assert.match(rendered, /<h3>Пример<\/h3>/);
  assert.match(rendered, /<table>/);
  assert.match(rendered, /<strong>А<\/strong>/);
  assert.match(rendered, /&lt;script&gt;/);
  assert.doesNotMatch(rendered, /<(?:script|img|iframe|a)\b/);
  assert.match(documentText("doc.txt", md), /^<pre>/);
});
