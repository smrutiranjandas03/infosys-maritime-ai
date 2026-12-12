# FreightQuote AI — Docker edition

Extract this folder and open PowerShell in it. Install and start Docker Desktop (Linux containers). The included .env is a blank-secret demo configuration. For the first test set AI_MODE=off in .env if you want to avoid model downloads.

```powershell
docker compose up -d --build
docker compose logs -f app
```
Open http://localhost:8000. Demo administrator: admin@infosys.com / Admin@123. Local demo only; change DEMO_MODE to 0 and configure a strong ADMIN_PASSWORD before exposing the service. Do not commit .env. The JWT secret is generated and persisted if left blank.

## GPU
Install NVIDIA drivers and configure Docker GPU support (WSL2 on Windows). Use both compose files:
```powershell
docker compose -f docker-compose.yml -f docker-compose.gpu.yml up -d --build
```
CPU and GPU builds use different image variants. Auto selects FULL at 12 GiB VRAM, LITE at 4 GiB or more VRAM or approximately 16 GB container-visible RAM, otherwise OFF. GPU FULL uses Qwen 3B (7B at 22 GiB) and NLLB FP16; GPU LITE uses NF4; CPU LITE uses Qwen GGUF Q4 and disables translation. OFF uses SQL, taught answers and lexical BM25 RAG. Dense embeddings and reranking are disabled in this adaptation to conserve memory. Model loading is asynchronous and caught loading errors trigger fallback; OS-level OOM kills and runtime inference failures cannot be guaranteed recoverable. Internet access is needed for initial model downloads. Explicit mode overrides are available in .env.

## Knowledge and backups
Copy the RAG notebook output into knowledge/synthetic_kb/all_chunks.jsonl (or knowledge/faiss_indexes/*_chunks_meta.json). The RAG builder output was not supplied. In Admin / System check verify the folder and imported chunk count; use AI Copilot / Knowledge base / Reload my Drive RAG index to import. The folder is a local bind mount, not a live Google Drive connection. To use Drive, copy/sync its output to this folder on the host. Do not import an empty folder over an existing imported corpus.

SQLite and periodic online backups persist in app_data at /data and /data/backups. This removes the need for Colab PERSIST; it is not an off-site backup. Copy backups to a separate secure location, e.g. `docker compose cp app:/data/backups ./backups` and optionally sync that folder to Google Drive. Backups may contain sensitive data and authentication secrets. `docker compose down` preserves volumes; `docker compose down --volumes` deletes them, including the local backup and model cache.

## Verification
Run `docker compose ps`, `docker compose logs -f app`, `docker stats`, and `curl.exe http://localhost:8000/api/health`. Check Admin > System check for mode and model states. Repeat with AI_MODE=off, lite, full on suitable hardware, recreating the container after changing .env. Record startup seconds, memory, and answer latency for ten identical questions in benchmark.csv. The existing selftest.py can be run with `docker compose exec app python selftest.py http://localhost:8000 admin@infosys.com Admin@123` in demo mode.

## Dependencies
Web/security: FastAPI, uvicorn, PyJWT, python-multipart, requests, httpx. Data/ML: pandas, numpy, scipy, scikit-learn, joblib, vaderSentiment, tabulate. Agents: langgraph. AI/RAG: torch, transformers, accelerate, sentence-transformers, sentencepiece, huggingface_hub, langdetect. Quantization: bitsandbytes (GPU), llama-cpp-python (CPU), pinned in Dockerfile. Documents/charts: pdfplumber, reportlab, matplotlib. Direct dependencies are pinned; transitive dependencies are not locked. After a successful build capture the full environment with `docker compose exec -T app pip freeze`.

## Source and limitations
Extracted Python, CSV and embedded frontend assets from Final_code.ipynb. CPU notebook provides the GGUF approach, not a benchmark of this app. Missing domain_franchise.py means only Freight is supported; optional legacy rag_engine.py is also absent. No RAG builder output or GPU benchmark notebook was provided. Docker is unavailable in the preparation environment; Python syntax and shell syntax were checked, but image build, live startup, GPU/CPU inference and benchmark timings are unverified. The original notebook's demo data and business logic are retained. This is a Docker-ready candidate, not a certified running image.
