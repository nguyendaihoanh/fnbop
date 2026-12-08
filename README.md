<p align="center">
  <img src="docs/brand/logo-dark.svg" width="130" height="130" alt="FnBOps Logo" />
</p>

<h1 align="center">FnBOps</h1>

<p align="center">
  <strong>Open-Source Workforce Management, 1-Touch Attendance, Shift Scheduling & Immutable Payroll OS</strong><br>
  <em>Designed for F&B (Cafes, Restaurants, Bars) and Small-to-Medium Enterprises (SMEs)</em>
</p>

<p align="center">
  <a href="https://github.com/nguyendaihoanh/fnbop/actions/workflows/ci.yml"><img src="https://github.com/nguyendaihoanh/fnbop/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-AGPL%203.0-blue.svg" alt="License: AGPL-3.0" /></a>
  <a href="https://python.org"><img src="https://img.shields.io/badge/Python-3.11%2B-blue?logo=python&logoColor=white" alt="Python" /></a>
  <a href="https://fastapi.tiangolo.com"><img src="https://img.shields.io/badge/FastAPI-0.115%2B-009688?logo=fastapi&logoColor=white" alt="FastAPI" /></a>
  <a href="docs/ARCHITECTURE.md"><img src="https://img.shields.io/badge/SQLite-WAL%20Mode-003B57?logo=sqlite&logoColor=white" alt="SQLite" /></a>
  <a href="tests/"><img src="https://img.shields.io/badge/Tests-477%2B%20Passing-brightgreen" alt="Tests: 477+ Passing" /></a>
</p>

