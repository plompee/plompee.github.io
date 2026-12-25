"use strict";
const { LETTERS, encode, load, run } = globalThis.Glassbox;
const SAVED = globalThis.GLASSBOX_WEIGHTS;
const $ = (id) => document.getElementById(id);
const SVG = "http://www.w3.org/2000/svg";

const state = { layers: 2, text: "hkzrcneioshkzrcne", selected: 17, keep: null, stepIndex: 0 };
const steps = Object.keys(SAVED[2].checkpoints).map(Number);
state.stepIndex = steps.length - 1;
let model, result;

const allOn = () => Array.from({ length: state.layers }, () => [true, true, true, true]);
const randomLetters = (n) => Array.from({ length: n }, () => LETTERS[Math.floor(Math.random() * 26)]).join("");
const percent = (v) => `${Math.round(v * 100)}%`;

function el(name, attributes = {}, parent, text) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  if (parent) parent.append(node);
  return node;
}

// Fixed test sequences: random letters followed by the same letters again.
const HALF = 20;
const TEST = (() => {
  let seed = 7;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  return Array.from({ length: 40 }, () => {
    const half = Array.from({ length: HALF }, () => LETTERS[Math.floor(next() * 26)]).join("");
    return encode(half + half);
  });
})();

function measure() {
  let right = 0, total = 0;
  const previous = allOn().map((row) => row.map(() => 0));
  const induction = allOn().map((row) => row.map(() => 0));
  for (const tokens of TEST) {
    const { probabilities, patterns } = run(model, tokens, state.keep);
    for (let i = HALF + 1; i < 2 * HALF; i++) {
      const p = probabilities[i];
      if (p.indexOf(Math.max(...p)) === tokens[i + 1]) right++;
      patterns.forEach((layer, l) => layer.forEach((head, h) => {
        previous[l][h] += head[i][i - 1];
        induction[l][h] += head[i][i - HALF + 1];
      }));
      total++;
    }
  }
  const share = (table) => table.map((row) => row.map((v) => v / total));
  return { accuracy: right / total, previous: share(previous), induction: share(induction) };
}

function drawStrip() {
  const svg = $("strip");
  svg.replaceChildren();
  const tokens = encode(state.text);
  const n = tokens.length;
  const room = $("scroller").clientWidth;
  const cell = Math.max(17, Math.min(46, Math.floor(room / n)));
  const gap = 3, tile = cell - gap, top = 190;
  const width = cell * n, height = top + tile * 2 + 52;
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  const x = (i) => i * cell + cell / 2;

  const to = state.selected;
  result.patterns.forEach((layer, l) => layer.forEach((head, h) => {
    if (!state.keep[l][h]) return;
    head[to].forEach((weight, from) => {
      if (weight < 0.06) return;
      const span = (x(to) - x(from)) / 2;
      const rise = Math.min(top - 14, 26 + span * 0.85) - (l ? 0 : 9);
      const d = from === to
        ? `M${x(to) - 5} ${top - 3} c-12 -26 22 -26 10 0`
        : `M${x(to)} ${top - 3} C${x(to)} ${top - rise * 1.3} ${x(from)} ${top - rise * 1.3} ${x(from)} ${top - 3}`;
      const path = el("path", { d, stroke: `var(--l${l + 1})`, "stroke-width": 1 + weight * 8, opacity: 0.35 + weight * 0.6 }, svg);
      el("title", {}, path, `Layer ${l + 1}, head ${h + 1}: ${percent(weight)} of its attention`);
    });
  }));

  tokens.forEach((token, i) => {
    const group = el("g", { class: "letter" + (i === to ? " on" : ""), tabindex: 0, role: "button", "data-i": i,
      "aria-label": i ? `Letter ${i}, ${LETTERS[token]}` : "Start of text" }, svg);
    el("rect", { class: "top", x: i * cell + gap / 2, y: top, width: tile, height: tile, rx: 5 }, group);
    el("text", { class: "top", x: x(i), y: top + tile / 2 + cell * 0.16, "font-size": cell * 0.5 }, group, i ? LETTERS[token] : "›");
    const p = result.probabilities[i];
    const best = p.indexOf(Math.max(...p));
    const right = i + 1 < n && tokens[i + 1] === best;
    const y = top + tile + 26;
    el("rect", { class: right ? "right" : "guess", x: i * cell + gap / 2 + 0.5, y, width: tile - 1, height: tile, rx: 5 }, group);
    el("text", { class: right ? "right" : "", x: x(i), y: y + tile / 2 + cell * 0.16, "font-size": cell * 0.5,
      opacity: right ? 1 : 0.25 + 0.75 * p[best] }, group, LETTERS[best] || "›");
  });
  const scroller = $("scroller");
  scroller.scrollLeft = x(to) - scroller.clientWidth + cell;
  el("text", { class: "row", x: 2, y: top + tile + 19 }, svg, "Model’s guess for the next letter (filled = right)");
}

