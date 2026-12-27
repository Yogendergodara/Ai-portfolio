# Content

Every number below was checked against the project's own repo, README or result files.
**If a number is not in this file, it does not go on the site.**

## 1. Hero

- **Name:** Yogender Godara
- **Title:** AI Engineer · Agentic AI · Multi-Agent Systems · RAG
- **One-line pitch:** I build AI agents where code owns every number and the LLM explains it, with tests and evaluators to prove it.
- **Buttons:** View projects · Download resume
- **Links:** GitHub (github.com/Yogendergodara) · LinkedIn · Email

## 2. Proof strip

| Stat | Source |
|---|---|
| **Silver Medal · Rank 108**, HackerRank Orchestrate Sept 2026 | Resume (certifications & achievements line). The resume also says "top 4%"; the owner chose not to use it |
| **8 AI/ML projects** on GitHub | This file, §3 |
| **SDE-1 at miniOrange**, building production agentic AI | Resume |
| **400+ DSA problems** (LeetCode 200+, GFG 200+) | Resume |

## 3. Projects

Order = order on the site. Badges in brackets.

### 3.1 Campaign Budget Agent [Hackathon · Dec 2026] — featured
- **Repo:** github.com/Yogendergodara/campaign-budget-agent
- **One line:** An agent that decides which ads to fund, where, and how much, for 30 client campaigns, using only evidence available on the decision date.
- **Key idea:** Python decides every number (eligibility, metrics, limits, budget split); the LLM only writes the rationale, from a fact pack it cannot go beyond.
- **Numbers:** 500 requests · 30 campaigns · 10 question types · **335 tests passing** · independent evaluator **500 PASS, 0 FAIL** · submitted run cost **$0** (Groq free tier, ~553K tokens)
- **Stack:** Python 3.11, SQLite, Groq (OpenAI-compatible), pytest
- **Source:** repo README header table

### 3.2 AlphaDesk: multi-agent NSE stock intelligence [Personal] — featured
- **Repo:** github.com/Yogendergodara/nse-analyst-desk
- **One line:** A multi-agent stock analysis platform for India's NSE that analyses, ranks and alerts, and by design can never place an order.
- **Key idea:** a 4-stage funnel: 500 stocks → rule screen → 50 → factor + ML rank → 15 → LLM analysts → chief → top 10. Agents only see a small "evidence pack" of facts with IDs; a validator rejects any number that disagrees with the fact table.
- **Numbers (verified 2026-12-26 against a fresh clone):** 5 analyst agents (`ANALYSTS` in `agents/analysts.py`) + 1 chief · 2 MCP servers (`alphadesk-data`, `alphadesk-desk`) and 11 tool domains (`mcp_servers/registry.py`: market-data, algo, backtest, fundamentals, memory, news, notify, portfolio, research, risk, technical) · an architectural test (`backend/tests/test_architecture.py::test_no_order_placement_anywhere`) fails if any order-placement path exists.
- **Test count (verified 2026-12-26, source: a green CI run):** **2,536 tests, 0 skipped**, of which one is a strict expected failure (a documented known divergence, `tests/test_parity_leakage.py`), so 2,535 pass. Source: the "test count" notice of the `backend` job in https://github.com/Yogendergodara/nse-analyst-desk/actions/runs/51945857454 (commit `12367ed`; Lint, migrations, architectural gates, security tests, full suite, row-level security on real Postgres, backtest regression, bandit, secret scan, frontend and model-promotion gates all green). The count is not on the site yet; if it is added, cite this URL.
- **Not used:** the README's "172 tests passing, 8 skipped" is stale (it predates about 2,000 more tests). "96 commits" dropped on purpose (effort metric).
- **Stack:** Python, asyncio, FastAPI (REST + WebSocket), TimescaleDB, Redis, MCP, React 18 + TypeScript + Vite + Tailwind, Docker
- **Honest limits:** synthetic market data (mock NSE adapter); ML ranker waits for 1,000 labelled outcomes before training
- **Source:** repo README

