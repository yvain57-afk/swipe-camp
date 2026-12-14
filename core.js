"use strict";
const MOMENTUM = {
  threshold: 12,
  duration: 6,
  maxDuration: 8,
  comboWindow: 4,
  damage: 1.18,
  speed: 1.12,
};
function createMomentum() {
  return {
    charge: 0,
    until: 0,
    combo: 0,
    bestCombo: 0,
    lastKill: -999,
    kills: 0,
    bursts: 0,
    lastBossCharge: -999,
  };
}
function momentumView(m, now) {
  const remaining = Math.max(0, m.until - now),
    active = remaining > 0;
  return {
    active,
    remaining,
    charge: m.charge,
    combo: now - m.lastKill <= MOMENTUM.comboWindow ? m.combo : 0,
    bestCombo: m.bestCombo,
    kills: m.kills,
    bursts: m.bursts,
    damage: active ? MOMENTUM.damage : 1,
    speed: active ? MOMENTUM.speed : 1,
  };
}
function earnMomentum(m, event, now) {
  if (!Number.isFinite(now)) return false;
  if (event === "kill" || event === "officer") {
    m.combo = now - m.lastKill <= MOMENTUM.comboWindow ? m.combo + 1 : 1;
    m.lastKill = now;
    m.bestCombo = Math.max(m.bestCombo, m.combo);
    m.kills++;
  }
  if (event === "boss-hit") {
    if (now - m.lastBossCharge < 1) return false;
    m.lastBossCharge = now;
  }
  if (now < m.until) {
    if (event === "pickup")
      m.until = Math.min(now + MOMENTUM.maxDuration, m.until + 0.75);
    return false;
  }
  m.charge = Math.min(
    MOMENTUM.threshold,
    m.charge + (event === "officer" ? 4 : event === "pickup" ? 2 : 1),
  );
  if (m.charge < MOMENTUM.threshold) return false;
  m.charge = 0;
  m.until = now + MOMENTUM.duration;
  m.bursts++;
  return true;
}
function dragTarget(hero, target, delta) {
  if (![hero, target, delta].every(Number.isFinite)) return target;
  const origin = delta * (target - hero) < 0 ? hero : target;
  return Math.max(-0.68, Math.min(0.68, origin + delta));
}
// A lantern is worth two charge points. Obstacles subtract a life outside a burst.
function startRun() {
  return {
    x: 0,
    target: 0,
    t: 0,
    next: 0.4,
    step: 0,
    lives: 3,
    score: 0,
    lanterns: 0,
    objects: [],
    momentum: createMomentum(),
    state: "play",
    flash: 0,
  };
}
function advance(r, dt) {
  if (r.state !== "play") return;
  r.t += dt;
  const view = momentumView(r.momentum, r.t);
  const speed = dt * 2.25 * view.speed;
  r.x += Math.max(-speed, Math.min(speed, r.target - r.x));
  if (r.t >= r.next) {
    const lane = [0, -1, 0, 1, 1, 0, -1, 0, 1, 0, -1, 1, 0, -1, -1, 0, 1][
      r.step % 17
    ];
    r.objects.push({ lane: lane * 0.57, y: 0, kind: "light" });
    if (r.step > 1)
      r.objects.push({
        lane: (lane === 0 ? (r.step % 2 ? 1 : -1) : 0) * 0.57,
        y: 0,
        kind: "rock",
      });
    r.next += Math.max(0.58, 1.05 - r.t * 0.012);
    r.step++;
  }
  for (const o of r.objects) {
    o.y += dt * (0.42 + r.t * 0.004);
    if (o.y >= 1 && !o.done) {
      o.done = true;
      if (Math.abs(o.lane - r.x) < 0.265) {
        if (o.kind === "light") {
          r.score += view.active ? 20 : 10;
          r.lanterns++;
          earnMomentum(r.momentum, "pickup", r.t);
        } else if (!view.active) {
          r.lives--;
          r.flash = r.t + 0.25;
        }
      }
    }
  }
  r.objects = r.objects.filter(
    (o) => o.y < 1.15 && (!o.done || Math.abs(o.lane - r.x) >= 0.265),
  );
  if (!r.lives || r.t >= 45) r.state = "end";
}
if (typeof module !== "undefined")
  module.exports = {
    createMomentum,
    earnMomentum,
    momentumView,
    dragTarget,
    startRun,
    advance,
  };
