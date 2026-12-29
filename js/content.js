// Everything the site says about Dima's work lives here.
// To add a project: copy one entry in `projects`, change the text, and put the
// picture (800x500) and optional video in assets/video/. The page, the ⌘K search,
// "Ask" and the job match all read from this file.
// Projects appear on the board in this order. `run` lists the parts of the board a project uses, step by step: [part id from js/diagram.js, what happens, the data that leaves it]. A "!" marks data that is held back. The data is an example. `demo` is a page on this site that opens in a window. `links` go to other places.

export const EMAIL = "dimalivakd@gmail.com";

export const projects = [
  {
    id: "usedto", name: "usedto", kind: "Developer tool",
    summary: "A git diff that shows what your Python code used to do, and what it does now. Made for reviewing code you didn't write yourself, like code from an AI.",
    points: [
      "It runs the old and the new version on the same inputs and shows the simplest one where they disagree, and the edit that caused it.",
      "Measured on Python's standard library: of 335 planted mistakes it showed 212 with an example, said it couldn't test 90 and missed 33. No false alarms in 95 harmless renames.",
      "Tried on 50 real updates of 25 well-known Python packages: it showed a changed result in 352 of 996 changed functions.",
      "Understands projects of several files and can turn what it finds into pytest tests. Runs on the command line, on pull requests and in the browser.",
    ],
    tech: ["Python", "Fuzzing", "Pyodide", "GitHub Actions"],
    run: [["files", "It takes the old and new code", "Old and new"], ["search", "It tries thousands of inputs", "price(0.1, 10)"], ["rules", "It compares both results", "0.09 or 0.1?"], ["person", "You see which edit did it", "What broke"]],
    media: "usedto", caption: "An assistant rewrites a refund function. usedto shows that a refund on day 30 is gone.",
    demo: "projects/usedto/index.html",
    how: [
      ["Find the changes", "Both versions are parsed. Comments, layout and docstrings do not count.", "source.py"],
      ["Make inputs", "They come from type hints, from how the code uses each value and from numbers written in the code.", "guess.py"],
      ["Search", "Inputs that reach new lines are kept and changed a little to make the next ones.", "explore.py"],
      ["Compare", "Return values, errors, printed text and changed arguments all count. Every difference is run again.", "runner.py"],
      ["Boil down", "Each difference is shrunk to the simplest input that still shows it.", "guess.py"],
      ["Name the edit", "Each edit is undone on its own. If the old result comes back, that edit is the reason.", "blame.py"],
    ],
    install: "pip install usedto", site: "usedto/",
    links: [{ label: "Its own website", href: "usedto/" }, { label: "Source code", href: "https://github.com/plompee/usedto" }, { label: "Python package on PyPI", href: "https://pypi.org/project/usedto/" }],
  },
  {
    id: "plomp-agent", name: "Plomp Agent", kind: "Phone agent for tradespeople",
    summary: "An AI agent that answers the phone when a tradesperson can't. It asks questions, pencils in a visit and sends a summary. Early version, no customers yet.",
    points: [
      "I came up with the idea and built it with the help of AI coding tools: the website, the tradesperson's app, the admin panel and the server.",
      "Working hours, clashing visits and the minutes limit are checked in code, not left to the model.",
      "It hasn't taken a real customer call yet. I'm looking for the first tradespeople to try it.",
    ],
    tech: ["JavaScript", "Node.js", "SQLite", "Vapi", "REST APIs"],
    run: [["voice", "A missed call is forwarded", "Leaking tap"], ["rules", "Code finds a free time", "Tue 10:00 free"], ["store", "The job is saved", "Job saved"], ["person", "A person confirms the visit", "Confirmed"]],
    media: "plomp-agent", caption: "Early version, made-up call",
    demo: "plomp-agent/index.html", demoLabel: "See the preview",
    how: [
      ["A missed call is forwarded", "The tradesperson keeps their own number. The server checks that they have minutes left before the agent picks up.", ""],
      ["The agent asks", "It says it's an AI, then asks what is wrong, where, how urgent it is and when suits. It never gives a price.", ""],
      ["Code finds a time", "Free slots come from the working hours and the visits already in the calendar, so the model can't invent one.", ""],
      ["The summary is saved", "The call becomes a job in the app, in English or Ukrainian. It is built to go out by WhatsApp or SMS too.", ""],
      ["A person confirms", "By default a visit stays pencilled in until the tradesperson says yes.", ""],
    ],
    links: [{ label: "Full-screen preview", href: "plomp-agent/" }],
  },
  {
    id: "receptionist", name: "AI Receptionist", nick: "Jack", kind: "Voice AI", featured: true,
    summary: "A receptionist you can actually call. He checks the diary, books, moves and cancels appointments, and takes messages.",
    points: [
      "Opening hours, appointment lengths and notice periods are enforced in code, so callers cannot talk the AI out of them.",
      "Booking rules, input validation and the full tool-calling loop are tested.",
      "Speaks English, Ukrainian and Polish.",
    ],
    tech: ["JavaScript", "Node.js", "Claude API", "Vapi", "Tool calling"],
    run: [["voice", "The caller speaks", "Move to Friday?"], ["claude", "Claude picks a tool", "Check diary"], ["rules", "Code checks the rules", "Friday is free"], ["claude", "Claude hears the result", "Book it"], ["store", "The booking is saved", "Booked"]],
    media: "receptionist", caption: "Demo recording", call: true,
    how: [
      ["The caller speaks", "Speech becomes text, together with today's date and a two-week calendar, so \"next Tuesday\" means the right day.", "src/receptionist.js"],
      ["Claude decides", "It either answers or picks a tool: check availability, book, take a message, transfer or end the call. It only gets the tools the business switched on.", "src/receptionist.js"],
      ["Code checks the rules", "Opening hours, service length, notice and overlaps are checked in code. A booking that breaks a rule is refused, whatever the caller says.", "src/tools.js"],
      ["The result goes back", "Claude sees what happened and carries on until it is ready to speak.", "src/receptionist.js"],
      ["Everything is logged", "The booking, transcript and summary appear in the dashboard.", "src/store.js"],
    ],
    links: [{ label: "Full-screen demo", href: "jack/" }, { label: "Source code", href: "https://github.com/plompee/ai-receptionist" }],
  },
  {
    id: "london-ops", name: "London Ops", kind: "Multi-agent AI",
    summary: "Claude plans a goal, briefs ChatGPT, Gemini and DeepSeek, reviews their reports, asks for revisions and combines them into one result. You watch it happen in a 3D miniature London.",
    points: [
      "Streaming connections to four AI providers and local model servers, with retries, cancellation and cost estimates.",
      "Falls back to simulated output when a live call fails.",
    ],
    tech: ["React", "Three.js", "Node.js", "Multi-agent"],
    run: [["person", "You set a goal", "One goal"], ["claude", "Claude plans and briefs", "Three briefs"], ["models", "ChatGPT, Gemini and DeepSeek work", "Three reports"], ["claude", "Claude reviews and combines", "One result"]],
    media: "london-ops", still: true, caption: "Screenshot of the app",
    how: [
      ["You set a goal", "Describe what you want built.", ""],
      ["Claude plans", "It splits the goal into briefs for ChatGPT, Gemini and DeepSeek.", ""],
      ["The team works", "Answers stream in from each provider, with retries and cost estimates. In the city, each agent walks to its district and back.", "src/connections.js"],
      ["Claude reviews", "It reads the reports and asks for revisions where they fall short.", "src/engine.js"],
      ["One result", "The approved work is combined into a single dossier.", "src/engine.js"],
    ],
    links: [{ label: "Ask me for a demo", href: "#contact" }],
  },
  {
    id: "glassbox", name: "Glassbox Transformer", kind: "Inside a language model",
    summary: "A tiny trained transformer you can take apart. See where attention looks, switch heads off and drag back through training.",
    points: [
      "Trained in PyTorch on random letters. With two layers it continues 96% of repeats, with one layer 21% (mean of 5 runs each).",
      "Runs live in your browser. One of its 15 tests checks the JavaScript model against PyTorch.",
      "Reproduces known research on induction heads.",
    ],
    tech: ["Python", "PyTorch", "JavaScript"],
    run: [["models", "A tiny model, trained in PyTorch", "Trained weights"], ["web", "It runs in your browser", "Live model"], ["person", "You switch its parts off", "Head switched off"]],
    media: "glassbox", still: true, caption: "Screenshot of the live demo",
    demo: "projects/glassbox/index.html",
    links: [{ label: "Source code", href: "https://github.com/plompee/glassbox-transformer" }],
  },
  {
    id: "smallworld", name: "Smallworld", kind: "Vector search",
    summary: "Vector search written from scratch, with a map of words where you watch it find its way.",
    points: [
      "Finds 98.7% of the true nearest neighbours while comparing 3% of 19,500 vectors, about 10 times faster than checking them all.",
      "No runtime dependencies, 10 tests.",
      "The search runs live. The word vectors were computed beforehand with an open embedding model.",
    ],
    tech: ["TypeScript", "HNSW", "Embeddings"],
    run: [["models", "A model turns words into vectors", "Word vectors"], ["search", "It hops between neighbours", "3% compared"], ["web", "You watch it on a map", "Closest words"]],
    media: "smallworld", still: true, caption: "Screenshot of the live demo",
    demo: "projects/smallworld/index.html",
    links: [{ label: "Source code", href: "https://github.com/plompee/smallworld" }],
  },
  {
    id: "hijack", name: "Hijack Bench", kind: "AI security",
    summary: "Can an order hidden in an email take over an AI agent, and what stops it? A benchmark of 528 recorded runs with two real local models.",
    points: [
      "With no defence, 50% and 67% of 60 hand-written attacks worked. A warning in the prompt changed almost nothing: 53% and 68%.",
      "A check in code stopped all of them, at a cost: it also holds a genuine invoice for approval. Both kinds of attack need a new address or account, which is exactly what it checks.",
      "18 tests. The demo replays recorded runs, and its office, people and money are invented.",
    ],
    tech: ["Python", "llama.cpp", "JavaScript", "Prompt injection"],
    run: [["mail", "An email hides an order", "Hidden order"], ["models", "The AI reads it, and may obey", "Pay a stranger"], ["rules", "A check in code stops it", "!On hold"], ["person", "What was held waits for a person", "A person decides"]],
    media: "hijack", still: true, caption: "Screenshot of the replay",
    demo: "projects/hijack/index.html", demoLabel: "Watch it",
    links: [{ label: "Source code", href: "https://github.com/plompee/hijack-bench" }],
  },
  {
    id: "handbook", name: "Ask the Handbook", kind: "Document search",
    summary: "Question answering over PDF, Markdown and text files. Every claim links to the exact passage it came from.",
    points: [
      "The BM25 ranking and stemming are written by hand.",
      "When nothing matches, the app says so without calling the model.",
    ],
    tech: ["Python", "FastAPI", "SQLite", "RAG", "BM25"],
    run: [["files", "Files are cut into passages", "Passages"], ["search", "Search picks the best eight", "Best 8"], ["claude", "Claude answers and cites", "Answer [1]"], ["files", "Every claim links to its page", "Page found"]],
    media: "handbook", caption: "Demo recording, the search is real",
    how: [
      ["Read the files", "PDFs are read page by page and Markdown is split by heading, then packed into passages of about 900 characters.", "app/ingest.py"],
      ["Search", "Hand-written Okapi BM25 with a small stemmer picks the best eight passages. If nothing matches, it stops here without calling the model.", "app/search.py"],
      ["Answer", "Claude sees only those passages and must cite them.", "app/ai.py"],
      ["Link every claim", "Each citation is mapped back to the exact passage, document and page.", "app/ai.py"],
    ],
    links: [{ label: "Source code", href: "https://github.com/plompee/ask-the-handbook" }, { label: "Run it yourself", href: "https://github.com/plompee/ask-the-handbook#run-it" }],
  },
  {
    id: "inbox", name: "AI Inbox Assistant", kind: "Email automation",
    summary: "Sorts business email, extracts the key details and drafts replies for a person to approve.",
    points: [
      "Model output is validated against Pydantic schemas.",
      "Each email is treated as untrusted data, to resist prompt injection.",
    ],
    tech: ["Python", "FastAPI", "SQLite", "Pydantic"],
    run: [["mail", "An email arrives", "New email"], ["rules", "It is treated as untrusted", "Just data"], ["claude", "Claude drafts a reply", "Draft reply"], ["person", "A person approves it", "Approved"]],
    media: "inbox", caption: "Demo recording, AI answers scripted",
    how: [
      ["An email arrives", "Paste it or upload an .eml file. HTML is turned into plain text.", "app/emails.py"],
      ["Treat it as untrusted", "The email is wrapped as data, not instructions. One that says \"ignore your instructions\" is flagged, not obeyed.", "app/ai.py"],
      ["Analyse", "Claude returns category, priority, names, dates and amounts. Pydantic checks the shape of every answer.", "app/ai.py"],
      ["Draft", "A reply is written in the sender's language, using only facts from the business profile.", "app/ai.py"],
      ["A person decides", "Someone edits and approves. Nothing is ever sent automatically.", "app/main.py"],
    ],
    links: [{ label: "Source code", href: "https://github.com/plompee/ai-inbox" }, { label: "Run it yourself", href: "https://github.com/plompee/ai-inbox#run-it" }],
  },
  {
    id: "jobscout", name: "JobScout AI", kind: "Autonomous agent",
    summary: "A job-search agent that scans six job boards, ranks roles against a CV and drafts tailored letters.",
    points: [
      "Fallback between AI providers, daily sending limits and duplicate checks.",
      "Backed by more than 120 automated tests.",
    ],
    tech: ["Python", "FastAPI", "Gmail API", "LLM fallback", "pytest"],
    run: [["web", "It scans six job boards", "Job adverts"], ["models", "AI ranks jobs against a CV", "Ranked list"], ["models", "AI drafts a letter", "Letter"], ["mail", "Gmail sends, with a daily limit", "Sent"]],
    media: "jobscout", caption: "Real recording with live AI answers",
    how: [
      ["Scan", "Collects roles from six job boards and removes duplicates.", ""],
      ["Rank", "Scores each role against a CV. If one AI provider fails, the next takes over.", ""],
      ["Write", "Drafts a letter tailored to each company.", ""],
      ["Send with limits", "Goes out through the Gmail API, under a daily sending limit.", ""],
    ],
    links: [{ label: "Ask me for a demo", href: "#contact" }],
  },
];

