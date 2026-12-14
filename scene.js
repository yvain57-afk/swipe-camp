let scheduled = 0;
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
let cn = navigator.language?.startsWith("zh") ?? true;
const t = (zh, en) => (cn ? zh : en);
let best = 0;
const recordKey = "aprilcat.swipeCamp.best.v1";
try {
  best = Number(localStorage.getItem(recordKey)) || 0;
} catch {}
function showRecord() {
  $("record").hidden = best <= 0;
  $("record").textContent = t("本机最佳 · ", "Best here · ") + best;
}
function intro() {
  document.documentElement.lang = t("zh-CN", "en");
  $("lang").textContent = t("EN", "中文");
  $("pause").textContent = t("暂停", "Pause");
  canvas.setAttribute(
    "aria-label",
    t(
      "拖动或用方向键左右移动，收集灯笼，避开石块",
      "Drag or use arrow keys to collect lanterns and avoid rocks",
    ),
  );
  panel(
    t("灯火归营", "Swipe Camp"),
    t(
      "左右拖动或按方向键，提灯避石。\n集齐六盏灯，金光护身。坚持 45 秒回营。",
      "Drag or use ← →. Grab lanterns, dodge rocks.\nSix lights give a shield. Reach camp in 45s.",
    ),
    t("出发", "Start"),
  );
  showRecord();
  draw();
}
$("lang").onclick = () => {
  cn = !cn;
  intro();
};
ctx.scale(2, 2);
const { sin, cos, PI } = Math;
function disc(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, PI * 2);
  ctx.fill();
}
function poly(c, ...points) {
  ctx.fillStyle = c;
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2)
    ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}
function glow(x, y, r) {
  let g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, "#ffcb6a88");
  g.addColorStop(1, "#ffb84500");
  disc(x, y, r, r, g);
}
function light(x, y, k) {
  glow(x, y, 45 * k);
  disc(x, y + 15 * k, 1.3 * k, 6 * k, "#ff9156");
  disc(x, y, 11 * k, 14 * k, "#f96b36");
  disc(x, y, 7 * k, 13 * k, "#ffb443");
  disc(x, y, 3 * k, 12 * k, "#fff1a2");
  for (let dy of [-13, 13]) disc(x, y + dy * k, 7 * k, 2 * k, "#8c392e");
}
function tree(x, y, k) {
  for (let i = 0; i < 3; i++) {
    let w = (24 - i * 5) * k,
      b = y - i * 18 * k;
    poly("#0c3032", x - w, b, x, b - 42 * k, x + w, b);
  }
}
let r = startRun(),
  last = 0,
  drag = null,
  keys = new Set();
