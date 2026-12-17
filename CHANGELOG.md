# Changelog

All notable changes to **FnBOps** (`fnbop`) will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2026-12-17

### Added
- **Liquid26 Dual-Skin Mobile PWA (`Warm Mist Light` Default + `Obsidian Dark`):**
  - Introduced scoped `liquid26` UI layer (`frontend/liquid26.css`, `frontend/src/modules/liquid26Widgets.js`) defaulting to **Warm Mist Light** (`data-theme="light"`) with 1-tap `Sáng | Tối` segmented switch to **Obsidian Dark** and full instant fallback to the Classic skin via `?skin=classic` or Settings.
  - Bundled **Be Vietnam Pro** static WOFF2 font subsets (`frontend/fonts/bvp-*.woff2`, `89.5 KB`, `SIL OFL-1.1`) for 100% Zero-CDN offline Vietnamese typography, precached in `frontend/sw.js` (`fnbops-pwa-v12.0-liquid26`), and attributed in `THIRD_PARTY_NOTICES.md`.
  - Added bilingual (`VI`/`EN`) `l26.*` translation keys in `frontend/src/i18n/locales/{vi,en}/common.js`, a floating conditional shift timer pill (`#l26TopPill`), semi-circle check-in arc dial, slide-to-checkout gesture bar, burnt-terracotta wallet payslip card, 7-day interactive roster strip, and OSS multi-channel notification & Excel/POS Operations hub.
  - Added `tests/test_liquid26_dual_skin.js` and re-captured all 6 official `docs/images/*.webp` screenshots showing the new Warm Mist Light UI alongside Desktop Executive.
- **Safe Backup Retention Pruner (`scripts/prune_backups_safe.py`):** Added dry-run-by-default backup cleanup protecting `data/fnbop.db`, `-wal`/`-shm` journals, JSON seeds, and `.env` secrets.

### Fixed
- **Per-Month `wage_history` Isolation:** Updating a staff member's hourly rate with `effective_month` (e.g. `2026-11`) now backfills prior months into `staff_accounts.wage_history_json`, `previous_hourly_rate`, and `rate_effective_from` in SQLite (`backend/services/db/schema.py`, `staff_repo.py`, `routers/staff.py`, `payroll_calc.py`, and frontend `state.js` / `payslipModule.js`) so raising pay mid-year never retroactively alters historical payslips.
- **Unclamped Overtime Detection:** Restored `effective_duration_mins`, `scheduled_start`, `status`, and `is_hanging_pending` hydration in `backend/routers/fnb_ops.py` and `compute_unclamped_worked_mins()` in `payroll_calc.py` so shifts clamped at DB write time exceeding standard shift + `30m` buffer still surface in the `PENDING` OT approval queue while capping pay until approved.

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