// Small builds that open in a window on the page.
export const demos = [
  { id: "triage", name: "AI call triage", text: "Pick a caller and watch the call get transcribed, scored and routed.", href: "projects/call-triage.html", media: "triage" },
  { id: "neural", name: "Neural net playground", text: "A small network learning live, with no machine learning libraries.", href: "projects/neural-net.html", media: "neuralnet", code: "https://github.com/plompee/neural-net-playground" },
  { id: "paths", name: "Pathfinding race", text: "BFS, Dijkstra, A* and greedy search race across one map.", href: "projects/pathfinding.html", media: "pathfinding" },
  { id: "birds", name: "Murmuration", text: "Thousands of starlings following three simple rules.", href: "projects/murmuration.html", media: "murmuration" },
  { id: "estate", name: "Estate agency site", text: "Search, filters and listings on a snapshot of real API data.", href: "projects/estate-agency/index.html", media: "estate" },
];

// Newest first. `head` is the title on the path board, where each entry is a part (js/path.js).
export const history = [
  { head: "The processor: Kent", when: "09/2025 to now", what: "BSc Computer Science and Artificial Intelligence", where: "University of Kent", text: "Now in Year 2. The degree includes an integrated Year in Industry." },
  { head: "First AI at work", when: "01/2024 to 06/2024", what: "AI Automation Assistant, part-time", where: "Apex27, real estate, remote", text: "Helped implement an AI system that drafts and sends replies to client enquiries. Set up and supported AI call answering that triaged calls, booked meetings or forwarded notifications." },
  { head: "Built for heat", when: "09/2023 to 06/2026", what: "Crew Member, part-time", where: "Five Guys", text: "Grill, till and prep at peak times for almost three years, handling orders and payments." },
  { head: "Memory", when: "09/2023 to 06/2025", what: "T Level Digital Production, Design and Development", where: "South Essex College", text: "Software development, digital design, databases and project management. Achieved a Merit. Equivalent to three A Levels." },
  { head: "New board, new language", when: "09/2022 to 06/2023", what: "English Language", where: "South Essex College", text: "One-year English course after moving to the UK." },
  { head: "Backup battery", when: "02/2022 to 06/2022", what: "Volunteer, Medical Supply Logistics", where: "Ukrainian Armed Forces", text: "Organised and dispensed essential medications for frontline supply and kept accurate stock records." },
  { head: "Power on: Ukraine", when: "09/2016 to 06/2023", what: "General Secondary Education", where: "Kytskiy Lyceum, Ukraine", text: "Grades of 10 to 11 out of 12 across subjects, including 11 in Mathematics." },
];

