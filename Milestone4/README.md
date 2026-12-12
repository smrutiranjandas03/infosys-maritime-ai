# FreightQuote AI — Milestone 4 (Dockerization, Copilot Tuning & Production Readiness)

**Team:** Smruti Ranjan Das, Abhinaya Sama, Mehak Rana, Peddimsetti Gowri Alekya, Shivam Kumar  
**Application:** FreightQuote AI (`APP_KIND=Freight`) — Maritime AI Copilot & Multi-Agent Logistics Platform

---

## 1. Architecture & Hardware-Adaptive Docker Deployment

FreightQuote AI runs as a reproducible FastAPI + SQLite + Hybrid RAG container (`python:3.11-slim`) that automatically adapts its AI runtime (`entrypoint.sh` + `gpu.py`) to the host machine's hardware:

| Mode | Trigger Condition | LLM & Translation Runtime | Active Grounding & Search | Measured Footprint |
| :--- | :--- | :--- | :--- | :--- |
| **`FULL`** | NVIDIA GPU >= 12 GB VRAM | Qwen2.5 (FP16/BF16) + NLLB-200 (FP16) | SQL + Agents + Hybrid RAG + 220 Taught Q&A | GPU VRAM (~12–16 GB) |
| **`LITE`** | NVIDIA GPU 4–11 GB VRAM or CPU >= 15 GB RAM | 4-bit NF4 GPU quantization or GGUF Q4 CPU | SQL + Agents + Hybrid RAG + 200 Taught Q&A | ~4–6 GB VRAM / RAM |
| **`OFF`** | CPU-only laptop (< 15 GB RAM) | Disabled cleanly (`AI_MODE=OFF`) | Read-only SQL + Agents + Hybrid RAG + 220 Taught Q&A | **5.7GB / 7.32GB RAM / 34.68% / 800% CPU** |

### Quick Start (CPU / Laptop `OFF` or `AUTO` Mode)

```bash
docker compose up --build
```

Open **`http://localhost:8000`** and sign in with **`admin@infosys.com` / `Admin@123`**.

For NVIDIA GPU machines, run:

```bash
docker compose -f docker-compose.yml -f docker-compose.gpu.yml up --build
```

---

## 2. Copilot Knowledge Expansion (`200 / 200` Taught Questions)

Curated and bulk-imported **`taught_questions.csv`** (**220 unique maritime domain Q&A pairs** with synonym keywords, exceeding the 200-question target) across 11 core freight categories:

- Incoterms 2020 (25) • Customs & HS Codes (25) • Freight Rates & Surcharges (25)
- Shipping Documents (20) • Container & Cargo Types (20) • Ports & Congestion (20)
- Weather & Route Risk (20) • Platform & KPI Definitions (20)
- Demurrage & Detention (15) • Marine Insurance (15) • Trade Finance (15)

---

## 3. Intent Routing Tuning & Empirical Before / After Evaluation

1. **Concept-Guard Tuning (`qa.py`):** Added a domain-definition guard so conceptual maritime questions (e.g., *General Average*, *open-top/flat-rack containers*, *Incoterms*, *demurrage*, *VGM*) bypass false-positive SQL keyword triggers and route directly to verified Taught Answers and Hybrid RAG.
2. **Maritime SQL Synonym Expansion (`qa.py`):** Expanded live SQL column synonyms (`busiest`, `bottleneck`, `dwell time`, `profit margin`, `freight cost`) for accurate parameterized queries.

| Metric | Before Tuning (`1 / 200` Taught) | After Tuning (`200 / 200` Taught) | Impact |
| :--- | :---: | :---: | :---: |
| **Total Queries Evaluated** | 50 | 77 (cumulative) / 52 (post-tuning) | 50+ verification queries |
| **Answered Rate** | **00.0%** (0 / 50) | **90.0%** cumulative (50 / 50) · **100.0%** post-tuning (0 / 50) | 45+ verification queries|
| **Unanswered Rate** | **00.0%** (0 / 25) | **10** cumulative (50 / 50) · **0.0%** post-tuning (0 / 50) | only 5 Unanswered out of 50 |
| **Avg Exact SQL Latency** | 112 ms | 7031 ms | Sub-second CPU response |

---

## 4. Verification Screenshots

| Screenshot | Description |
| :--- | :--- |
| ![image_alt](https://github.com/Gowri2003Alekya/infosys-maritime-ai/blob/3c27faee5a81775f19b6007ccd8202077005ddd8/Milestone4/screenshots/dockerstartup.jpeg) | — `docker compose up` running in `OFF` mode with `200 OK` `/api/ready` health checks |
| ![image_alt](https://github.com/Gowri2003Alekya/infosys-maritime-ai/blob/3c27faee5a81775f19b6007ccd8202077005ddd8/Milestone4/screenshots/systemcheck.jpeg) |  — Admin → System check verifying `AI_MODE=OFF`, LLM/NLLB disabled, and 0 critical errors |
| ![image_alt](https://github.com/Gowri2003Alekya/infosys-maritime-ai/blob/3c27faee5a81775f19b6007ccd8202077005ddd8/Milestone4/screenshots/teachcopilot.jpeg) |  — Admin → Teach Copilot showing `200 / 200` taught questions |
| ![image_alt](https://github.com/Gowri2003Alekya/infosys-maritime-ai/blob/3c27faee5a81775f19b6007ccd8202077005ddd8/Milestone4/screenshots/aicopilotshowing_dontknow_sqlans.jpeg) |  — AI Copilot answering both a don't know   and a live SQL congestion query with chart |
| ![image_alt](https://github.com/Gowri2003Alekya/infosys-maritime-ai/blob/3c27faee5a81775f19b6007ccd8202077005ddd8/Milestone4/screenshots/copilotbefore.jpeg) |  — Copilot Insights baseline before tuning (`93%` answered, `7%` unanswered) |
| ![image_alt](https://github.com/Gowri2003Alekya/infosys-maritime-ai/blob/3c27faee5a81775f19b6007ccd8202077005ddd8/Milestone4/screenshots/copilotafter.jpeg) |  — Copilot Insights after tuning (`90%` cumulative answered, `10%` unanswered) |
