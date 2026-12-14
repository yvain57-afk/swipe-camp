const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
function play(storage) {
  const nodes = {};
  const noop = () => {};
  const art = new Proxy(
    {
      createLinearGradient: () => ({ addColorStop: noop }),
      createRadialGradient: () => ({ addColorStop: noop }),
    },
    { get: (target, key) => target[key] || noop },
  );
  const canvas = {
    getContext: () => art,
    setAttribute: noop,
    setPointerCapture: noop,
    clientWidth: 420,
  };
  let frame;
  const ctx = vm.createContext({
    navigator: { language: "en" },
    document: {
      documentElement: {},
      addEventListener: noop,
      getElementById: (id) => (nodes[id] ??= {}),
      querySelector: () => canvas,
    },
    window: {},
    localStorage: storage,
    performance: { now: () => 0 },
    requestAnimationFrame: (f) => {
      frame = f;
    },
    cancelAnimationFrame: () => {
      frame = null;
    },
  });
  for (const f of ["core.js", "scene.js"])
    vm.runInContext(
      fs.readFileSync(path.join(__dirname, "..", f), "utf8"),
      ctx,
    );
  return {
    ctx,
    nodes,
    canvas,
    step: (t) => frame?.(t),
    run: () => vm.runInContext("r", ctx),
  };
}
test("language, drag, pause and replay work without storage", () => {
  const { ctx, nodes, canvas, step, run } = play();
  assert.equal(nodes.go.textContent, "Start");
  nodes.lang.onclick();
  assert.equal(nodes.go.textContent, "出发");
  nodes.go.onclick();
  canvas.onpointerdown({ isPrimary: true, clientX: 100, pointerId: 1 });
  canvas.onpointermove({ isPrimary: true, clientX: 210 });
  step(50);
  assert.ok(run().x > 0);
  ctx.window.onblur();
  assert.equal(nodes.go.textContent, "继续");
  const paused = run().t;
  step(100);
  assert.equal(run().t, paused);
  nodes.go.onclick();
  for (let t = 50; t <= 46000; t += 50) step(t);
  assert.equal(run().state, "end");
  nodes.go.onclick();
  assert.equal(run().lives, 3);
  assert.equal(run().score, 0);
});
test("best is restored locally across games", () => {
  const data = new Map();
  const store = {
    getItem: (k) => data.get(k),
    setItem: (k, v) => data.set(k, v),
  };
  const { nodes, step, run } = play(store);
  nodes.go.onclick();
  for (let t = 50; t <= 46000; t += 50) step(t);
  assert.ok(run().score > 0);
  assert.equal(data.size, 1);
  assert.equal(
    play(store).nodes.record.textContent,
    "Best here · " + run().score,
  );
});