### 3.3 BreachPath [Hackathon · Graph Hacks, WeMakeDevs × FalkorDB] — featured
- **Repo:** github.com/Yogendergodara/breachpath · **Blog:** `docs/blog.md` in the repo (https://github.com/Yogendergodara/breachpath/blob/main/docs/blog.md)
- **One line:** When an access key leaks, BreachPath finds every attack path to sensitive data, computes the smallest safe permission fix, proves it on a sandbox copy of the graph, and explains it.
- **Key idea:** max-flow / min-cut on the identity graph picks the fewest edges to remove, while business-needed edges are protected so the fix never breaks real work.
- **Numbers (scenario S2):** 2 attack paths to 2 crown jewels · fix = 2 edges · after fix: max flow 0, BFS reaches no crown jewel, **23/23 business needs still work**, **collateral 0** · evaluated on **8 scenarios against 4 baselines**
- **Stack:** Python, FalkorDB, MCP, Groq (`gpt-oss-120b`) with OpenRouter fallback, Streamlit, Docker Compose (4 containers)
- **Source:** repo README + screenshots in `docs/screenshots/`

### 3.4 Buy or Wait: financial decision agent [Hackathon · Silver Medal]
- **Repo:** github.com/Yogendergodara/buy-or-wait-financial-agent
- **One line:** An AI agent that decides if a user can safely afford a purchase: pay in full, partially, in instalments, wait, or don't buy.
- **Key idea:** a recommendation is "safe" only if the full payment plan, essential expenses and the user's minimum balance all hold across the forecast period; details are pulled from messages and images.
- **Numbers:** **Silver Medal · Rank 108**, HackerRank Orchestrate Sept 2026 (source: resume)
- **Stack:** Python, Mistral API, pytest, Docker
- **Source:** repo README, resume (the medal itself: repo description)

### 3.5 Hydra: multi-head sensitive data detection [Personal research]
- **Repo:** github.com/Yogendergodara/hydra-sensitive-data-detection
- **One line:** One shared MuRIL encoder with 7 detection heads that find PII, PCI, PHI, financial data and secrets in Indian and multilingual text.
- **Key idea:** encoder runs once, each head is a small span classifier; optional XGBoost layer (gate + 5 span models + 5 keep/drop models = 11 models) filters false positives.
- **Numbers:** 7 heads · MuRIL Large (1024-d) · pre-trained on 11 Indian languages (Naamapadam) · 3-phase automated training
- **Stack:** PyTorch, Hugging Face Transformers, XGBoost, FastAPI, Docker
- **Honest limits:** accuracy not yet measured → present as architecture / research, no accuracy claim
- **Source:** repo README

### 3.6 FlytBase drone anomaly detection [Hackathon · Team]
- **Repo:** github.com/Yogendergodara/flytbase-prep
- **One line:** Real-time anomaly detection in drone and CCTV video: cheap stages pick the suspicious moments, a fine-tuned vision-language model judges and explains them.
- **Key idea:** cascade (sample → YOLO → tracker → event rules → VLM) so the expensive model sees ~8 moments instead of 18,000 frames (≈2,000× fewer VLM calls, design estimate).
- **Numbers:** 12 anomaly classes · Qwen2.5-VL-3B in 4-bit (~7 GB → ~2.5 GB) · hazard screen ~1.2 ms/image · 37 tests passing · team's combined submission **macro-F1 0.61**
- **Credit:** LoRA checkpoint and the 0.61 combined result are team work with Neeraj Gupta; the cascade, pipeline and submission tooling are mine.
- **Stack:** Python, YOLO11, ByteTrack/BoT-SORT, Qwen2.5-VL, QLoRA/PEFT, PyTorch, Kaggle GPUs
- **Source:** repo README; teammate's PROGRESS.md for team scores

### 3.7 CIFAR-10 CNN: train → calibrate → serve [Personal]
- **Repo:** github.com/Yogendergodara/Cnn_Models
- **One line:** A ResNet built from scratch in PyTorch, taken all the way to a calibrated, tested, containerised API.
- **Numbers:** **86.44% test accuracy** (0.31M params, 30 epochs on CPU, ~45 min) · calibration error **0.098 → 0.0086** after temperature scaling · ONNX export with parity check · release gate (accuracy ≥ 85%, ECE ≤ 0.05)
- **Stack:** PyTorch, ONNX Runtime, FastAPI, Prometheus, Docker
- **Source:** `runs/resnet_small_cpu_20261014_153653/test_report.json`

### Research & Contract Review Agents [Team] (8th on the site, added 2026-12-26)
- **Repo:** github.com/Yogendergodara/agentic_research_contract
- **Team:** built with one teammate. No person or company is named on the site.
- **One line:** Two LangGraph agents behind one API: one for legal research, one for reviewing contracts against policy.
- **My part (from the commit history):** the document indexing and search library, plus retrieval and reporting in the contract review agent.
- **Numbers:** none. The repo publishes no measured result.
- **Stack:** Python, LangGraph, FastAPI, PostgreSQL, pgvector, MCP
- **Source:** repo README (architecture) and code

### 3.8 Site taglines (schema: 40–110 characters, one line on the card)

The "One line" texts above are longer than the schema allows; they are used as the start of each project's `problem` text. Cards use these:

| Project | Tagline |
|---|---|
| Campaign Budget Agent | Decides which ads to fund for 30 campaigns, with Python owning every number. |
| AlphaDesk | Ranks 500 NSE stocks to a top 10 with LLM analysts, and can never place an order. |
| BreachPath | Finds every attack path from a leaked key and proves the smallest safe fix. |
| Buy or Wait | Decides if you can safely afford a purchase: pay now, split it, wait or skip. |
| Hydra | One shared encoder with 7 heads finds PII, PCI and secrets in Indian-language text. |
| FlytBase | Cheap vision stages pick the suspicious moments; a fine-tuned VLM judges drone video. |
| CIFAR-10 CNN | A ResNet trained on CPU, calibrated, exported to ONNX and served as a tested API. |
| Research & Contract Review Agents | Two LangGraph agents behind one API, one for legal research and one for reviewing contracts against policy. |

`kind` per project: Campaign Budget Agent `hackathon` · AlphaDesk `personal` · BreachPath `hackathon` · Buy or Wait `hackathon` (+ `silver-medal` badge) · Hydra `personal` (+ `research` badge) · **FlytBase `team`** (+ `hackathon` badge, `credits` naming Neeraj Gupta) · CIFAR-10 CNN `personal` · Research & Contract Review Agents `team` (`credits` name nobody).

### 3.9 Numbers shown on the project cards and case studies (Phase 2)

Written 2026-12-26 from the project files; each row is a `metrics` entry in `src/content/projects/<slug>/index.mdx`. The source is a path on `github.com/Yogendergodara/`. The exact quote that shows the number is in `scripts/source-evidence/<slug>.json`, and `node scripts/verify-sources.mjs` re-checks every row against GitHub (**38/38 metrics and 109/109 evidence entries confirmed on 2026-12-26**). Numbers that are not in §3 above were verified in the project's own README, not taken from this file.

| Project | Value | Label | Source |
|---|---|---|---|
| Campaign Budget Agent | 335 | tests passing | campaign-budget-agent#9-testing |
| Campaign Budget Agent | 500 PASS | independent evaluator, 0 WARN, 0 FAIL | campaign-budget-agent#8-the-evaluator |
| Campaign Budget Agent | $0.00 | estimated cost of the 500-request run | campaign-budget-agent#10-results-cost-and-known-limitations |
| Campaign Budget Agent | 37/37 | worked sample plans matched exactly | campaign-budget-agent#8-the-evaluator |
| Campaign Budget Agent | 553,380 | tokens for the whole run (exact; §3.1 said ~553K) | campaign-budget-agent#10-results-cost-and-known-limitations |
| AlphaDesk | 500 → 10 | symbols narrowed over 4 stages | nse-analyst-desk#the-core-idea |
| AlphaDesk | 5 + 1 | analyst agents + one chief | nse-analyst-desk#layout |
| AlphaDesk | CI-enforced | no order-placement path can merge | nse-analyst-desk/blob/main/backend/tests/test_architecture.py |
| AlphaDesk | 2 / 11 | MCP servers / tool domains | nse-analyst-desk#layout |
| AlphaDesk | 1,000 | labelled outcomes before ML trains | nse-analyst-desk#known-limitations |
| BreachPath | 2 edges | smallest safe fix for scenario S2 | breachpath#the-30-second-story-scenario-s2 |
| BreachPath | 23/23 | business needs still work after the fix | breachpath#screenshots |
| BreachPath | 0 | other users lose access (collateral, S2) | breachpath#the-30-second-story-scenario-s2 |
| BreachPath | 7 of 7 | scenarios with a safe fix found (fast mode) | breachpath#evaluation |
| BreachPath | 8 scenarios | scored against 4 baselines | breachpath#screenshots |
| BreachPath | 111.8 ms | fast-mode p95, S1–S8 × 5, laptop | breachpath#latency |
| Buy or Wait | Rank 108 | Silver Medal, HackerRank Orchestrate (repo description, which the owner edited on 2026-12-26 to read "Silver Medal, rank 108, HackerRank Orchestrate Sept 2026") | buy-or-wait-financial-agent |
| Buy or Wait | 107 | tests passing, offline, no API key | buy-or-wait-financial-agent#tests-and-evaluation |
| Buy or Wait | 20/25 | status exact match, offline, n=25 | buy-or-wait-financial-agent#tests-and-evaluation |
| Buy or Wait | 250 | requests answered, one CSV row each | buy-or-wait-financial-agent#quick-start-with-docker |
| Buy or Wait | 12 | output guardrails per row | buy-or-wait-financial-agent#how-it-works |
| Hydra | 7 | detection heads on one encoder | hydra-sensitive-data-detection/blob/main/docs/ARCHITECTURE_AND_ACCURACY.md |
| Hydra | 1024-d | shared MuRIL Large encoder | hydra-sensitive-data-detection/blob/main/docs/ARCHITECTURE_AND_ACCURACY.md |
| Hydra | 11 | XGBoost models in the optional layer | hydra-sensitive-data-detection#optional-second-stage-approach-3-with-xgboost |
| Hydra | 11 | Indian languages in phase-1 training | hydra-sensitive-data-detection#training-pipeline |
| Hydra | 3 | automated training phases | hydra-sensitive-data-detection#train |
| FlytBase | 0.61 | macro-F1 (team submission) | flytbase-prep#results-and-honest-status |
| FlytBase | 1.2 ms | hazard screen per image | flytbase-prep#results-and-honest-status |
| FlytBase | 37 | unit tests passing | flytbase-prep#results-and-honest-status |
| FlytBase | ~2,000× | fewer VLM calls (design estimate) | flytbase-prep#the-key-idea-dont-run-the-expensive-model-on-every-frame |
| FlytBase | ~7 → ~2.5 GB | Qwen2.5-VL-3B size, 4-bit | flytbase-prep#architecture |
| FlytBase | 12 | anomaly classes | flytbase-prep#hackathon-task-12-class-video-classification |
| CIFAR-10 CNN | 86.44% | test accuracy (10,000 images) | Cnn_Models#results |
| CIFAR-10 CNN | 0.098 → 0.0086 | ECE before → after temperature scaling | Cnn_Models#results |
| CIFAR-10 CNN | ~45 min | CPU training, 30 epochs | Cnn_Models#results |
| CIFAR-10 CNN | ~0.31M | ResNet parameters | Cnn_Models#results |
| CIFAR-10 CNN | 0.864 | macro F1 on the test set | Cnn_Models#results |

Corrections to the project facts above, found while reading the READMEs: Buy or Wait's stack is LangGraph + Mistral `ministral-14b` (text) + Gemini 2.5 Flash through OpenRouter (vision), not "Mistral API" alone; its README reports offline-mode scores only (20/25 status, 4/25 safe amount on the 25 labelled rows), no score for the submitted LLM-enabled run. The site shows the 20/25 status metric only (owner decision 2026-12-26); the 4/25 safe-amount figure appears once, as an honest limitation. Other numbers used in the case-study prose (not metrics) are in the evidence files with their sources.

### 3.10 Terminal replay lines (on the home page since Phase 4; owner approved 2026-12-26)

Shown on the site with one source line (evaluation.md · README §8) and without the markdown `###` of line 4.

Campaign Budget Agent, independent evaluator. Each line is copied character for character from the cited GitHub file; `pnpm verify:sources` re-checks all six against GitHub (6/6 on 2026-12-26). Source in code: `src/data/terminal.ts`.

| # | Line (word for word) | Source |
|---|---|---|
| 1 | `python code/evaluation/main.py` (typed) | README, section 8: https://github.com/Yogendergodara/campaign-budget-agent#8-the-evaluator |
| 2 | `Run: 2026-12-13 16:39 · Cases: 500 · PASS 500 · WARN 0 · FAIL 0` | https://github.com/Yogendergodara/campaign-budget-agent/blob/main/code/evaluation/evaluation.md |
| 3 | `Allocations and unallocated exact: 37/37 · decision metrics: 37/37 · all three: 37/37` | same file |
| 4 | `### case_36 — PASS` | same file |
| 5 | `- L1 evidence ✔ 10 cited ids exist, are dated by 2026-12-16 and belong to the case; 10 tool calls in the trace` | same file |
| 6 | `- L3 decision ✔ $125 allocated + $0 unallocated = $125; 1 allocations within caps, limits and gates` | same file |

The report is the evaluator's own output file, committed in the repo. Lines 2-6 are lines of that report, not of the console; the README gives the command only.

## 4. Experience

**miniOrange** · SDE Intern (Jan 2026) → Software Development Engineer 1 (Jul 2026 – Present; current job)
- Built multi-agent workflows and RAG pipelines for document analysis (LangGraph, MCP, PostgreSQL, pgvector).
- Architected and built an autonomous document analysis agent end to end.
- Engineered a sensitive-data detection platform (Presidio, custom NER, FastAPI) and chose its models on precision and recall.
- Figures on the card: 6 months from Intern to SDE 1; 100+ regex recognisers; 5–6 NLP/NER models evaluated.
- Company work is described generically (owner, 2026-12-27). The resume's two percentage claims are off the site: no source (owner, 2026-12-27).

*(Source: resume; the promotion month from the owner. No code links: company work.)*

## 5. Skills

| Group | Skills |
|---|---|
| Agentic AI & LLMs | Multi-agent systems, LangGraph, MCP, RAG, pgvector, prompt & tool design, LLM evaluation |
| ML / Deep Learning | PyTorch, TensorFlow/Keras, Transformers, NER, QLoRA fine-tuning, XGBoost, model calibration, ONNX |
| Computer Vision | YOLO, object tracking, vision-language models |
| Backend | Python, FastAPI, REST/WebSocket, PostgreSQL, Redis, Java, Spring Boot |
| DevOps & Cloud | Docker, GitHub Actions, Oracle Cloud (OCI), Linux, pytest |

## 6. Achievements

- Silver Medal · Rank 108: HackerRank Orchestrate Hackathon, Sept 2026
- OCI 2025 Certified Architect Associate (Oracle)
- Google Cybersecurity Certificate · Cisco Ethical Hacker
- 400+ DSA problems (LeetCode 200+, GeeksforGeeks 200+)

## 7. Writing

- **"Fixing a Leaked Key Without Breaking the Company"**: how BreachPath uses FalkorDB, max-flow and sandbox verification. Links to `docs/blog.md` in the BreachPath repo for now (decision: owner, 2026-12-26); replace with a dev.to/Hashnode link if it is published later.

## 8. Open items (fix before launch)

| # | Item | Why |
|---|---|---|
| 1 | ~~Android Malware project: push it to GitHub, or remove its "GitHub Repo" link from the resume~~ **Done:** the repo is public (owner's other account); not one of the 7 site projects | Resume link is valid |
| 2 | AlphaDesk: remove the local tooling config file from the repo, add description + topics | Same clean-up as the other repos |
| 3 | Add description + topics to buy-or-wait, hydra, flytbase-prep, Cnn_Models; fix BreachPath's wrong `langgraph` topic | Repos are linked from every project card |
| 4 | Private repo housekeeping (done by owner) | Keeps non-portfolio repos off the public profile |
| 5 | LinkedIn URL and preferred email for the Contact section | Needed for Hero and Contact |
| 6 | Decide: custom domain now or later | Affects resume link |
| 7 | Get exact Buy or Wait accuracy/score numbers if any exist | Only the medal is verified today |
