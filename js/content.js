// Everything the site says about Dima's work lives here.
// To add a project: copy one entry in `projects`, change the text, and put the
// picture (800x500) and optional video in assets/video/. The page, the ⌘K search,
// "Ask" and the job match all read from this file.

export const EMAIL = "dimalivakd@gmail.com";

export const projects = [
  {
    id: "receptionist", name: "AI Receptionist", nick: "Jack", kind: "Voice AI", featured: true,
    summary: "A phone receptionist that checks the diary, books, moves and cancels appointments, takes messages and transfers callers.",
    points: [
      "Opening hours, appointment lengths and notice periods are enforced in code, so callers cannot talk the AI out of them.",
      "Booking rules, input validation and the full tool-calling loop are tested.",
      "Speaks English, Ukrainian and Polish.",
    ],
    tech: ["JavaScript", "Node.js", "Claude API", "Vapi", "Tool calling"],
    media: "receptionist", caption: "Demo recording", call: true,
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
    media: "london-ops", still: true, caption: "Screenshot of the app",
    links: [{ label: "Ask me for a demo", href: "#contact" }],
  },
  {
    id: "handbook", name: "Ask the Handbook", kind: "Document search",
    summary: "Question answering over PDF, Markdown and text files. Every claim links to the exact passage it came from.",
    points: [
      "The BM25 ranking and stemming are written by hand.",
      "When nothing matches, the app says so without calling the model.",
    ],
    tech: ["Python", "FastAPI", "SQLite", "RAG", "BM25"],
    media: "handbook", caption: "Demo recording, the search is real",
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
    media: "inbox", caption: "Demo recording, AI answers scripted",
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
    media: "jobscout", caption: "Real recording with live AI answers",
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

export const history = [
  { when: "09/2025 to now", what: "BSc Computer Science and Artificial Intelligence", where: "University of Kent", text: "Now in Year 2. The degree includes an integrated Year in Industry." },
  { when: "01/2024 to 06/2024", what: "AI Automation Assistant, part-time", where: "Apex27, real estate, remote", text: "Helped implement an AI system that drafts and sends replies to client enquiries. Set up and supported AI call answering that triaged calls, booked meetings or forwarded notifications." },
  { when: "09/2023 to 06/2025", what: "T Level Digital Production, Design and Development", where: "South Essex College", text: "Software development, digital design, databases and project management. Achieved a Merit. Equivalent to three A Levels." },
  { when: "09/2023 to 06/2026", what: "Crew Member, part-time", where: "Five Guys", text: "Grill, till and prep at peak times for almost three years, handling orders and payments." },
  { when: "09/2022 to 06/2023", what: "English Language", where: "South Essex College", text: "One-year English course after moving to the UK." },
  { when: "02/2022 to 06/2022", what: "Volunteer, Medical Supply Logistics", where: "Ukrainian Armed Forces", text: "Organised and dispensed essential medications for frontline supply and kept accurate stock records." },
  { when: "09/2016 to 06/2023", what: "General Secondary Education", where: "Kytskiy Lyceum, Ukraine", text: "Grades of 10 to 11 out of 12 across subjects, including 11 in Mathematics." },
];

// `re` finds the skill in a job advert. `proof` says where Dima used it.
export const skills = [
  { group: "Languages", name: "Python", re: /\bpython\b/i, proof: "Ask the Handbook, AI Inbox Assistant, JobScout AI" },
  { group: "Languages", name: "JavaScript", re: /\bjava\s?script\b|\bES6\b/i, proof: "AI Receptionist, London Ops, Neural Net Playground" },
  { group: "Languages", name: "SQL", re: /\bsql\b|\bsqlite\b|\brelational databases?\b/i, proof: "SQLite in Ask the Handbook and AI Inbox Assistant" },
  { group: "Languages", name: "HTML and CSS", re: /\bhtml5?\b|\bcss3?\b/i, proof: "This website and the estate agency site" },
  { group: "AI", name: "LLM APIs", re: /\bllms?\b|\blarge language models?\b|\bclaude\b|\bopenai\b|\bgemini\b|\bgpt\b|\bgen(erative)?\s?ai\b/i, proof: "Claude, OpenAI and Gemini APIs, used together in London Ops" },
  { group: "AI", name: "AI agents", re: /\bmulti-?agent\b|\bai agents?\b|\bagentic\b|\bagents\b/i, proof: "London Ops, where Claude directs three other models" },
  { group: "AI", name: "Tool calling", re: /\btool[- ](calling|use)\b|\bfunction calling\b/i, proof: "AI Receptionist books through tools with rules in code" },
  { group: "AI", name: "RAG and search", re: /\brag\b|\bretrieval\b|\bbm25\b|\bsemantic search\b/i, proof: "Ask the Handbook, with hand-written BM25 ranking" },
  { group: "AI", name: "Prompt design", re: /\bprompt(s|ing)?\b/i, proof: "AI Receptionist, AI Inbox Assistant, London Ops" },
  { group: "AI", name: "Voice agents", re: /\bvoice\b|\bvapi\b|\bspeech\b/i, proof: "AI Receptionist, live on this page" },
  { group: "AI", name: "Neural networks", re: /\bneural net(work)?s?\b|\bdeep learning\b|\bmachine learning\b|\bml\b/i, proof: "Neural Net Playground: a small network and backpropagation without libraries" },
  { group: "Engineering", name: "FastAPI", re: /\bfast\s?api\b/i, proof: "Ask the Handbook, AI Inbox Assistant, JobScout AI" },
  { group: "Engineering", name: "REST APIs", re: /\brest(ful)?[ -]?apis?\b|\bapis?\b/i, proof: "Gmail API in JobScout AI, live bus data in the Kent team project" },
  { group: "Engineering", name: "Node.js", re: /\bnode(\.?js)?\b/i, proof: "AI Receptionist and London Ops" },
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

export const questions = ["Has he used AI in a real business?", "How does he test his AI?", "What about prompt injection?", "When is he available?"];

export const sampleAd = `AI Engineering Placement, 12 months

You will join a small team building AI agents for our customers. You will write Python services with FastAPI, connect LLM APIs, improve our RAG search and add automated testing.

Useful to have: React, Git, SQL, Docker and AWS.`;
