// Single source of copy for the site. Benchmarks: vidilearn 3.1.0 docs/BENCHMARKS.md and the Silas v6 model card (Dec 2026).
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
  focus: "Strong focus on latency, deterministic evaluation, and hardware efficiency.",
};

export const stats = [
  { value: 0.688, decimals: 3, suffix: "", label: "Vidilearn nDCG@10", note: "BEIR SciFact, top 10 results, 429 ms median on a laptop CPU" },
  { value: 0.027, decimals: 3, suffix: "", label: "Silas nDCG@10 gain", note: "average over its Qwen3 base on three BEIR test sets" },
  { value: 27368, decimals: 0, suffix: "", label: "Training pairs", note: "science, medical and finance data for Silas v6" },
  { value: 18, decimals: 0, suffix: "+", label: "Production repositories", note: "orchestrated without manual oversight" },
];

export const vidilearn = {
  name: "Vidilearn",
  tagline: "Local-first universal RAG engine & native MCP server",
  stack: ["Node.js", "SQLite FTS5", "sqlite-vec", "MCP"],
  npm: "npm: vidilearn",
  pitch:
    "Offline-first extraction CLI and native Model Context Protocol server. AI agents ingest and query sources with zero cloud API dependency.",
  sources: ["YouTube transcripts", "PDFs", "DOCX", "Web pages", "Git repositories"],
  pipeline: {
    extract: ["Extraction CLI", "offline-first"],
    sparse: ["FTS5 · BM25", "keyword"],
    dense: ["sqlite-vec", "dense vectors"],
    fuse: ["RRF", "rank fusion"],
    rerank: ["Cross-encoder rerank", "ms-marco-MiniLM-L-6-v2 · batched"],
    serve: ["MCP server", "→ AI agents"],
  },
  bench: [
    { value: 429, decimals: 0, suffix: " ms", label: "median, top 10" },
    { value: 0.688, decimals: 3, suffix: "", label: "nDCG@10, top 10" },
    { value: 0.714, decimals: 3, suffix: "", label: "nDCG@10, top 100" },
    { value: 36, decimals: 0, suffix: " ms", label: "median, top 10, reranker off" },
    { value: 0.673, decimals: 3, suffix: "", label: "nDCG@10, top 10, reranker off" },
    { value: 976, decimals: 0, suffix: " ms", label: "median, top 100" },
    { value: 0.935, decimals: 3, suffix: "", label: "Recall@100" },
  ],
  hardware: "Dual-core Intel i5-5300U, no GPU, with BEIR SciFact",
  hardening: [
    "Playwright headless fallbacks for bot-challenge bypass",
    "Single-flight request coalescing, so concurrent agent traffic never saturates the event loop",
    "Blocks private-network requests (SSRF), symlink escapes and credential-file reads by connected agents",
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
  tagline: "Fine-tuned text embedding model",
  stack: ["LoRA", "PyTorch"],
  repo: "alfotech/silas-embedding-0.6b",
  pitch: "LoRA fine-tune of Qwen3-Embedding-0.6B. nDCG@10 against the base: SciFact 0.699 to 0.740, NFCorpus 0.356 to 0.378, FiQA 0.467 to 0.486. Average gain 0.027, 95% CI 0.021 to 0.033.",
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
    items: ["LoRA Fine-Tuning", "PyTorch", "Hugging Face", "Local Inference (Ollama)", "Jules API", "Linux VPS Management", "GitHub Actions CI/CD"],
  },
];

export const founder = {
  title: "Founder",
  org: "Alfo Tech Industries",
  period: "Nov 2023 – Present",
  points: ["Builds AI agents, workflow automation and custom software for businesses.", "Released Vidilearn on npm and Silas Embedding on Hugging Face under the company."],
};

export const experience = {
  title: "Independent Applied AI Engineer",
  org: "Self-Directed Production Systems & Open-Source Work",
  period: "2024 – Present",
  place: "Remote",
  points: [
    "Autonomous multi-agent pipelines running unattended 24/7 on a Linux VPS: content generation, SEO/GEO optimization, automated health checks.",
    "Agent-run publishing network that generates, audits and syncs technical content across 18+ GitHub repositories.",
    "Open-source MCP-native RAG engine on npm (vidilearn) and a fine-tuned embedding model on Hugging Face (Silas Embedding 0.6B).",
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