// `re` finds the skill in a job advert. `proof` says where Dima used it.
export const skills = [
  { group: "Languages", name: "Python", re: /\bpython\b/i, proof: "usedto, Ask the Handbook, AI Inbox Assistant, JobScout AI" },
  { group: "Languages", name: "JavaScript", re: /\bjava\s?script\b|\bES6\b/i, proof: "Plomp Agent, AI Receptionist, London Ops, Neural Net Playground" },
  { group: "Languages", name: "SQL", re: /\bsql\b|\bsqlite\b|\brelational databases?\b/i, proof: "SQLite in Plomp Agent, Ask the Handbook and AI Inbox Assistant" },
  { group: "Languages", name: "HTML and CSS", re: /\bhtml5?\b|\bcss3?\b/i, proof: "This website and the estate agency site" },
  { group: "AI", name: "LLM APIs", re: /\bllms?\b|\blarge language models?\b|\bclaude\b|\bopenai\b|\bgemini\b|\bgpt\b|\bgen(erative)?\s?ai\b/i, proof: "Claude, OpenAI and Gemini APIs, used together in London Ops" },
  { group: "AI", name: "AI agents", re: /\bmulti-?agent\b|\bai agents?\b|\bagentic\b|\bagents\b/i, proof: "London Ops, where Claude directs three other models" },
  { group: "AI", name: "Tool calling", re: /\btool[- ](calling|use)\b|\bfunction calling\b/i, proof: "AI Receptionist books through tools with rules in code" },
  { group: "AI", name: "RAG and search", re: /\brag\b|\bretrieval\b|\bbm25\b|\bsemantic search\b/i, proof: "Ask the Handbook, with hand-written BM25 ranking" },
  { group: "AI", name: "Prompt design", re: /\bprompt(s|ing)?\b/i, proof: "AI Receptionist, AI Inbox Assistant, London Ops" },
  { group: "AI", name: "Voice agents", re: /\bvoice\b|\bvapi\b|\bspeech\b/i, proof: "AI Receptionist, live on this page, and Plomp Agent" },
  { group: "AI", name: "Neural networks", re: /\bneural net(work)?s?\b|\bdeep learning\b|\bmachine learning\b|\bml\b/i, proof: "Neural Net Playground: a small network and backpropagation without libraries" },
  { group: "Engineering", name: "FastAPI", re: /\bfast\s?api\b/i, proof: "Ask the Handbook, AI Inbox Assistant, JobScout AI" },
  { group: "Engineering", name: "REST APIs", re: /\brest(ful)?[ -]?apis?\b|\bapis?\b/i, proof: "Gmail API in JobScout AI, live bus data in the Kent team project" },
  { group: "Engineering", name: "Node.js", re: /\bnode(\.?js)?\b/i, proof: "Plomp Agent, AI Receptionist and London Ops" },
  { group: "Engineering", name: "React", re: /\breact(\.?js)?\b/i, proof: "London Ops" },
  { group: "Engineering", name: "Three.js", re: /\bthree\.?js\b|\bwebgl\b/i, proof: "London Ops, a 3D city" },
  { group: "Engineering", name: "Automated testing", re: /\bpytest\b|\bunit test(s|ing)?\b|\bautomated test(s|ing)?\b|\btesting\b|\btdd\b/i, proof: "JobScout AI has more than 120 automated tests" },
  { group: "Engineering", name: "Git and GitHub", re: /\bgit(hub)?\b|\bversion control\b/i, proof: "Public repositories at github.com/plompee" },
  { group: "Working with people", name: "Teamwork", re: /\bteam(work|s)?\b|\bcollaborat\w+/i, proof: "Kent bus timetable team project, Apex27, Five Guys" },
  { group: "Working with people", name: "Ukrainian, Russian and Polish", re: /\bUkrainian\b|\bRussian\b|\bPolish\b/, proof: "Ukrainian native, Russian fluent, Polish conversational" },
];