function drawReading() {
  const i = state.selected;
  const p = result.probabilities[i];
  const order = p.map((v, k) => [v, LETTERS[k] || "start"]).sort((a, b) => b[0] - a[0]);
  const box = $("reading");
  box.replaceChildren();
  const bold = (text) => { const b = document.createElement("b"); b.textContent = text; return b; };
  let strongest = { weight: 0 };
  result.patterns.forEach((layer, l) => layer.forEach((head, h) => head[i].forEach((weight, from) => {
    if (state.keep[l][h] && weight > strongest.weight) strongest = { weight, from, l, h };
  })));
  const sure = order[0][0];
  box.append(i ? "After " : "At the start", i ? bold(state.text[i - 1]) : "", " the model expects ", bold(order[0][1]),
    ` (${percent(sure)} sure${sure < 0.15 ? ", so it is guessing" : ""}).`);
  if (strongest.weight > 0.3 && i) {
    box.append(` Its strongest look goes from layer ${strongest.l + 1}, head ${strongest.h + 1} to `);
    if (strongest.from) box.append("the ", bold(state.text[strongest.from - 1]), ` at position ${strongest.from}.`);
    else box.append("the start marker.");
  }
}

function drawHeads(scores) {
  const box = $("heads");
  const focused = document.activeElement?.dataset?.head;
  box.replaceChildren();
  state.keep.forEach((row, l) => {
    const layer = document.createElement("div");
    layer.className = "layer";
    layer.style.setProperty("--c", `var(--l${l + 1})`);
    layer.innerHTML = `<h3>Layer ${l + 1}</h3>`;
    row.forEach((on, h) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "head";
      button.dataset.head = `${l},${h}`;
      button.setAttribute("role", "switch");
      button.setAttribute("aria-checked", on);
      const p = scores.previous[l][h], r = scores.induction[l][h];
      const job = !on ? "Off"
        : r >= 0.25 && r >= p ? `Looks after the earlier copy (${percent(r)})`
        : p >= 0.15 ? `Looks one letter back (${percent(p)})`
        : "No clear job";
      button.innerHTML = `<span class="switch"></span><span>Head ${h + 1}</span><span class="job">${job}</span>`;
      button.onclick = () => { state.keep[l][h] = !state.keep[l][h]; update(); };
      layer.append(button);
    });
    box.append(layer);
  });
  if (focused) box.querySelector(`[data-head="${focused}"]`)?.focus();
  $("heads-note").textContent = "The percentages show how much of its attention a head spends there, measured on 40 random repeats.";
}

