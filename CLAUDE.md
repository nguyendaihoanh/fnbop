# CLAUDE.md — AI Coding & Deployment Agent Instructions (`fnbop`)

Read [`AGENTS.md`](AGENTS.md) and [`llms.txt`](llms.txt) before modifying code or deploying.

## Repository Identity
- **Project:** `fnbop` (FnBOps) — single-store self-hosted F&B Workforce Management, 1-Touch WiFi Attendance, AI Shift Roster & Immutable Payroll OS (`AGPL-3.0-only`).
- **Architecture:** **100% Local-First & Zero Telemetry** ([`PRIVACY.md`](PRIVACY.md)). All data stays in local SQLite WAL (`data/fnbop.db`). Never introduce cloud phone-home, multi-tenant SaaS billing, external CDNs, or hardcoded credentials.
- **UI Invariants (`.cursorrules`):** Offline bundled `<iconify-icon icon="solar:...">` only (verify icons exist in `frontend/vendor/solar-icons-bundle.js`), zero OS emojis in UI, full bilingual `VI/EN` (`frontend/src/i18n/`), Light/Dark theme tokens.

## Fast Install & Run (Out-of-the-Box)
- **macOS (requires Python >= 3.11):** `chmod +x run_mac.command && ./run_mac.command` (headlessly: `FNBOPS_NO_BROWSER=1 FNBOPS_NO_PAUSE=1 ./run_mac.command`)
- **Windows (zero-prerequisite — auto-downloads Python 3.12 Embeddable if missing):** `run_windows.bat` (headlessly: set `FNBOPS_NO_BROWSER=1` & `FNBOPS_NO_PAUSE=1`)
- **Docker:** `docker compose up -d --build`
- **Verify:** `curl -sf http://127.0.0.1:8100/health` returns `{"status":"ok","service":"fnbops_backend"}` and `.env` contains a generated 64-hex `JWT_SECRET_KEY`.
- **Starter accounts (change `admin` PIN immediately):** `admin`/`1234`, `manager`/`8888`, `phache`/`2222`, `nhanvien`/`1111`.

## Required Verification Before Any Commit or Push
1. If `frontend/src/*` changed, rebuild bundle: `node frontend/build.js` (and stage `frontend/dist/*`).
2. Contract & legal/offline-asset audit: `PYTHONPATH=.:backend .venv/bin/python scripts/audit_schema_contracts.py` (`Total=0`).
3. Lint: `.venv/bin/ruff check backend tests scripts`.
4. Full sandboxed test suite: `PYTHONPATH=.:backend .venv/bin/pytest tests/ -q --ignore=tests/test_live_system_readiness.py` + `for t in tests/test_*.js; do node "$t"; done`.
5. Never mutate tracked seed files in `data/` via tests.