// Things adverts often ask for that are not on Dima's CV. Shown honestly as gaps.
export const gaps = [
  ["Java", /\bjava\b(?!\s?script)/i], ["C#", /\bC#|\b\.net\b/i], ["C++", /\bC\+\+/i], ["TypeScript", /\btypescript\b/i],
  ["Go", /\bGo(lang)?\b(?=[ ,./)]*(,|\/|or|and|developer|$))/], ["Rust", /\brust\b/i], ["PHP", /\bphp\b/i], ["Kotlin or Swift", /\bkotlin\b|\bswift\b/i], ["MATLAB", /\bmatlab\b/i],
  ["AWS", /\baws\b|\bamazon web services\b/i], ["Azure", /\bazure\b/i], ["Google Cloud", /\bgcp\b|\bgoogle cloud\b/i], ["Docker", /\bdocker\b|\bcontaineri[sz]ation\b/i], ["Kubernetes", /\bkubernetes\b|\bk8s\b/i], ["Terraform", /\bterraform\b/i],
  ["CI/CD", /\bci\s?\/\s?cd\b|\bcontinuous integration\b/i], ["Linux", /\blinux\b|\bbash\b/i],
  ["PyTorch", /\bpytorch\b/i], ["TensorFlow", /\btensorflow\b|\bkeras\b/i], ["scikit-learn", /\bscikit-?learn\b|\bsklearn\b/i], ["pandas or NumPy", /\bpandas\b|\bnumpy\b/i], ["LangChain", /\blangchain\b|\blanggraph\b/i], ["Vector databases", /\bvector (database|store|db)s?\b|\bpinecone\b/i],
  ["PostgreSQL", /\bpostgres(ql)?\b/i], ["MongoDB", /\bmongo(db)?\b|\bnosql\b/i], ["Spark", /\bspark\b/i], ["Kafka", /\bkafka\b/i],
  ["Angular or Vue", /\bangular\b|\bvue(\.?js)?\b/i], ["Django or Flask", /\bdjango\b|\bflask\b/i], ["Spring", /\bspring (boot|framework)\b/i], ["GraphQL", /\bgraphql\b/i],
  ["Power BI or Tableau", /\bpower\s?bi\b|\btableau\b/i], ["Excel", /\bexcel\b/i], ["Agile or Scrum", /\bagile\b|\bscrum\b/i], ["Figma", /\bfigma\b/i],
];

