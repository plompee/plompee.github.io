(function () {
  "use strict";
  const { files, presets, pyodide } = window.USEDTO;
  const $ = (id) => document.getElementById(id);
  const base = new URLSearchParams(location.search).get("pyodide") === "local"
    ? new URL("pyodide/", location.href).href : pyodide;

  // ---------- marking the changed lines ----------

  function changedLines(a, b) {
    const same = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
      same[i][j] = a[i] === b[j] ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
    }
    const left = a.map(() => true), right = b.map(() => true);
    for (let i = 0, j = 0; i < a.length && j < b.length;) {
      if (a[i] === b[j]) left[i++] = right[j++] = false;
      else if (same[i + 1][j] >= same[i][j + 1]) i++;
      else j++;
    }
    return [left, right];
  }

  function mark() {
    const texts = ["old", "new"].map((id) => $(id).value.split("\n").slice(0, 600));
    changedLines(...texts).forEach((flags, side) => {
      const box = $(["old-marks", "new-marks"][side]);
      box.replaceChildren(...flags.map((on) => {
        const line = document.createElement("i");
        line.className = on ? "on" : "";
        return line;
      }));
    });
  }
  for (const id of ["old", "new"]) {
    $(id).addEventListener("input", () => {
      mark();
      for (const b of $("presets").children) b.setAttribute("aria-pressed", "false");
      $("results").replaceChildren();
      $("status").textContent = "";
    });
    $(id).addEventListener("scroll", () => ($(`${id}-marks`).style.transform = `translateY(${-$(id).scrollTop}px)`));
  }

  // ---------- results ----------

  function el(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children);
    return node;
  }

  // Text between backticks is code.
  const reason = (text) => text.split("`").map((part, i) => (i % 2 ? el("code", "", part) : part));

  function show(found) {
    const box = $("results");
    if (found.error) return box.replaceChildren(el("div", "result", el("h3", "", "This code does not run"), el("p", "", found.error)));
    if (!found.results.length) {
      return box.replaceChildren(el("div", "result", el("h3", "", "Nothing to compare"),
        el("p", "", "No function has the same name in both versions and different code.")));
    }
    box.replaceChildren(...found.results.map((r) => {
      const tries = `${r.tried.toLocaleString("en")} inputs tried.`;
      if (r.status === "same") {
        const ran = r.reached < r.changed_lines ? ` Only ${r.reached} of the ${r.changed_lines} changed lines ran.` : " Every changed line ran.";
        return el("div", "result", el("h3", "", `${r.name} still does the same`), el("p", "", `${tries}${ran} This is strong evidence, not a proof.`));
      }
      if (r.status === "untested") return el("div", "result", el("h3", "", `${r.name} could not be tested`), el("p", "", `Reason: ${r.note}.`));
      const many = r.examples.length > 1 ? `${r.examples.length} ways` : "one way";
      return el("div", "result", el("h3", "", `${r.name} behaves differently in ${many}`), ...r.examples.map((e) =>
        el("div", "example", el("div", "call", el("code", "", e.call)), el("dl", "",
          el("dt", "", "used to"), el("dd", "", el("code", "was", e.used_to)),
          el("dt", "", "now"), el("dd", "", el("code", "now", e.now)),
          ...(e.why ? [el("dt", "", "because"), el("dd", "why", ...reason(e.why))] : [])))));
    }));
  }

  // ---------- running ----------

  let worker, timer;
  function stop(message) {
    clearTimeout(timer);
    $("run").disabled = false;
    $("status").textContent = message;
  }

  $("run").addEventListener("click", () => {
    $("run").disabled = true;
    $("results").replaceChildren();
    if (!worker) {
      $("status").textContent = "Starting Python in your browser. The first time takes a few seconds.";
      worker = new Worker("worker.js", { type: "module" });
      worker.onmessage = ({ data }) => {
        if (data.stage) return ($("status").textContent = "Trying thousands of inputs…");
        if (data.failed) return stop(`Python could not start: ${data.failed.split("\n").at(-1)}. Check your connection and try again.`);
        stop("");
        show(data.found);
      };
      worker.onerror = () => {
        worker = null;
        stop("Python could not be loaded. Check your connection and try again.");
      };
    } else $("status").textContent = "Trying thousands of inputs…";
    clearTimeout(timer);
    timer = setTimeout(() => {
      worker?.terminate();
      worker = null;
      stop("This took too long and was stopped. Try a smaller piece of code.");
    }, 90000);
    worker.postMessage({ base, files, old: $("old").value, new: $("new").value });
  });

  // ---------- examples, with results worked out when the page was built ----------

  presets.forEach((preset, i) => {
    const button = el("button", "", preset.title);
    button.type = "button";
    button.addEventListener("click", () => {
      $("old").value = preset.old;
      $("new").value = preset.new;
      for (const b of $("presets").children) b.setAttribute("aria-pressed", b === button);
      mark();
      show(preset.found);
      $("status").textContent = "";
    });
    $("presets").append(button);
    if (!i) button.click();
  });
})();