r.state = "intro";
const sky = ctx.createLinearGradient(0, 0, 0, 380);
sky.addColorStop(0, "#0e2634");
sky.addColorStop(0.65, "#46787a");
sky.addColorStop(1, "#fab16a");
function draw() {
  const v = momentumView(r.momentum, r.t);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 420, 720);
  for (let i = 0; i < 67; i++)
    disc(
      (i * 83) % 419,
      20 + ((i * 61) % 206),
      0.4 + (i % 3) * 0.25,
      0.8,
      "#ffedbd99",
    );
  glow(288, 158, 105);
  disc(288, 158, 46, 46, "#ffe1a0");
  for (let j = 0; j < 3; j++) {
    for (let i = -1; i <= 8; i++) {
      const x = i * 66 + j * 22,
        y = 182 + 40 * j + sin(i * 11 + j * 2) * 43;
      poly(
        ["#436367", "#2b5358", "#183e45"][j],
        x - 110,
        360,
        x - 44,
        y + 38,
        x - 24,
        y + 32,
        x,
        y,
        x + 58,
        y + 60,
        x + 120,
        360,
      );
    }
  }
  for (let i = 0; i < 4; i++) {
    let x = 55 + 102 * i;
    tree(x, 330, 1.4);
    tree(x + 26, 340, 0.9);
  }
  for (let i = 0; i < 3; i++) {
    let y = 292 - i * 26,
      w = 60 - i * 11;
    poly(
      "#122d33",
      210 - w,
      y,
      210 - w + 20,
      y - 4,
      210,
      y - 27,
      210 + w - 20,
      y - 4,
      210 + w,
      y,
      210 + w - 7,
      y + 5,
      210 - w + 7,
      y + 5,
    );
    ctx.fillStyle = "#152e31";
    ctx.fillRect(210 - w * 0.54, y, w * 1.08, 42);
    for (let k = -1; k <= 1; k++) disc(210 + k * 17, y + 11, 3, 6, "#ffc171");
  }
  ctx.fillStyle = "#0b2930";
  ctx.fillRect(0, 323, 420, 397);
  poly("#285052", 186, 323, 234, 323, 515, 720, -95, 720);
  for (let side of [-1, 1]) {
    poly(
      "#be9152",
      210 + side * 23,
      323,
      210 + side * 24,
      323,
      210 + side * 300,
      720,
      210 + side * 293,
      720,
    );
    for (let i = 0; i < 8; i++) {
      let z = (((i + r.t * 0.95) % 8) / 8) ** 2,
        x = 210 + side * (31 + z * 254),
        y = 325 + z * 305;
      tree(x + side * 24, y, 0.4 + z * 1.3);
      if (i % 2 === 0) light(x, y, 0.35 + z * 0.75);
    }
  }
  for (let i = 0; i < 13; i++) {
    let z = (((i + r.t * 2) % 13) / 13) ** 2,
      y = 324 + 390 * z;
    disc(210, y, 22 + z * 250, 1, "#09232a42");
  }
  for (let o of r.objects) {
    const z = o.y ** 1.6,
      k = 0.35 + 0.88 * z,
      x = 210 + o.lane * (30 + 180 * z),
      y = 325 + 268 * z;
    disc(x, y + 6 * k, 18 * k, 5 * k, "#0e2d32");
    if (o.kind === "light") light(x, y - 12 * k, k);
    else {
      poly(
        "#132730",
        x - 19 * k,
        y + 6 * k,
        x - 12 * k,
        y - 18 * k,
        x + 6 * k,
        y - 25 * k,
        x + 20 * k,
        y + 4 * k,
        x,
        y + 9 * k,
      );
      poly(
        "#a5a7a2",
        x - 12 * k,
        y - 18 * k,
        x + 6 * k,
        y - 25 * k,
        x + 16 * k,
        y - 5 * k,
        x + 3 * k,
        y - 12 * k,
      );
    }
  }
  let x = 210 + r.x * 210,
    y = 593 + 2 * sin(r.t * 15);
  if (r.state === "intro") {
    x = 210;
    y = 448;
    light(160, 414, 0.85);
    light(260, 414, 0.85);
  }
  disc(x, y + 6, 24, 6, "#112831");
  if (v.active) {
    glow(x, y - 18, 70);
    ctx.strokeStyle = "#ffcd57";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 18, 36, 0, 2 * PI);
    ctx.stroke();
  }
  for (let s of [-1, 1])
    disc(x + s * 7, y + sin(r.t * 20) * s * 3, 4, 8, "#092329");
  poly("#cd4430", x - 10, y - 30, x + 10, y - 30, x + 20, y, x - 17, y - 2);
  poly(
    "#ff9b42",
    x - 8,
    y - 28,
    x - 32,
    y - 19 + 5 * sin(r.t * 13),
    x - 24,
    y - 16,
    x,
    y - 24,
  );
  disc(x, y - 33, 13, 12, "#192731");
  poly("#c9894e", x - 24, y - 34, x, y - 51, x + 24, y - 34);
  disc(x, y - 34, 24, 3, "#ffd684");
  if (r.flash > r.t) {
    ctx.fillStyle = "#ff664332";
    ctx.fillRect(0, 0, 420, 720);
  }
  if (r.state === "play") {
    ctx.fillStyle = "#092029aa";
    ctx.fillRect(0, 648, 420, 72);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i < v.charge / 2 || v.active ? "#ffcb61" : "#517375";
      ctx.fillRect(33 + 60 * i, 666, 53, 5);
    }
    ctx.fillStyle = "#ffe2a6";
    ctx.textAlign = "center";
    ctx.font = "bold 15px system-ui";
    ctx.fillText(
      v.active
        ? t("护身 · ", "Shield · ") + v.remaining.toFixed(1) + t(" 秒", "s")
        : t("点亮六盏灯获得护身", "Collect six lanterns for a shield"),
      210,
      699,
    );
  }
  $("score").textContent =
    r.state === "intro"
      ? t("夜行 · 壹", "NIGHT 01")
      : "♥".repeat(r.lives) + "  " + r.score + t(" 分", " pts");
  $("time").textContent =
    r.state === "intro" ? "" : Math.max(0, Math.ceil(45 - r.t)) + t(" 秒", "s");
}
function panel(title, help, button) {
  $("title").textContent = title;
  $("help").textContent = help;
  $("go").textContent = button;
  $("panel").hidden = false;
  $("pause").hidden = true;
  keys.clear();
  drag = null;
}
function pauseRun() {
  if (r.state === "play") {
    cancelAnimationFrame(scheduled);
    r.state = "pause";
    panel(
      t("歇脚", "Paused"),
      t("行程已暂停，护身时间也会保留。", "Your shield timer is paused too."),
      t("继续", "Resume"),
    );
  }
}
$("pause").onclick = pauseRun;
$("go").onclick = () => {
  if (r.state !== "pause") r = startRun();
  r.state = "play";
  $("lang").hidden = true;
  $("record").hidden = true;
  $("panel").hidden = true;
  $("pause").hidden = false;
  last = performance.now();
  scheduled = requestAnimationFrame(frame);
};
function frame(timestamp) {
  if (r.state !== "play") return;
  let dt = Math.min(0.06, Math.max(0, (timestamp - last) / 1000));
  last = timestamp;
  const dir = Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
  if (dir) r.target = dragTarget(r.x, r.target, dir * dt * 1.9);
  advance(r, dt);
  draw();
  if (r.state === "end") {
    if (r.score > best) {
      best = r.score;
      try {
        localStorage.setItem(recordKey, String(best));
      } catch {}
    }
    showRecord();
    panel(
      r.lives ? t("平安归营", "Home safe") : t("夜路未尽", "Try again"),
      t(
        `带回 ${r.lanterns} 盏灯 · ${r.score} 分 · 护身 ${r.momentum.bursts} 次`,
        `${r.lanterns} lanterns · ${r.score} pts · ${r.momentum.bursts} shields`,
      ),
      t("再走一程", "Play again"),
    );
    return;
  }
  scheduled = requestAnimationFrame(frame);
}
canvas.onpointerdown = (e) => {
  if (r.state === "play" && e.isPrimary) {
    drag = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  }
};
canvas.onpointermove = (e) => {
  if (drag !== null && e.isPrimary) {
    r.target = dragTarget(
      r.x,
      r.target,
      ((e.clientX - drag) * 2) / canvas.clientWidth,
    );
    drag = e.clientX;
  }
};
canvas.onlostpointercapture = () => (drag = null);
window.onkeydown = (e) => {
  if (e.key === "Escape") pauseRun();
  if (r.state === "play" && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    keys.add(e.key);
    e.preventDefault();
  }
};
window.onkeyup = (e) => keys.delete(e.key);
window.onblur = pauseRun;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseRun();
});
intro();
