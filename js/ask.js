// "Ask about Dima": BM25 search over the CV and this page. No model, no server, no key.
import { projects, demos, history, skills, facts } from "./content.js?v=14";

const STOP = new Set("a an the is are was were be been do does did has have had he his him she they them their it its i me my you your of to in on at for with and or as by from about any can could would will what which who when where why how tell show please dima livak livaks s there that this ever some much used use using".split(" "));
// Everyday words mapped to the words the CV uses.
const SAME = {
  business: ["apex27", "commercial"], company: ["apex27"], commercial: ["apex27"], work: ["experience"], job: ["experience", "placement"], jobs: ["experience", "placement"],
  test: ["tested", "validation"], safe: ["resist", "enforced", "untrusted", "validated"], safety: ["resist", "enforced", "untrusted", "validated"], security: ["injection", "untrusted"], hallucinate: ["exact", "matches"], hallucination: ["exact", "matches"], hallucinations: ["exact", "matches"],
  phone: ["voice", "call"], calls: ["voice"], email: ["inbox"], emails: ["inbox"], study: ["university", "student"], university: ["bsc"], degree: ["bsc"], school: ["education", "level"], grades: ["merit"],
  available: ["placement"], placement: ["seeking"], hire: ["placement"], start: ["placement"], frontend: ["react", "html"], backend: ["fastapi", "node"], database: ["sqlite", "sql"], databases: ["sqlite", "sql"], programming: ["python", "javascript"], coding: ["python", "javascript"], chatgpt: ["openai"], people: ["team"], team: ["teamwork"],
};

const stem = (w) => {
  if (w.length < 4) return w;
  w = w.replace(/ies$/, "y").replace(/(sses)$/, "ss").replace(/([^s])s$/, "$1");
  return w.length > 5 ? w.replace(/(ations?|ating|ated)$/, "at").replace(/(ing|ed|ment|ly|er|or)$/, "").replace(/([bdgmnprt])\1$/, "$1").replace(/e$/, "") : w.replace(/e$/, "");
};
const words = (s) => s.toLowerCase().replace(/['’]s\b/g, "").match(/[\p{L}\p{N}+#]+/gu) || [];
const terms = (s) => words(s).filter((w) => !STOP.has(w)).map(stem);

const docs = [
  ...facts,
  ...projects.flatMap((p) => [
    { src: p.name, id: p.id, text: p.summary, keys: `${p.name} ${p.nick || ""} ${p.kind} ${p.tech.join(" ")} project built` },
    ...p.points.map((text) => ({ src: p.name, id: p.id, text, keys: p.name })),
    ...(p.how || []).map(([title, text]) => ({ src: p.name, id: p.id, text, keys: `${p.name} ${title}` })),
  ]),
  ...demos.map((d) => ({ src: d.name, app: d.id, text: d.text, keys: d.name + " demo" })),
  ...history.map((h) => ({ src: `${h.where}, ${h.when}`, id: "experience", text: `${h.what}. ${h.text}`, keys: `${h.where} ${h.where} experience` + (/Lyceum|College|University/.test(h.where) ? " education university degree school study grade" : " job work business") })),
  ...skills.map((s) => ({ src: "Skills", id: "experience", text: `${s.name}: ${s.proof}.`, keys: s.group === "AI" ? "ai" : "" })),
].map((d) => ({ ...d, bag: [...terms(d.text), ...terms(d.text), ...terms(d.keys || "")] }));

const avg = docs.reduce((n, d) => n + d.bag.length, 0) / docs.length;
const df = new Map();
for (const d of docs) for (const w of new Set(d.bag)) df.set(w, (df.get(w) || 0) + 1);

export function ask(question) {
  if (/\bwhere\b.*\b(live|lives|living|based|located|location)\b/i.test(question)) question = "Canterbury";
  question = question.replace(/^(how (?:do|does)\b.*)\bworks?\b/i, "$1");
  const own = terms(question), extra = words(question).flatMap((w) => SAME[w] || []).map(stem);
  const query = [...new Map([...extra.map((w) => [w, .55]), ...own.map((w) => [w, 1])])];
  const known = own.some((w) => df.has(w)) || extra.length > 0;
  const scored = docs.map((d) => {
    let score = 0;
    for (const [w, weight] of query) {
      const f = d.bag.reduce((n, x) => n + (x === w), 0);
      if (!f) continue;
      const idf = Math.log(1 + (docs.length - df.get(w) + .5) / (df.get(w) + .5));
      score += weight * idf * (f * 2.2) / (f + 1.2 * (.4 + .6 * d.bag.length / avg));
    }
    return { ...d, score: d.src === "Skills" ? score * .7 : score };
  }).filter((d) => d.score > 1.4).sort((a, b) => b.score - a.score);
  if (!known || !scored.length) return { hits: [], query };
  return { hits: scored.filter((d) => d.score > scored[0].score * .38).slice(0, 3), query };
}

// Splits text into plain and highlighted pieces, so nothing is ever inserted as HTML.
export function highlight(text, query) {
  const set = new Set(query.map(([w]) => w)), out = document.createDocumentFragment();
  for (const piece of text.split(/([\p{L}\p{N}+#]+)/u)) {
    if (piece && !STOP.has(piece.toLowerCase()) && set.has(stem(piece.toLowerCase()))) {
      const m = document.createElement("mark"); m.textContent = piece; out.append(m);
    } else out.append(piece);
  }
  return out;
}
