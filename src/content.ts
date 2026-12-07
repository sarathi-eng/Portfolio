// Single source of copy for the site. Every fact here comes from the Nov résumé (nov.pdf).
// Client revisions = one-line edits in this file.

export const person = {
  name: "Sarathi S",
  role: "Applied AI Engineer",
  focus: "Autonomous Agents & Retrieval Systems",
  location: "Kerala, India",
  availability: "Open to Remote",
  email: "sarathijee2024@gmail.com",
  links: [
    { label: "LinkedIn", handle: "in/sarathi-eng", href: "https://www.linkedin.com/in/sarathi-eng" },
    { label: "GitHub", handle: "sarathi-eng", href: "https://github.com/sarathi-eng" },
    { label: "npm", handle: "vidilearn", href: "https://www.npmjs.com/package/vidilearn" },
    { label: "Hugging Face", handle: "alfotech/silas-embedding-0.6b", href: "https://huggingface.co/alfotech/silas-embedding-0.6b" },
  ],
};

export const summary = {
  statement:
    "Applied AI engineer who architects and deploys production agentic pipelines, retrieval engines, and autonomous self-healing loops running unattended.",
  highlight: ["agentic", "pipelines,", "retrieval", "engines,", "self-healing", "loops"],
  focus: "Strong focus on latency, deterministic evaluation, and hardware efficiency.",
};

export const stats = [
  { value: 53.5, decimals: 1, suffix: " ms", label: "Hybrid search latency", note: "across 100K+ vector chunks on commodity hardware" },
  { value: 17000, decimals: 0, suffix: "+", label: "Active users", note: "agentic web publishing network" },
  { value: 51000, decimals: 0, suffix: "+", label: "Events in 90 days", note: "verified via Google Analytics" },
  { value: 18, decimals: 0, suffix: "+", label: "Production repositories", note: "orchestrated without manual oversight" },
];

export const vidilearn = {
  name: "Vidilearn",
  tagline: "Local-first universal RAG engine & native MCP server",
  stack: ["Node.js", "SQLite FTS5", "sqlite-vec", "MCP"],
  npm: "npm: vidilearn",
  pitch:
    "Offline-first extraction CLI and native Model Context Protocol server — AI agents ingest and query sources with zero cloud API dependency.",
  sources: ["YouTube transcripts", "PDFs", "DOCX", "Web pages"],
  pipeline: {
    extract: ["Extraction CLI", "offline-first"],
    sparse: ["FTS5 · BM25", "keyword"],
    dense: ["sqlite-vec", "dense vectors"],
    fuse: ["RRF", "rank fusion"],
    rerank: ["Cross-encoder rerank", "ms-marco-MiniLM-L-6-v2 · batched"],
    serve: ["MCP server", "→ AI agents"],
  },
  bench: [
    { value: 53.5, decimals: 1, suffix: " ms", label: "search latency" },
    { value: 100, decimals: 0, suffix: "K", label: "chunks indexed" },
    { value: 205, decimals: 0, suffix: " MB", label: "database" },
    { value: 1433, decimals: 0, suffix: "", label: "chunks / min embedded" },
    { value: 64, decimals: 0, suffix: " MB", label: "idle RAM" },
  ],
  hardware: "Dual-core Intel i5-5300U",
  hardening: [
    "Playwright headless fallbacks for bot-challenge bypass",
    "Single-flight request coalescing — no event-loop saturation under concurrent agent traffic",
  ],
};

export const repoEngine = {
  name: "Self-Healing Repo Engine",
  tagline: "Autonomous multi-agent content pipeline",
  stack: ["Docker", "GitHub Actions", "Jules API"],
  count: 18,
  pitch: "Generates, audits and synchronizes structured technical content across 18+ GitHub repositories without manual oversight.",
  steps: ["Intercept merge collision", "Isolate syntactic diff", "Dispatch resolution subagent", "Autonomous PR merge"],
  cron: { time: "00:00 UTC", text: "Containerized Docker cron → daily sitemap submission to the Google Indexing API, with error logging & alerting" },
};

export const silas = {
  name: "Silas Embedding 0.6B",
  tagline: "Multilingual text embedding model",
  stack: ["Transformers", "PyTorch"],
  repo: "alfotech/silas-embedding-0.6b",
  pitch: "Trained and publicly released on Hugging Face — optimized for semantic vector retrieval and low-latency inference pipelines.",
};

export const skills = [
  {
    group: "Agentic & Autonomous AI",
    items: ["Multi-Agent Orchestration", "Model Context Protocol (MCP)", "Function Calling", "Subagent Delegation", "Autonomous Error-Recovery Loops", "Human-in-the-Loop Safeguards"],
  },
  {
    group: "Retrieval & RAG",
    items: ["Hybrid Search (BM25 + Dense)", "Reciprocal Rank Fusion", "Cross-Encoder Reranking", "Context Optimization", "Model Behavioral Evaluation", "Embedding Tuning"],
  },
  {
    group: "Languages & Frameworks",
    items: ["Python", "Node.js / JavaScript", "Bash", "SQLite / sqlite-vec", "Docker", "Git", "REST APIs", "Playwright"],
  },
  {
    group: "LLM & Infra",
    items: ["Local Inference (Ollama)", "Hugging Face", "Jules API", "Linux VPS Management", "GitHub Actions CI/CD"],
  },
];

export const experience = {
  title: "Independent Applied AI Engineer",
  org: "Self-Directed Production Systems & Open-Source Work",
  period: "2024 – Present",
  place: "Remote",
  points: [
    "Autonomous multi-agent pipelines running unattended 24/7 on a Linux VPS — content generation, SEO/GEO optimization, automated health checks.",
    "Agentic web publishing network across 18+ production repositories: 17,000+ active users and 51,000+ events within 90 days.",
    "Open-source MCP-native RAG engine on npm (vidilearn) and a multilingual embedding model on Hugging Face, adopted by external developers.",
  ],
};

export const education = {
  school: "Indian Institute of Information Technology Kottayam",
  short: "IIIT Kottayam",
  degree: "B.Tech, Computer Science and Engineering",
  period: "Expected 2028",
  place: "Kerala, India",
  cert: "Deloitte Technology & Data Analytics Job Simulation",
  certMeta: "Forage, 2026",
};