> **Languages:** [English](#english) | [Tiếng Việt](#tiếng-việt)

---

<a name="english"></a>
## English

### 1. Overview

**`fnbop` (FnBOps)** is an open-source workforce management (WFM), shift scheduling, POS cash drawer reconciliation, and automated payroll system built for Food & Beverage and retail stores (coffee shops, restaurants, bars, boba shops, bakeries).

Designed with an **Edge-First, Local-First & Zero-Telemetry Architecture**:
- **Standalone On-Premise (`100% Local-First`):** Runs natively on store POS terminals (Windows, macOS, Linux) with 100% offline capability using high-concurrency SQLite WAL (`data/fnbop.db`) and offline-cached PWA assets.
- **Full Data Sovereignty (Zero Telemetry / No Cloud SaaS):** Zero analytics, zero external CDN dependencies, and zero developer-hosted cloud database — keeping store and employee data strictly on your own hardware (aligned with **Vietnam Personal Data Protection Law 91/2025/QH15** and **Law on Data 60/2024/QH15**; see [`PRIVACY.md`](PRIVACY.md)).
- **Live Public Sandbox Demo ([`https://fnb.vnaigc.com`](https://fnb.vnaigc.com)):** Ephemeral showcase running `DEMO_SANDBOX_MODE=true` with synthetic data only (auto-wipes every 6 hours; do not enter real PII).

#### Core Capabilities
- **WiFi Geofenced 1-Touch Attendance:** Verifies store WiFi WAN IP / Access Point BSSID and prevents remote punch spoofing.
- **Automated Shift Roster Engine:** Assigns weekly shifts using Minimum Remaining Values (MRV), Kuhn's Augmenting Path (BFS depth 4), and 64-bit bitmask conflict checks (anti-clopening, skill coverage, fair-share quotas).
- **Append-Only Payroll Ledger:** Integer VND accounting backed by SQLite triggers that block `UPDATE` and `DELETE` on `so_cai_luong`, using `REVERSAL` entries for auditability.
- **POS Cash Closing & Hardware Integration:** Multi-shift cash drawer reconciliation, raw socket ESC/POS thermal receipt printing (TCP port `9100` / USB), and RJ11 cash drawer kick pulses.

<p align="center">
  <img src="docs/images/08_desktop_management_dashboard.webp" width="100%" alt="FnBOps Desktop Management Dashboard" />
</p>
<p align="center">
  <img src="docs/images/01_auth_gate_login.webp" width="19%" alt="Auth Gate" />
  <img src="docs/images/06_staff_attendance_tab.webp" width="19%" alt="1-Touch Attendance" />
  <img src="docs/images/03_roster_current_week_w44.webp" width="19%" alt="Weekly Shift Roster" />
  <img src="docs/images/05_manager_ops_overview.webp" width="19%" alt="Manager Operations" />
  <img src="docs/images/07_staff_nhanvien_payslip.webp" width="19%" alt="Thermal Payslip" />
</p>

---

### 2. System Architecture

```mermaid
graph TD
    Client["Clients: POS Kiosk / Mobile PWA (:8100) / Desktop Dashboard (/desktop.html)"]
    Gateway["FastAPI Backend (:8100)"]
    AuthContext["Auth Middleware: JWT HS256 + PBKDF2 PIN + RBAC"]

    subgraph StorageLayer ["Local-First SQLite WAL Storage"]
        LocalDB[("SQLite WAL: data/fnbop.db (busy_timeout=30s)")]
        Backup["Online Backup Engine (sqlite3.Connection.backup)"]
    end

    subgraph CoreEngines ["Core Domain Engines"]
        Roster["Roster Engine: MRV + Augmenting Path (BFS-4) + 64-bit Bitmask"]
        Ledger["Payroll Ledger: Append-Only (so_cai_luong Triggers)"]
        POSBridge["POS Bridge: Cash Closing + ESC/POS Print (:9100) + RJ11 Drawer"]
        ZaloGW["Optional Zalo Gateway Microservice (:8177)"]
    end

    Client --> Gateway
    Gateway --> AuthContext
    AuthContext --> LocalDB
    LocalDB --> Backup
    Gateway --> CoreEngines
```

---

### 3. Quickstart (Download & Run Out-of-the-Box)

#### Option A: 1-Click Native Launcher for Store Owners (Windows & macOS)

1. **Download code:** Click **Code -> Download ZIP** (or `git clone https://github.com/nguyendaihoanh/fnbop.git`) and extract to a folder (e.g. `C:\FnBOps` on Windows or `~/FnBOps` on macOS).
2. **Ensure Python 3.11+ is ready** (one-time setup):
   - **Windows:** No pre-installed Python needed — if Python 3.11+ is not found on the PC, [`run_windows.bat`](run_windows.bat) automatically downloads official **Python 3.12 Embeddable** locally into `python_runtime\` (zero admin rights required; requires Internet on first launch). Or install manually via [python.org](https://www.python.org/downloads/windows/).
   - **macOS:** Open Terminal and run `brew install python@3.12` (or install from [python.org](https://www.python.org/downloads/macos/); macOS built-in Python 3.9 is too old).
3. **Start the server:**
   - **Windows:** Double-click [`run_windows.bat`](run_windows.bat). If **Windows Defender Firewall** prompts, tick **Private networks** and click **Allow access** so staff phones on the shop WiFi can connect.
   - **macOS:** On a downloaded ZIP, **Right-click [`run_mac.command`](run_mac.command) -> Open** the first time to bypass macOS Gatekeeper (or run `xattr -dr com.apple.quarantine . && chmod +x run_mac.command && ./run_mac.command`), then double-click normally next time.
4. **Open on Store PC & Staff Phones:**
   - The terminal prints both `http://localhost:8100` (Store PC) and your LAN URL `http://<pos_lan_ip>:8100` (open on staff phones connected to the same store WiFi and tap **Add to Home Screen**).
   - **Security first:** Log in with `admin` / `1234`, change the `admin` PIN immediately, and verify your store WiFi IP in **Store Settings**. A unique 256-bit `JWT_SECRET_KEY` is generated automatically in `.env` on first startup.

#### Option B: Standard Python / Uvicorn (Linux / Terminal)
```bash
git clone https://github.com/nguyendaihoanh/fnbop.git && cd fnbop
python3 -m venv .venv
source .venv/bin/activate   # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8100
```
- **Mobile / Storefront UI:** `http://localhost:8100/`
- **Desktop Executive Dashboard:** `http://localhost:8100/desktop.html`
- **Health Check:** `http://localhost:8100/health` -> `{"status":"ok","service":"fnbops_backend"}`

#### Option C: Docker Compose
```bash
git clone https://github.com/nguyendaihoanh/fnbop.git && cd fnbop
docker compose up -d --build
curl http://localhost:8100/health
```

#### Option D: Install with an AI Coding Agent (Zero-Shot Setup)
Open this repository in Claude Code, Codex, Cursor, Antigravity, or Hermes and paste:
> *"Read `AGENTS.md`, `CLAUDE.md`, and `llms.txt`. Install Python 3.11+ dependencies in `.venv`, start `fnbop` locally on port `8100`, verify `/health` and `.env` random `JWT_SECRET_KEY`, and print the store LAN URL and default login checklist."*

---

### 4. Default Starter Accounts

| Role | Username | Default PIN | Permissions & Scope |
| :--- | :--- | :--- | :--- |
| **Store Owner (Admin)** | `admin` | `1234` | Full system administration, store config, payroll locks, ledger & financial reports |
| **Shift Manager** | `manager` | `8888` | Weekly shift scheduling, OT approval, peer-swap & attendance management |
| **Barista** | `phache` | `2222` | Bar check-in/out, shift registration & personal payslip |
| **Floor Staff** | `nhanvien` | `1111` | Service check-in/out, shift registration & personal payslip |

---

### 5. Documentation

- [AI Agent Context (`llms.txt`)](llms.txt), [AI Coding Agent Quickstart (`CLAUDE.md`)](CLAUDE.md) & [Developer Guide (`AGENTS.md`)](AGENTS.md)
- [Copyright Notices & Section 7 Additional Terms (`NOTICE`)](NOTICE)
- [Trademark Policy (`TRADEMARKS.md`)](TRADEMARKS.md)
- [Commercial Dual-Licensing & Copyright Policy (`COMMERCIAL_LICENSE.md`)](COMMERCIAL_LICENSE.md)
- [System Architecture (`docs/ARCHITECTURE.md`)](docs/ARCHITECTURE.md)
- [REST API Reference (`docs/API.md`)](docs/API.md)
- [Deployment & POS Hardware Guide (`docs/DEPLOYMENT.md`)](docs/DEPLOYMENT.md)
- [Development Roadmap (`ROADMAP.md`)](ROADMAP.md)
- [Privacy, Zero-Telemetry & Data Sovereignty (`PRIVACY.md`)](PRIVACY.md)
- [Security Policy (`SECURITY.md`)](SECURITY.md)
- [Contributing Guidelines (`CONTRIBUTING.md`)](CONTRIBUTING.md) & [Code of Conduct (`CODE_OF_CONDUCT.md`)](CODE_OF_CONDUCT.md)
- [Changelog (`CHANGELOG.md`)](CHANGELOG.md)
- [Third-Party Notices & Disclaimers (`THIRD_PARTY_NOTICES.md`)](THIRD_PARTY_NOTICES.md)

---

### 6. Licensing, Third-Party Integration & Legal Disclaimers

- **Open-Source License (`AGPL-3.0-only`):** `FnBOps` (`backend/`, `frontend/`, and `backend/zalo_gateway/`) is Copyright (C) 2026 **Nguyen Dai Hoanh (VNAIGC — VNAIGC DRONE & TECH CO., LTD, Tax ID: `4101699631`)** and licensed under the [GNU Affero General Public License v3.0 only (`AGPL-3.0-only`)](LICENSE). Independent stores and developers can deploy and run the software free of charge. Under **AGPL-3.0 Section 13**, any party that modifies `FnBOps` and provides network access to users (including SaaS or LAN web access) must make the complete Corresponding Source of the modified version publicly available under `AGPL-3.0-only` and preserve all original copyright notices and UI source links (**Section 7b**). Any violation automatically terminates your license rights immediately under **Section 8**.
- **Commercial Dual-Licensing (SaaS / OEM / White-Label):** Organizations wishing to embed `FnBOps` into closed-source POS products, deploy proprietary multi-tenant SaaS offerings, rebrand/white-label the UI, or operate without AGPL-3.0 source-disclosure obligations must obtain a prior written **Commercial License** from **Nguyen Dai Hoanh (VNAIGC)** via **`hoanh@vnaigc.com`**. See [`COMMERCIAL_LICENSE.md`](COMMERCIAL_LICENSE.md) for the complete bilingual legal policy and Vietnam IP Law enforcement provisions.
- **Third-Party Messaging Boundary (`Zalo` / `zca-js`):**
  - Core `FnBOps` runs 100% standalone without Zalo Gateway. `backend/zalo_gateway` (`:8177`) is an **optional, disabled-by-default** out-of-process adapter communicating solely over standard HTTP JSON (`ZALO_GATEWAY_URL`). Third parties developing an independent, clean-room Zalo Official Account (OA) / Cloud ZNS service over this HTTP webhook boundary are not subject to AGPL-3.0 on their separate service, whereas direct modifications to `backend/zalo_gateway/server.js` remain governed by `AGPL-3.0-only`.
  - **"Zalo"** is a registered trademark of **VNG Corporation**. `FnBOps` is independent and not affiliated with or endorsed by VNG/Zalo. Because `zca-js` (`MIT`) emulates personal Zalo Web sessions, operators enabling it assume sole responsibility for Zalo Terms of Service compliance and personal data consent (**Vietnam Decree 13/2023/ND-CP & GDPR**). Enterprise chains should use official **Zalo Cloud ZNS / OA APIs**. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for full attributions (including Solar Icons by 480 Design under `CC BY 4.0`).

---

<a name="tiếng-việt"></a>
## Tiếng Việt

### 1. Tổng Quan Hệ Thống

**`fnbop` (FnBOps)** là hệ thống mã nguồn mở quản trị nhân sự (WFM), xếp ca tự động, đối soát két tiền POS và tính lương thời gian thực dành cho ngành F&B và bán lẻ (Quán cà phê, Nhà hàng, Trà sữa, Bar Lounge, Tiệm bánh).

Thiết kế theo kiến trúc **100% Local-First & Bảo Mật Chủ Quyền Dữ Liệu (Zero Telemetry)**:
- **Chạy độc lập tại quán (`100% Local-First`):** Chạy trực tiếp trên máy thu ngân POS (Windows, macOS, Linux), hoạt động ngay cả khi mất Internet nhờ cơ sở dữ liệu SQLite WAL (`data/fnbop.db`) và PWA Offline Cache.
- **Toàn quyền chủ quyền dữ liệu (Không Cloud SaaS / Không Telemetry):** Không thu thập số liệu sử dụng, không phụ thuộc CDN ngoài và không gửi dữ liệu nhân sự lên máy chủ bên thứ ba — giúp chủ quán chủ động tuân thủ **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15** và **Luật Dữ liệu 60/2024/QH15** (xem [`PRIVACY.md`](PRIVACY.md)).
- **Bản Demo trải nghiệm công khai ([`https://fnb.vnaigc.com`](https://fnb.vnaigc.com)):** Chỉ dùng dữ liệu giả lập mẫu, tự động xóa sạch mỗi 6 giờ (tuyệt đối không nhập dữ liệu thật).

#### Tính Năng Cốt Lõi
- **Chấm công 1-chạm xác thực WiFi quán:** Đối chiếu IP WAN / BSSID của router quán, chặn chấm công từ xa ngoài phạm vi cửa hàng.
- **Động cơ xếp ca tự động:** Kết hợp Heuristic MRV, thuật toán đường tăng luồng Kuhn's Augmenting Path (BFS-4) và kiểm tra xung đột Bitmask 64-bit (chống ca gãy clopening, cân bằng số ca tối thiểu, phân bổ đa kỹ năng Pha chế/Phục vụ).
- **Sổ cái tiền lương bất biến (`so_cai_luong`):** Hạch toán số nguyên VNĐ, SQLite Triggers chặn lệnh `UPDATE` và `DELETE`, xử lý điều chỉnh bằng bút toán đảo (`REVERSAL`).
- **Chốt két POS & Kết nối phần cứng:** Đối soát tiền mặt cuối ca/cuối ngày, hỗ trợ in nhiệt ESC/POS qua LAN (Port `9100`) / USB và kích mở ngăn kéo đựng tiền RJ11.

---

### 2. Khởi Chạy Nhanh (Tải Về Chạy Ngay Trên Windows & macOS)

#### Cách 1: Chạy 1-Click Dành Cho Chủ Quán (Windows & macOS)

1. **Tải mã nguồn:** Nhấn **Code -> Download ZIP** trên GitHub (hoặc `git clone https://github.com/nguyendaihoanh/fnbop.git`), giải nén ra một thư mục (ví dụ `C:\FnBOps` trên Windows hoặc `~/FnBOps` trên macOS).
2. **Chuẩn bị Python 3.11+ (chỉ làm 1 lần đầu):**
   - **Windows:** Không bắt buộc cài sẵn Python — nếu máy POS chưa có Python 3.11+, file [`run_windows.bat`](run_windows.bat) sẽ **tự động tải bản Python 3.12 Portable chính thức** vào thư mục `python_runtime\` (không cần quyền Admin, chỉ cần Internet ở lần đầu chạy). Hoặc cài thủ công từ [python.org](https://www.python.org/downloads/windows/).
   - **macOS:** Mở Terminal chạy `brew install python@3.12` (hoặc tải từ [python.org](https://www.python.org/downloads/macos/), vì Python mặc định `3.9` của macOS quá cũ).
3. **Khởi động phần mềm:**
   - **Windows:** Nhấp đúp [`run_windows.bat`](run_windows.bat). Nếu **Windows Firewall** hỏi quyền mạng, chọn **Private networks** -> **Allow access** để điện thoại nhân viên chấm công qua WiFi quán.
   - **macOS:** Với file tải ZIP lần đầu bị Gatekeeper chặn, **Chuột phải vào [`run_mac.command`](run_mac.command) -> Open** (hoặc mở Terminal tại thư mục và chạy `xattr -dr com.apple.quarantine . && chmod +x run_mac.command && ./run_mac.command`). Những lần sau chỉ cần nhấp đúp.
4. **Truy cập trên máy POS & điện thoại nhân viên:**
   - Màn hình terminal sẽ tự in ra địa chỉ cục bộ `http://localhost:8100` và địa chỉ WiFi nội bộ `http://<ip_may_pos>:8100` — mở link này trên điện thoại nhân viên cùng WiFi quán và chọn **Thêm vào Màn hình chính (Add to Home Screen)**.
   - **Lưu ý bảo mật:** Lần khởi chạy đầu tiên hệ thống tự sinh file `.env` kèm khóa `JWT_SECRET_KEY` 256-bit ngẫu nhiên. Sau khi đăng nhập `admin` / `1234`, hãy **đổi mã PIN `admin` ngay** trong phần quản trị.

#### Cách 2: Chạy Qua Terminal / Uvicorn (Linux / Dev)
```bash
git clone https://github.com/nguyendaihoanh/fnbop.git && cd fnbop
python3 -m venv .venv
source .venv/bin/activate   # Trên Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8100
```
- **Giao diện Mobile / Quầy:** `http://localhost:8100/`
- **Giao diện Quản trị Desktop:** `http://localhost:8100/desktop.html`
- **Kiểm tra trạng thái (Health):** `http://localhost:8100/health`

#### Cách 3: Chạy Bằng Docker Compose
```bash
git clone https://github.com/nguyendaihoanh/fnbop.git && cd fnbop
docker compose up -d --build
curl http://localhost:8100/health
```

#### Cách 4: Nhờ AI Agent Tự Cài Đặt (Claude Code / Codex / Cursor / Antigravity / Hermes)
Mở thư mục repo bằng AI Agent bất kỳ và gửi lệnh:
> *"Đọc `AGENTS.md`, `CLAUDE.md` và `llms.txt`. Cài đặt môi trường `.venv` (Python >= 3.11), khởi chạy `fnbop` trên cổng `8100`, kiểm tra `/health` trả HTTP 200 và `.env` đã sinh `JWT_SECRET_KEY` 64 ký tự hex ngẫu nhiên, sau đó in URL WiFi nội bộ để tôi mở trên điện thoại."*

---

### 3. Tài Khoản Mặc Định (4 Vai Trò Chuẩn)

| Vai Trò | Tài Khoản | Mã PIN | Phạm Vi Quyền Hạn |
| :--- | :--- | :--- | :--- |
| **Chủ Quán (Admin)** | `admin` | `1234` | Toàn quyền cấu hình quán, quản lý nhân sự, khóa kỳ lương, kiểm toán sổ cái |
| **Quản Lý Ca (Manager)** | `manager` | `8888` | Xếp lịch ca tuần, duyệt tăng ca (OT), duyệt đổi ca và giám sát chấm công |
| **Nhân Viên Pha Chế** | `phache` | `2222` | Chấm công ca Bar, đăng ký lịch tuần và xem phiếu lương cá nhân |
| **Nhân Viên Phục Vụ** | `nhanvien` | `1111` | Chấm công phục vụ, đăng ký lịch tuần và xem phiếu lương cá nhân |

---

### 4. Kiểm Thử & Chất Lượng Mã Nguồn

Mọi bài kiểm thử trong `tests/conftest.py` đều chạy trong môi trường cô lập (sandbox `/tmp`), bảo vệ 100% cơ sở dữ liệu `data/fnbop.db`:

```bash
# Chạy toàn bộ 440+ bài kiểm thử tự động
PYTHONPATH=.:backend pytest tests/ -q

# Chạy cổng kiểm soát chất lượng tự động
bash scripts/quality_gate.sh

# Đóng gói tài nguyên Frontend PWA
node frontend/build.js
```

---

### 5. Giấy Phép Bản Quyền, Cấp Phép Kép & Bảo Vệ Thương Hiệu

- **Giấy phép Mã nguồn mở (`AGPL-3.0-only`):** Toàn bộ mã nguồn `FnBOps` (`backend/`, `frontend/`, `backend/zalo_gateway/`) thuộc bản quyền của **Nguyễn Đại Hoành (`CÔNG TY TNHH THIẾT BỊ BAY VÀ CÔNG NGHỆ VNAIGC` — MST: `4101699631`)** và được bảo hộ theo **Luật Sở hữu trí tuệ Việt Nam (sửa đổi 2022)**, **Nghị định 17/2023/NĐ-CP** cùng giấy phép [GNU Affero General Public License v3.0 only (`AGPL-3.0-only`)](LICENSE) và điều khoản bổ sung tại [`NOTICE`](NOTICE). Các cửa hàng tự vận hành và lập trình viên cộng đồng được sử dụng hoàn toàn miễn phí khi tuân thủ các điều kiện:
  1. **Công khai mã nguồn khi chạy qua mạng (Điều 13 AGPL-3.0):** Khi sửa đổi phần mềm và cung cấp quyền truy cập qua mạng (Internet, Cloud SaaS hoặc LAN), bắt buộc phải cung cấp toàn bộ mã nguồn tương ứng theo giấy phép `AGPL-3.0-only`.
  2. **Ghi công tác giả và nguồn gốc (Điều 7b & 7c AGPL-3.0):** Giữ nguyên dòng ghi công `Powered by FnBOps - Nguyen Dai Hoanh (VNAIGC)` và liên kết mã nguồn trên giao diện đăng nhập và chân trang; các bản sửa đổi phải được đánh dấu rõ ràng.
  3. **Chính sách nhãn hiệu (Điều 7e AGPL-3.0):** Giấy phép AGPL-3.0 không cấp quyền sử dụng tên và logo `FnBOps` cho mục đích thương mại hoặc làm nhãn hiệu riêng. Chi tiết xem tại [`TRADEMARKS.md`](TRADEMARKS.md).
- **Giấy phép Thương mại Doanh nghiệp (`Commercial License`):** Các đơn vị POS/OEM muốn đóng mã nguồn, triển khai Cloud SaaS thu phí mà không công khai mã nguồn, hoặc phát hành theo thương hiệu riêng bắt buộc phải ký Hợp đồng Cấp phép Thương mại bằng văn bản với **Nguyễn Đại Hoành (VNAIGC)** qua email **`hoanh@vnaigc.com`**. Chi tiết xem tại [`COMMERCIAL_LICENSE.md`](COMMERCIAL_LICENSE.md).
- **Ranh giới Tích hợp Zalo / `zca-js` & Dữ liệu Cá nhân:**
  - Hệ thống lõi `FnBOps` hoạt động độc lập 100% mà không bắt buộc bật Zalo Gateway. Module `backend/zalo_gateway` (`:8177`) là trình kết nối tùy chọn (tắt mặc định) giao tiếp qua giao thức HTTP JSON chuẩn (`ZALO_GATEWAY_URL`). Bên thứ ba tự phát triển độc lập dịch vụ Zalo Official Account (OA) / Cloud ZNS riêng kết nối qua cổng HTTP này không bị lây nhiễm `AGPL-3.0`; ngược lại, mọi chỉnh sửa trực tiếp trên `backend/zalo_gateway/server.js` phải tuân thủ `AGPL-3.0-only`.
  - **"Zalo"** là nhãn hiệu đã đăng ký của **Công ty Cổ phần VNG (VNG Corporation)**; `FnBOps` hoàn toàn độc lập và không có liên kết hay chứng thực từ VNG/Zalo. Do `zca-js` (`MIT`) sử dụng phiên Zalo Web cá nhân, đơn vị vận hành tự chịu 100% trách nhiệm tuân thủ Điều khoản Sử dụng của Zalo cũng như nghĩa vụ xin sự đồng ý xử lý dữ liệu cá nhân của người lao động theo **Nghị định 13/2023/NĐ-CP**. Xem chi tiết ghi công thư viện thứ ba (bao gồm bộ Solar Icons của 480 Design theo `CC BY 4.0`) tại [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
