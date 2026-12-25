/* The same transformer as glassbox/model.py, in plain JavaScript with no
   libraries. tests/test_parity.py checks that both give the same answers. */
(function (root) {
  "use strict";

  const LETTERS = "abcdefghijklmnopqrstuvwxyz";
  const BOS = LETTERS.length;

  const encode = (text) => [BOS, ...[...text].map((c) => LETTERS.indexOf(c))];

  // Weights are stored as 16-bit floats to keep the page small.
  function float16(h) {
    const sign = h & 0x8000 ? -1 : 1;
    const exponent = (h >> 10) & 31;
    const fraction = h & 1023;
    if (exponent === 0) return sign * 2 ** -14 * (fraction / 1024);
    if (exponent === 31) return fraction ? NaN : sign * Infinity;
    return sign * 2 ** (exponent - 15) * (1 + fraction / 1024);
  }

  function load(saved, step) {
    const bytes = Uint8Array.from(atob(saved.checkpoints[step]), (c) => c.charCodeAt(0));
    const view = new DataView(bytes.buffer);
    const weights = {};
    let at = 0;
    for (const [name, shape] of saved.shapes) {
      const size = shape.reduce((a, b) => a * b, 1);
      const w = new Float32Array(size);
      for (let i = 0; i < size; i++) w[i] = float16(view.getUint16(2 * (at + i), true));
      weights[name] = w;
      at += size;
    }
    return { config: saved.config, weights };
  }

  // x is (rows, inputs), w is (outputs, inputs): returns x times w transposed.
  function linear(x, w, rows, inputs, outputs) {
    const y = new Float32Array(rows * outputs);
    for (let r = 0; r < rows; r++)
      for (let o = 0; o < outputs; o++) {
        let sum = 0;
        for (let i = 0; i < inputs; i++) sum += x[r * inputs + i] * w[o * inputs + i];
        y[r * outputs + o] = sum;
      }
    return y;
  }

  function layerNorm(x, gain, bias, rows, width) {
    const y = new Float32Array(x.length);
    for (let r = 0; r < rows; r++) {
      let mean = 0, variance = 0;
      for (let i = 0; i < width; i++) mean += x[r * width + i] / width;
      for (let i = 0; i < width; i++) variance += (x[r * width + i] - mean) ** 2 / width;
      const scale = 1 / Math.sqrt(variance + 1e-5);
      for (let i = 0; i < width; i++)
        y[r * width + i] = (x[r * width + i] - mean) * scale * gain[i] + bias[i];
    }
    return y;
  }

  function softmax(values) {
    const top = Math.max(...values);
    const e = values.map((v) => Math.exp(v - top));
    const total = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / total);
  }

  /* tokens: array of ids. keep[layer][head]: false switches a head off.
     Returns, for every position, the probability of each next letter, and
     patterns[layer][head][to][from]. */
  function run(model, tokens, keep) {
    const { width, heads, layers, vocab } = model.config;
    const w = model.weights;
    const n = tokens.length;
    const size = width / heads;
    let x = new Float32Array(n * width);
    const position = w["position.weight"];
    for (let t = 0; t < n; t++)
      for (let i = 0; i < width; i++) x[t * width + i] = w["token.weight"][tokens[t] * width + i];

    const patterns = [];
    for (let l = 0; l < layers; l++) {
      const p = `layers.${l}.`;
      const values = layerNorm(x, w[p + "norm.weight"], w[p + "norm.bias"], n, width);
      const placed = values.map((v, i) => v + position[i]);
      const q = linear(placed, w[p + "attention.q.weight"], n, width, width);
      const k = linear(placed, w[p + "attention.k.weight"], n, width, width);
      const v = linear(values, w[p + "attention.v.weight"], n, width, width);
      const mixed = new Float32Array(n * width);
      patterns.push([]);
      for (let h = 0; h < heads; h++) {
        const rows = [];
        for (let to = 0; to < n; to++) {
          const scores = [];
          for (let from = 0; from <= to; from++) {
            let dot = 0;
            for (let i = h * size; i < (h + 1) * size; i++) dot += q[to * width + i] * k[from * width + i];
            scores.push(dot / Math.sqrt(size));
          }
          const attention = softmax(scores);
          rows.push(attention);
          if (keep && !keep[l][h]) continue;
          for (let from = 0; from <= to; from++)
            for (let i = h * size; i < (h + 1) * size; i++)
              mixed[to * width + i] += attention[from] * v[from * width + i];
        }
        patterns[l].push(rows);
      }
      const out = linear(mixed, w[p + "attention.out.weight"], n, width, width);
      x = x.map((value, i) => value + out[i]);
    }
    const last = layerNorm(x, w["norm.weight"], w["norm.bias"], n, width);
    const logits = linear(last, w["unembed.weight"], n, width, vocab);
    const probabilities = [];
    for (let t = 0; t < n; t++) probabilities.push(softmax([...logits.slice(t * vocab, (t + 1) * vocab)]));
    return { probabilities, patterns };
  }

  root.Glassbox = { LETTERS, BOS, encode, load, run };
})(globalThis);
