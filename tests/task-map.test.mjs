// Run with node --test tests/task-map.test.mjs. No browser or package installation needed.
import assert from "node:assert/strict";
import test from "node:test";
import { connections, layout } from "../skills/implement-android-code/assets/team-dashboard/task-map.js";

const links = [
  {from:"A", to:"C", type:"связана с"},
  {from:"B", to:"D", type:"связана с"},
  {from:"C", to:"D", type:"связана с"},
];

for (const [width, height, horizontal] of [[1100, 735, true], [350, 600, false]]) {
  test(`Short and long branches meet without a detour on a ${width}px board`, () => {
    const board = layout(links, width, height);
    const {positions, w, h} = board;
    assert.equal(board.horizontal, horizontal);
    const along = horizontal ? "x" : "y";
    const across = horizontal ? "y" : "x";
    const [a,b,c,d] = ["A","B","C","D"].map(id => positions.get(id));
    assert.equal(a[across], c[across]);
    assert.equal(b[along], c[along]);
    assert.ok(Math.abs(c[across] - b[across]) > (horizontal ? h : w) + 24);
    assert.ok(d[along] - c[along] > (horizontal ? w : h) + 24);

    const [, fromB, fromC] = connections(board, links);
    assert.notDeepEqual(fromB.to, fromC.to);
    assert.ok(fromB.to[horizontal ? 1 : 0] > fromC.to[horizontal ? 1 : 0]);
  });
}

test("Cyclic context and parallel dependencies keep their own endpoints", () => {
  const edges = [...links,
    {from:"A", to:"D", type:"блокирует"},
    {from:"A", to:"D", type:"исправляет"},
    {from:"D", to:"A", type:"связана с"},
  ];
  const board = layout(edges, 800, 640);
  const routes = connections(board, edges);
  assert.equal(board.positions.size, 4);
  assert.equal(routes.length, edges.length);
  assert.notDeepEqual(routes[3].from, routes[4].from);
  assert.notDeepEqual(routes[3].to, routes[4].to);
  for (const route of routes) {
    assert.ok([...route.from, ...route.to].every(Number.isFinite));
  }
});
