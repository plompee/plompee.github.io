// Runs usedto inside Python in the browser, away from the page, so a long search never freezes it.
let ready;

async function start({ base, files }) {
  const { loadPyodide } = await import(base + "pyodide.mjs");
  const python = await loadPyodide({ indexURL: base });
  python.FS.mkdirTree("/app/usedto");
  for (const [name, text] of Object.entries(files)) python.FS.writeFile(`/app/usedto/${name}`, text);
  python.runPython("import sys, json; sys.path.insert(0, '/app'); from usedto.playground import compare_sources");
  return python;
}

onmessage = async ({ data }) => {
  try {
    ready ??= start(data);
    const python = await ready;
    postMessage({ stage: "searching" });
    python.globals.set("old_source", data.old);
    python.globals.set("new_source", data.new);
    postMessage({ found: JSON.parse(python.runPython("json.dumps(compare_sources(old_source, new_source, 3))")) });
  } catch (error) {
    ready = undefined;
    postMessage({ failed: String(error.message || error) });
  }
};