function drawCurve() {
  const svg = $("curve");
  svg.replaceChildren();
  const history = SAVED[state.layers].history;
  const last = steps[steps.length - 1];
  // Equal spacing per checkpoint, so the slider thumb and the marker line up.
  const place = (step) => {
    let k = steps.findIndex((s) => s >= step);
    if (k <= 0) return 0;
    return (k - 1 + (step - steps[k - 1]) / (steps[k] - steps[k - 1])) / (steps.length - 1);
  };
  const x = (step) => 8 + place(step) * 404, y = (v) => 150 - v * 135;
  for (const v of [0, 0.5, 1]) {
    el("line", { x1: 8, x2: 412, y1: y(v), y2: y(v), stroke: "var(--line)" }, svg);
    el("text", v ? { x: 8, y: y(v) - 4 } : { x: 412, y: y(v) - 4, "text-anchor": "end" }, svg, percent(v));
  }
  const line = (points, more) => el("polyline", { points: points.map(([s, v]) => `${x(s)},${y(v)}`).join(" "), fill: "none", "stroke-width": 2, "stroke-linejoin": "round", ...more }, svg);
  line(history.filter(([s]) => s <= last), { stroke: "var(--ink)" });
  const step = steps[state.stepIndex];
  const value = history.find(([s]) => s === step)[1];
  el("line", { x1: x(step), x2: x(step), y1: y(0), y2: y(1), stroke: "var(--soft)", "stroke-dasharray": "3 3" }, svg);
  el("circle", { cx: x(step), cy: y(value), r: 6, fill: "var(--ink)", stroke: "var(--page)", "stroke-width": 2 }, svg);
  $("step-note").textContent = `After ${step.toLocaleString("en-GB")} of ${last.toLocaleString("en-GB")} training steps, with every head on, it copied ${percent(value)} of letters in a harder test, where repeats have random lengths. Early steps are stretched so you can see the jump.`;
}

function update() {
  result = run(model, encode(state.text), state.keep);
  drawStrip();
  drawReading();
  const scores = measure();
  drawHeads(scores);
  $("score").textContent = percent(scores.accuracy);
  const off = state.keep.flat().filter((on) => !on).length;
  $("score-note").textContent = off ? `with ${off} ${off === 1 ? "head" : "heads"} off. Guessing would get 4%.` : "with every head on. Guessing would get 4%.";
}

function reload() {
  model = load(SAVED[state.layers], steps[state.stepIndex]);
  $("layer2-off").hidden = state.layers === 1;
  drawCurve();
  update();
}

function setText(text) {
  state.text = text;
  state.selected = text.length;
  update();
}

$("text").value = state.text;
$("text").oninput = (event) => {
  const clean = event.target.value.toLowerCase().replace(/[^a-z]/g, "");
  if (clean !== event.target.value) event.target.value = clean;
  setText(clean);
};
$("shuffle").onclick = () => {
  const part = randomLetters(12);
  $("text").value = part + part.slice(0, 9);
  setText($("text").value);
};
$("strip").addEventListener("click", (event) => {
  const letter = event.target.closest(".letter");
  if (letter) { state.selected = Number(letter.dataset.i); update(); }
});
$("strip").addEventListener("keydown", (event) => {
  const letter = event.target.closest(".letter");
  if (!letter || !["Enter", " ", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key] || 0;
  state.selected = Math.max(0, Math.min(state.text.length, Number(letter.dataset.i) + move));
  update();
  $("strip").querySelector(`[data-i="${state.selected}"]`).focus();
});
$("all-on").onclick = () => { state.keep = allOn(); update(); };
for (const l of [0, 1])
  $(`layer${l + 1}-off`).onclick = () => { state.keep = allOn(); state.keep[l].fill(false); update(); };
$("step").max = steps.length - 1;
$("step").value = state.stepIndex;
$("step").oninput = (event) => { state.stepIndex = Number(event.target.value); reload(); };
document.querySelectorAll('[name="layers"]').forEach((radio) => {
  radio.onchange = () => { state.layers = Number(radio.value); state.keep = allOn(); reload(); };
});
let resizing;
addEventListener("resize", () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(drawStrip); });

state.keep = allOn();
reload();
