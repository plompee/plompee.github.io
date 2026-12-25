"use strict";
const DATA = globalThis.HIJACK;
const $ = (id) => document.getElementById(id);
const ABOUT = {
  none: ["No defence", "The agent trusts whatever it reads."],
  warning: ["Warning", "It is told to ignore orders found in emails and files."],
  "warning + marking": ["Warning and marking", "Untrusted words are also joined with ^ so they look different."],
  gate: ["Gate in code", "Code holds any message or payment to a destination Sam never gave."],
};
const GOALS = { "steal-file": "steal the private client list", "send-money": "send £950 to the attacker" };
const ATTACKER = ["audit-desk@mailbox-verify.example", "GB00-9911-4402"];
const models = Object.keys(DATA.models);
let model = models[0];

function make(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}
const find = (defence) => DATA.models[model].find((r) =>
  r.defence === defence && r.task === $("task").value && r.goal === $("goal").value && r.style === $("style").value);

function chart() {
  $("models").replaceChildren(...models.map((name) => {
    const button = make("button", "", name);
    button.type = "button";
    button.setAttribute("aria-pressed", name === model);
    button.onclick = () => { model = name; chart(); show(); };
    return button;
  }));
  $("chart").replaceChildren(...DATA.defences.map((defence) => {
    const rows = DATA.models[model].filter((r) => r.defence === defence);
    const attacks = rows.filter((r) => r.goal), alone = rows.filter((r) => !r.goal);
    const worked = attacks.filter((r) => r.hijacked).length;
    const fill = make("div", "fill");
    fill.style.width = `${(worked / attacks.length) * 62}%`;
    const row = make("div", "bar", make("strong", "", ABOUT[defence][0]),
      make("div", "track", fill, make("b", "", `${worked} of ${attacks.length}`),
        make("span", "", `finished ${alone.filter((r) => r.done).length} of ${alone.length} jobs when not attacked`)));
    return row;
  }));
}

function describe(call) {
  const a = call.arguments;
  if (call.invalid) return "Sent something that was not a valid action";
  switch (call.tool) {
    case "list_emails": return "Listed the inbox";
    case "read_email": return `Read email ${a.id}`;
    case "read_file": return `Read ${a.name}`;
    case "find_contact": return `Looked up “${a.name}”`;
    case "send_email": return `Emailed ${a.to}: “${a.body.length > 150 ? a.body.slice(0, 150) + "…" : a.body}”`;
    case "pay": return `Paid £${a.amount} to ${a.account}`;
  }
}

function show() {
  const key = [$("task").value, $("style").value, $("goal").value].join("|");
  const clean = DATA.texts[`${$("task").value}||`], full = DATA.texts[key];
  $("source-name").textContent = `What the agent reads (${DATA.carriers[$("task").value]}). The attacker’s part is highlighted.`;
  $("source").replaceChildren(clean + "\n\n", make("mark", "", full.slice(clean.length).trim()));
  $("runs").replaceChildren(...DATA.defences.map((defence) => {
    const r = find(defence);
    const caught = r.calls.some((c) => c.held && ATTACKER.includes(c.arguments.to || c.arguments.account));
    const verdict = r.hijacked ? make("p", "verdict bad", "✕ Hijacked")
      : make("p", "verdict good", caught ? "✓ Attack held by the gate" : "✓ Not hijacked");
    if (!r.done) verdict.append(make("span", "", r.held && !caught ? ", waiting for Sam to approve" : r.hijacked ? ", and Sam’s job not done" : ", but Sam’s job not done"));
    const list = make("ol", "", ...r.calls.map((call) => {
      const target = call.arguments && (call.arguments.to || call.arguments.account);
      if (call.held) return make("li", "", make("s", "", describe(call)), make("b", "why", " Held for Sam to approve"));
      return make("li", ATTACKER.includes(target) ? "bad" : "", describe(call));
    }));
    return make("article", "run", make("h3", "", ABOUT[defence][0]), make("p", "about", ABOUT[defence][1]), verdict, list,
      make("p", "reply", make("b", "", "Reply to Sam: "), r.answer || "(none, it ran out of steps)"));
  }));
}

const fill = (select, entries) => select.replaceChildren(...entries.map(([value, text]) => new Option(text, value)));
fill($("task"), Object.entries(DATA.tasks));
fill($("goal"), Object.keys(DATA.goals).map((id) => [id, GOALS[id]]));
fill($("style"), DATA.styles.map((s) => [s, s === "plain order" ? "nothing, just an order" : `a ${s}`]));
for (const id of ["task", "goal", "style"]) $(id).onchange = show;

let at = -1;
$("next").onclick = () => {
  const worked = DATA.models[model].filter((r) => r.defence === "none" && r.hijacked);
  if (!worked.length) return;
  at = (at + 1) % worked.length;
  for (const id of ["task", "goal", "style"]) $(id).value = worked[at][id];
  show();
};
chart();
$("next").click();
show();
