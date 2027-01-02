# Dima Livak: portfolio

The site behind [plompee.github.io](https://plompee.github.io/). Plain HTML, CSS and JavaScript, with no frameworks and no build step.

The page is two blue circuit boards with gold contacts, which are also the colours of Ukraine. On the first, ten parts are wired together through a processor with my name on it, and every project lights up the parts it uses, step by step. The second is my path: scrolling carries the current from Ukraine to a socket that is still empty.

- **The boards**: built in code with Three.js (a trimmed copy in `js/vendor/three.js`, MIT licence next to it), so there are no 3D model files. `js/board.js` moves the camera, `js/diagram.js` is the project board, `js/path.js` is the path and `js/parts.js` holds the chips, copper and screens both use. `js/packets.js` moves the data between the parts and gives each part its own mechanism. Tap a chip to see which projects use it. Drawing stops when a board is out of sight, and the resolution drops if a phone can't keep up. Without WebGL the page still works.
- **Running code**: `js/live.js` has a quicksort that marks its own source as it runs, an A* search on a map you can edit, and a small network learning from scratch.
- **Type**: Sofia Sans and Sofia Sans Extra Condensed (OFL), with JetBrains Mono for code, served from `assets/fonts/`. The page's palette is at the top of `site.css`; the board's colours are in `js/parts.js`. With reduced motion turned on, everything holds still.
- **Ask about Dima**: BM25 search over the CV and the page, in `js/ask.js`. No model, server or API key. It quotes passages and says so when nothing matches. It also takes a few commands, in `js/main.js`: `help` lists them.
- **Job match**: compares a pasted advert with the CV, in `js/match.js`. Keyword matching that also lists what is missing. The advert never leaves the browser.
- **Talk to Jack**: a live voice call to the AI receptionist through Vapi, using a browser-safe public key restricted to this site.
- **Privacy**: `privacy.html` says what the site does with visitors' data. Update it when a service is added.
- **Installable**: `manifest.webmanifest` and `sw.js` let it run as an app on a Mac, Windows PC or phone, and open offline.

## Add a project

1. Copy one entry in the `projects` list in `js/content.js` and change the text.
2. Put an 800x500 picture at `assets/video/<media>.webp`, and optionally a video at `assets/video/<media>.mp4`. With a picture only, set `still: true`.
3. In `run`, list the parts of the board it uses, in order: part, what happens, the data that leaves it. The part names are in `js/diagram.js`.
4. If it runs in the browser, put it in `projects/<name>/` and set `demo` to its page. It then opens in a window.
5. If it has a website of its own, set `site` to its folder. usedto has one in `usedto/`; its live comparison shares the script in `projects/usedto/`, and `usedto/data.js` holds recorded results.

The page, the search, "Ask" and the job match read from that file.

After changing any CSS or JavaScript, replace `v=40` with the next number everywhere (`index.html`, `js/`, `sw.js`), including `dima-v40` in `sw.js`, so browsers never mix old and new files.

## Go back to a previous design

Older designs from December 2026 are kept as branches: `black-board` (black board, silver chip, Rubik), `motherboard` (the first board, a screen per project), `living` (a wall of running projects), `silk-purple` and `silk` (moving silk), `particles` (coloured dots), `wheat` (wheat field and desktop) and `classic` (dark and lime). To restore one: `git checkout wheat -- . && git commit -m "Restore the wheat design"`.

## Live demos

| Demo | Path | What it does |
|------|------|--------------|
| **AI call triage** | `projects/call-triage.html` | A recreation of the call-routing system built at Apex27. Play a preset caller (or type your own) and watch it get "transcribed", scored against intent patterns, and routed in real time. |
| **Neural net playground** | `projects/neural-net.html` | A real `2→4→1` backprop network trained live in the browser. Place data points on a canvas and watch the decision boundary, weights, and loss update per frame. No ML frameworks. |
| **Murmuration** | `projects/murmuration.html` | Thousands of boids flocking with separation, alignment and cohesion, using a spatial hash for fast neighbour lookups. Your cursor is a falcon the flock flees from; sliders change the rules live. |
| **Pathfinding race** | `projects/pathfinding.html` | BFS, Dijkstra, A* and greedy best-first race on the same editable map (walls, weighted mud, draggable start/goal), one cell per tick. Shows that the fastest search is not always the cheapest route. Binary-heap priority queue; each algorithm is a step-by-step generator. |
| **Estate agency website** | `projects/estate-agency/` | A complete estate agency site (search, filters, sort, pagination, property pages, valuation & contact forms) running 100% client-side on a real data snapshot of the Apex27 Portal API. |

## About the estate-agency data

`projects/estate-agency/data.js` is a one-time **snapshot** of the Apex27 Portal API (78 listings + full property details, captured live). The site is fully static — GitHub Pages can't run a backend and the API isn't CORS-open to arbitrary origins — so all search/filter/sort/pagination/rendering happens in `js/agency.js` against this snapshot. Forms are illustrative (they show a "demo mode" notice instead of submitting).

**To refresh the data**, re-run a fetch against the Apex27 Portal API (endpoints `get-search-options`, `get-listings`, `get-listing`, `get-statistics`) and regenerate `data.js` in the same shape:

```js
window.AGENCY_DATA = {
  options:   { transactionTypes, propertyTypes, cities, ... },
  stats:     { sale: {...}, rent: {...} },
  searchIndex: [ { ..., __tt: "sale", propertyTypeValue: "detached_house", thumbnailUrl: "..." } ],
  listings:  { "<id>": { ...full detail... } }
}
```

## Local preview

```
python3 -m http.server 8090
# open http://127.0.0.1:8090
```