const CV = "CV";
// Extra passages for "Ask". Projects, history and skills are added automatically.
export const facts = [
  { src: CV + ", profile", text: "Second-year Computer Science and Artificial Intelligence student at the University of Kent, seeking a 12-month AI or software engineering placement for 2027/28.", keys: "when available availability start looking want role job internship industry year hire open university study studies student" },
  { src: "Contact", text: "Also open to online part-time work in AI and software alongside my studies.", keys: "remote freelance available availability job hours looking open hire" },
  { src: "Contact", text: "Based in Canterbury, UK. Email dimalivakd@gmail.com or call 07493 798613.", keys: "where live location based contact reach phone address city" },
  { src: CV + ", languages", text: "Ukrainian (native), English (fluent), Russian (fluent), Polish (conversational).", keys: "speak spoken language languages many" },
  { src: CV + ", experience", text: "Worked with the Apex27 team to adjust the AI workflows to real business needs.", keys: "business company client commercial real experience professional teamwork" },
  { src: CV + ", projects", text: "Bus Timetable App, a University of Kent team project: built the backend and data side, fetching and structuring live bus data for the front end, on deadline.", keys: "team teamwork group collaborate backend university deadline" },
  { src: CV + ", projects", text: "Neural Net Playground: implemented a small neural network and live backpropagation in the browser without any machine learning libraries.", keys: "machine learning ml deep maths math model training scratch" },
];

export const questions = ["What do you study?", "What languages do you speak?", "Have you built voice agents?", "When are you available?"];

export const sampleAd = `AI Engineering Placement, 12 months

You will join a small team building AI agents for our customers. You will write Python services with FastAPI, connect LLM APIs, improve our RAG search and add automated testing.

Useful to have: React, Git, SQL, Docker and AWS.`;
