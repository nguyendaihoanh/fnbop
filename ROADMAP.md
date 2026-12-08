# FnBOps Community Roadmap (Pure Open-Source)

**Project:** `fnbop` — Free & Open-Source F&B Workforce & Store Operations OS  
**License:** `AGPL-3.0-only` (100% Free Community Software — No Paid Tiers, No Cloud SaaS)  
**Scope:** Single-Store Local-First Edge POS & Mobile PWA (`data/fnbop.db`)

---

## 1. Completed Foundation (`v1.0` – `v1.1`)

- **Local-First Edge Architecture:** High-concurrency SQLite WAL (`data/fnbop.db`) with `busy_timeout = 30000ms`, zero external CDN dependencies (offline Solar Icons `CC BY 4.0`, Chart.js `MIT`, Inter `SIL OFL-1.1`), and zero telemetry ([`PRIVACY.md`](PRIVACY.md)).
- **1-Touch WiFi Geofenced Attendance:** Smartphone PWA clock-in/out with WAN/LAN/BSSID checks, 3-tier progressive PIN brute-force lockouts, and POS heartbeat replay protection.
- **Sub-50ms Automated Shift Roster:** MRV Heuristic + Kuhn's Augmenting Path (BFS-4) + 64-bit Bitmask conflict checks, Sunday auto-publish deadline, and 2-step peer shift swap.
- **Immutable Append-Only Payroll Ledger (`so_cai_luong`):** Integer VND arithmetic, SQLite `BEFORE UPDATE`/`BEFORE DELETE` abort triggers, `REVERSAL` adjustment entries, 50% deduction cap, `.xlsx` payroll export, 1080x1440 Retina VietQR PNG cards, and A5 PDF generation.
- **Zero-Prerequisite Cross-Platform Launchers (`v1.1`):**
  - Windows 1-Click [`run_windows.bat`](run_windows.bat) with automatic Python `3.12.10` Embeddable bootstrap, LAN IP display, and UCRT `TZ` UTC-fallback guard.
  - macOS [`run_mac.command`](run_mac.command) with multi-source Python `3.11+` discovery and Gatekeeper guidance.
  - Ephemeral `DEMO_SANDBOX_MODE` for safe public UI evaluation.
- **Automated Verification:** `482+` automated pytest & contract checks plus 8-tier Quality Gate with real Headless Chrome E2E verification.

---

## 2. Active Community Priorities (`v1.2+`)

- **Interactive CLI Setup (`fnbops init` / `fnbops backup`):** Terminal wizard for configuring store shifts, WiFi geofence, and scheduled offline backups cleanly without manual JSON/SQL edits.
- **In-App Backup & Restore UI:** 1-click download/verify of hot SQLite snapshots (`sqlite3.Connection.backup`) directly from the Admin Settings drawer for non-technical store owners.
- **mDNS Friendly Store URL Polish:** Improved zero-config `http://fnbops.local:8100` advertisement across Windows mDNS / macOS Bonjour so staff do not need to re-type LAN IPs.
- **Printer & Hardware Profiles:** Community presets for popular USB / TCP-`9100` K58/K80 thermal printers and RJ11 cash drawer pulse timings.
- **Storefront Translations:** Expanding bilingual UI completeness across community-contributed locales (`EN`, `VI`, and contributor PRs).
