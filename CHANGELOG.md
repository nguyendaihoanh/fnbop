# Changelog

All notable changes to **FnBOps** (`fnbop`) will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-08

### Added
- **Zero-Prerequisite Windows & macOS Out-of-the-Box Launchers:**
  - `run_windows.bat` now automatically downloads official Python 3.12.10 Embeddable locally into `python_runtime\` when no Python 3.11+ exists, safely handles spaces in Windows user paths, installs dependencies with `--prefer-binary --no-build-isolation`, and prints the store's real LAN IP URL.
  - `run_mac.command` auto-discovers Homebrew / python.org Framework / system Python 3.11+ and recreates stale `.venv` environments automatically.
  - Windows UCRT timezone guard in `backend/main.py` prevents POSIX `TZ=Asia/...` strings from falling back to UTC on Windows POS machines.
- **Automated First-Boot `.env` & `JWT_SECRET_KEY` Bootstrap:** Fixed placeholder detection in `backend/services/auth.py` so starter `.env.example` values immediately bootstrap into a random 64-hex `JWT_SECRET_KEY` while staying fail-closed on empty keys.
- **Data Sovereignty & AI Agent Zero-Shot Guides:** Added `PRIVACY.md` (Zero-Telemetry, Law `91/2025/QH15` & `60/2024/QH15` alignment), `CLAUDE.md`, expanded `llms.txt`, hardware/LAN sizing in `docs/DEPLOYMENT.md`, and ROI/fit tables in `README.md`.
- **Fresh Generic Screenshots:** Re-captured all official Mobile PWA and Desktop screenshots using neutral `FnBOps Store Lounge` demo data.

### Changed & Fixed
- **Pure Open-Source Transition (`AGPL-3.0-only`):** Removed commercial dual-licensing files (`COMMERCIAL_LICENSE.md`) and aligned all repository documentation (`README.md`, `NOTICE`, `CONTRIBUTING.md`, `ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/API.md`, `/api/v1/license`) around 100% free single-store community software.
- **Mobile PWA UI & Console Polish:** Fixed topbar brand/role-badge overlap with the month selector on `390px` viewports, tightened Bento KPI headers to prevent label clipping, removed legacy hardcoded staff seed entries and raw OS emojis in mobile roster/desktop header controls, and eliminated unnecessary `HTTP 403` ledger fetches and pre-gesture `navigator.vibrate` warnings for `STAFF` users.

## [1.0.0] - 2026-10-29

### Added
- **Core Local-First Architecture:**
  - Standalone SQLite 3 backend with Write-Ahead Logging (`WAL`), `busy_timeout = 30000ms`, and single-store database (`data/fnbop.db`).
  - FastAPI RESTful API v1 with `114` audited endpoints and strict OpenAPI/SQL schema contracts.
- **Attendance & Store Operations:**
  - WiFi Geofenced 1-Touch Attendance with access point BSSID / LAN / WAN IP verification and anti-remote punch detection.
  - POS cash closing reconciliation with thermal receipt raw socket printing (TCP port `9100` / ESC/POS) and RJ11 cash drawer kick pulses.
- **Smart Shift Roster Engine:**
  - Conflict-free automated scheduling using Minimum Remaining Values (MRV) heuristic, Kuhn's Augmenting Path (BFS depth 4), and 64-bit conflict bitmasks.
  - Two-step peer shift swap with manager approval workflow and auto-publish deadline enforcement (`threading.RLock`).
- **Payroll & Accounting:**
  - Append-only immutable payroll ledger (`so_cai_luong`) backed by SQLite triggers blocking direct `UPDATE` and `DELETE`.
  - Idempotent accounting entries (`idempotency_key`), integer VND arithmetic, progressive late rules, and 50% deduction safety cap.
  - High-res 1080x1440 payslip PNG cards (with VietQR) and A5 PDF export using bundled `Inter v4.1 (SIL OFL-1.1)` fonts.
- **Frontend & PWA:**
  - Offline-capable Mobile PWA and Desktop Executive Dashboard built with vanilla ES Modules and bundled via `esbuild`.
  - Bilingual `VI/EN` support and self-hosted Solar Icons (`CC BY 4.0`) + Chart.js (`MIT`) with zero external CDN dependencies.
- **Legal & Governance:**
  - Verbatim `LICENSE` (`AGPL-3.0-only`), `NOTICE` (Section 7 attribution, modified-version marking, trademark reservation), `TRADEMARKS.md`, and `THIRD_PARTY_NOTICES.md`.
