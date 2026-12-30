import assert from "node:assert/strict";
import test from "node:test";
import { Dashboard } from "../skills/implement-android-code/assets/team-dashboard/views.js";

function dashboard(chatId) {
  return new Dashboard({
    project: "Подкасты", mode: "project", chatId,
    tasks: [{id: "T-1", title: "Выбор", state: "ask"}], agents: [],
    questions: [{id: "Q", task: "T-1", title: "Фильтр", context: "Список",
      options: [{label: "Все", effect: "Сбросить"}, {label: "Последний", effect: "Сохранить"}]}],
  }, {});
}

test("Same project shows distinct thread IDs in the dashboard header", () => {
  const first = dashboard("018f1abb-840a-7048-8d01-a15b9f7cf4e1");
  const second = dashboard("018f1abb-840a-7048-8d01-a15b9f7cf4e2");
  assert.notEqual(first.brand(), second.brand());
  assert.ok(first.brand().includes(first.data.chatId));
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
