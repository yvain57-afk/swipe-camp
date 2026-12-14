const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  startRun,
  advance,
  earnMomentum,
  momentumView,
  createMomentum,
  dragTarget,
} = require("../core.js");
test("reverse immediately, clamp and reject invalid input", () => {
  assert.equal(dragTarget(0, 0.5, -0.1), -0.1);
  assert.equal(dragTarget(0, 0, -4), -0.68);
  assert.equal(dragTarget(0, 0.6, NaN), 0.6);
});
test("6 pickups activate protection, extension caps at 8s", () => {
  const m = createMomentum();
  for (let i = 0; i < 6; i++) earnMomentum(m, "pickup", i);
  assert.equal(momentumView(m, 5).remaining, 6);
  for (let i = 0; i < 20; i++) earnMomentum(m, "pickup", 6);
  assert.equal(m.until, 14);
  assert.equal(momentumView(m, 14).active, false);
});
test("combo expires independently from charge", () => {
  const m = createMomentum();
  for (let i = 0; i < 11; i++) earnMomentum(m, "kill", i);
  assert.equal(earnMomentum(m, "kill", 20), true);
  assert.equal(m.bestCombo, 11);
  assert.equal(m.combo, 1);
  assert.equal(momentumView(m, 26).combo, 0);
});
test("three hits end the run; restart clears state", () => {
  const r = startRun();
  for (let i = 0; i < 2700; i++) advance(r, 1 / 60);
  assert.equal(r.state, "end");
  assert.equal(r.lives, 0);
  assert.equal(startRun().lives, 3);
});
test("pause freezes movement and clock", () => {
  const r = startRun();
  r.state = "pause";
  r.target = 0.6;
  advance(r, 1);
  assert.equal(r.t, 0);
  assert.equal(r.x, 0);
});
test("playable to finish at 30 and 60 fps", () => {
  for (const fps of [30, 60]) {
    const r = startRun();
    for (let i = 0; i < 46 * fps; i++) {
      const next = r.objects.find((o) => !o.done && o.kind === "light");
      if (next) r.target = next.lane;
      advance(r, 1 / fps);
    }
    assert.equal(r.state, "end");
    assert.equal(r.lives, 3);
    assert.ok(r.t >= 45 && r.score > 400 && r.momentum.bursts > 0);
  }
});
