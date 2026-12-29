# Dima Livak: portfolio

The site behind [plompee.github.io](https://plompee.github.io/). Plain HTML, CSS and JavaScript, with no frameworks and no build step.

It is one long page: a wall of running projects, one call drawn as a diagram, project cards that stack as you scroll, "about me", path, skills, a question box and contact.

- **The wall**: `js/scenes.js` runs a pathfinding search, a small neural network learning from scratch, a vector search and a sample phone call. Each one stops drawing when it is out of sight. The call is made up and labelled as such.
- **The diagram**: `js/scheme.js` draws how Plomp Agent handles one call as you scroll.
- **Type and colour**: Geist, served from `assets/fonts/`. The palette is at the top of `site.css`. With reduced motion turned on, everything holds still.
- **Ask about Dima**: BM25 search over the CV and the page, in `js/ask.js`. No model, server or API key. It quotes passages and says so when nothing matches.
- **Job match**: compares a pasted advert with the CV, in `js/match.js`. Keyword matching that also lists what is missing. The advert never leaves the browser.
- **Talk to Jack**: a live voice call to the AI receptionist through Vapi, using a browser-safe public key restricted to this site.
- **Installable**: `manifest.webmanifest` and `sw.js` let it run as an app on a Mac, Windows PC or phone, and open offline.

## Add a project

1. Copy one entry in the `projects` list in `js/content.js` and change the text.
2. Put an 800x500 picture at `assets/video/<media>.webp`, and optionally a video at `assets/video/<media>.mp4`. With a picture only, set `still: true`.
3. If it runs in the browser, put it in `projects/<name>/` and set `demo` to its page. It then opens in a window.

The page, the search, "Ask" and the job match read from that file.

After changing any CSS or JavaScript, replace `v=26` with the next number everywhere (`index.html`, `js/`, `sw.js`), including `dima-v26` in `sw.js`, so browsers never mix old and new files.

## Go back to a previous design

Older designs from December 2026 are kept as branches: `silk-purple` and `silk` (moving silk), `particles` (coloured dots), `wheat` (wheat field and desktop) and `classic` (dark and lime). To restore one: `git checkout wheat -- . && git commit -m "Restore the wheat design"`.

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
