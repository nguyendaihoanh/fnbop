<p align="center">
  <img src="docs/brand/logo-dark.svg" width="130" height="130" alt="FnBOps Logo" />
</p>

<h1 align="center">FnBOps</h1>

<p align="center">
  <strong>Open-Source Workforce Management, 1-Touch Attendance, Shift Scheduling & Immutable Payroll OS</strong><br>
  <em>Designed for Independent F&B Stores (Cafes, Boba Shops, Restaurants, Bars, Bakeries) & Small Businesses</em>
</p>

<p align="center">
  <a href="https://github.com/nguyendaihoanh/fnbop/actions/workflows/ci.yml"><img src="https://github.com/nguyendaihoanh/fnbop/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-AGPL%203.0-blue.svg" alt="License: AGPL-3.0" /></a>
  <a href="https://python.org"><img src="https://img.shields.io/badge/Python-3.11%2B-blue?logo=python&logoColor=white" alt="Python" /></a>
  <a href="https://fastapi.tiangolo.com"><img src="https://img.shields.io/badge/FastAPI-0.115%2B-009688?logo=fastapi&logoColor=white" alt="FastAPI" /></a>
  <a href="docs/ARCHITECTURE.md"><img src="https://img.shields.io/badge/SQLite-WAL%20Mode-003B57?logo=sqlite&logoColor=white" alt="SQLite" /></a>
  <a href="tests/"><img src="https://img.shields.io/badge/Tests-491%2B%20Passing-brightgreen" alt="Tests: 491+ Passing" /></a>
</p>

> **Languages:** [English](#english) | [Tiếng Việt](#tiếng-việt)

---

<a name="english"></a>
## English

### 1. Overview & Mobile-First Experience

**`fnbop` (FnBOps)** is a **100% Free & Open-Source (`AGPL-3.0-only`)** workforce management (WFM), 1-touch WiFi attendance, automated shift scheduling, POS cash reconciliation, and immutable payroll OS built for single-store F&B businesses (coffee shops, tea rooms, bakeries, restaurants, bars) and SMEs (`3–50` staff).

Designed around **Edge-First, Local-First & Zero-Telemetry Data Sovereignty**:
- **Runs Directly on Store Hardware (`100% Local-First`):** Installs cleanly on your store's existing Windows PC, Mac, Linux box, or Docker host using SQLite WAL (`data/fnbop.db`) and offline-capable Mobile PWA. Works seamlessly over Store LAN WiFi even when your ISP Internet drops.
- **Zero Cloud Subscription / Zero Telemetry / Zero CDN:** No monthly SaaS fees, no license keys, no tracking beacons, no external font/icon CDNs, and no third-party cloud database holding your employees' PII or payroll — helping stores comply proactively with **Vietnam Personal Data Protection Law 91/2025/QH15** and **Law on Data 60/2024/QH15** (see [`PRIVACY.md`](PRIVACY.md)).
- **Public Community Sandbox Demo ([`https://fnb.vnaigc.com`](https://fnb.vnaigc.com)):** Ephemeral showcase running `DEMO_SANDBOX_MODE=true` with synthetic accounts only (auto-wipes every 6 hours; never enter real personal data).

#### Mobile Web App (PWA) & Desktop Executive Views
Open `http://<store_lan_ip>:8100/` directly in Safari or Chrome on staff phones (**Add to Home Screen** — zero App Store / Play Store download required). Ships in `v1.2.0` with the **`liquid26` Dual-Skin (`Warm Mist Light` default + `Obsidian Dark` toggle)**, offline **Be Vietnam Pro** WOFF2 typography (`89.5 KB`), and instant `?skin=classic` fallback:

<p align="center">
  <img src="docs/images/01_auth_gate_login.webp" width="31%" alt="Auth Gate Login" />
  <img src="docs/images/06_staff_attendance_tab.webp" width="31%" alt="Staff 1-Touch WiFi Attendance" />
  <img src="docs/images/03_roster_current_week_w44.webp" width="31%" alt="Weekly Shift Roster" />
</p>
<p align="center">
  <img src="docs/images/05_manager_ops_overview.webp" width="31%" alt="Manager Operations Bento KPIs" />
  <img src="docs/images/07_staff_nhanvien_payslip.webp" width="31%" alt="Staff Mobile Payslip" />
</p>
<p align="center">
  <img src="docs/images/08_desktop_management_dashboard.webp" width="94%" alt="FnBOps Desktop Management Dashboard" />
</p>

---

### 2. Should You Install `fnbop`? (Honest Fit, ROI & Comparison)

#### Best Fit vs. Not Intended For
| Install `fnbop` if you are... | Do NOT install (or reconsider) if you need... |
| :--- | :--- |
| An independent F&B store / SME (`3–50` staff) with 1 counter PC (Windows/Mac/Linux). | A centralized 10–100 branch franchise HQ dashboard syncing payroll across WAN sites out of the box. |
| Tired of manual Excel timesheets, WhatsApp/Zalo roster chaos, or paying recurring SaaS fees. | Field GPS tracking outside the store (delivery drivers / outdoor sales reps). |
| Strictly focused on employee privacy (keeping PII & payroll inside your shop's own disk). | A hosted SaaS vendor to manage backups, servers, and compliance for you with zero IT ownership. |

#### Core Features That Save Daily Operations Effort
1. **WiFi Geofenced 1-Touch Attendance:** Staff tap once on their phone when connected to store WiFi (verified via WAN IP / `/24` LAN / AP BSSID), preventing off-site buddy punching without buying biometric hardware.
2. **Conflict-Free Weekly Shift Roster (`<50ms`):** Staff submit weekly availability on mobile; managers generate balanced schedules using **MRV + Kuhn's Augmenting Path (BFS-4) + 64-bit Bitmask** (prevents night-to-morning clopening, balances Barista/Service skills, and supports 2-step peer shift swaps).
3. **Immutable Append-Only Payroll Ledger (`so_cai_luong`):** Uses integer VND math (zero floating-point drift), automated OT approval, progressive late rules, and SQLite triggers blocking direct `UPDATE`/`DELETE` (adjustments require `REVERSAL` entries). Exports `.xlsx` payroll sheets, 1080x1440 Retina PNG cards (with VietQR), and A5 PDFs.
4. **POS Cash Drawer Closing & Counter Hardware:** Shift/daily cash, bank-transfer, and petty-cash reconciliation, raw TCP `9100` / USB ESC/POS receipt printing, and RJ11 cash drawer kick pulses.

#### Cost, Time & Sovereignty Comparison

| Dimension | Manual Paper / Excel | Fingerprint / Face Terminal | Paid Cloud Workforce SaaS | **`fnbop` (`AGPL-3.0-only`)** |
| :--- | :--- | :--- | :--- | :--- |
| **Upfront Cost** | 0 VND | 2,000,000 – 5,000,000 VND + cabling | 0 VND | **0 VND** (runs on existing counter PC) |
| **Annual Recurring Fee** | 0 VND | 0 VND (or software maintenance fee) | 3,600,000 – 18,000,000 VND/year/store | **0 VND forever** |
| **Monthly Payroll & Roster Effort** | 4 – 8 hours/month (error-prone OT/advances) | 2 – 4 hours/month (manual Excel export fixes) | 30 – 60 min/month | **15 – 30 min/month** (auto hours, OT, XLSX & payslip) |
| **Mobile Staff UX** | None | Physical queue at machine; wet hands issues | Proprietary app | **Mobile PWA Web App (open on phone WiFi, 0 app install)** |
| **Internet Outage Resilience** | Offline OK | Offline punch, delayed sync | Blocked or unsynced | **100% functional on local Store WiFi LAN** |
| **Employee PII Ownership** | Local | Local | Stored on third-party Cloud servers | **100% on your hardware (`data/fnbop.db`)** |

---

### 3. Infrastructure, Hardware & Store Network Requirements

No VPS, public domain, or cloud database is required. Your store's existing counter PC acts as the local host:

| Component | Minimum Requirement | Recommended Store Setup |
| :--- | :--- | :--- |
| **Host Machine** | Windows 10/11 (x64/ARM64), macOS 12+, or Linux (`x86_64`/`arm64`, incl. Raspberry Pi 4) | Existing POS counter PC or compact Mini PC (e.g. Intel N100) / Mac Mini kept on during store hours |
| **CPU / RAM / Disk** | 2 vCPU, 512 MB free RAM, 500 MB free disk | 2+ cores, 1 GB+ RAM, SSD (`~150–300 MB` runtime footprint) |
| **Runtime Software** | **Windows:** None pre-installed (`run_windows.bat` auto-bootstraps Python 3.12 Portable)<br>**macOS/Linux:** Python `3.11+` | Docker Compose or native Python `3.12` (`nssm.exe` / `systemd` 24/7 service) |
| **Store Network** | 1 shared WiFi router/LAN connecting the Host PC and staff smartphones | Assign a **Static LAN IP (DHCP Reservation)** to the Host PC so `http://192.168.1.x:8100` never changes after power outages |
| **Optional Peripherals** | None required | ESC/POS thermal printer (TCP port `9100`), RJ11 cash drawer, optional Telegram Bot / Zalo Gateway (`:8177`) |

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for Windows Service (`nssm.exe`), router DHCP reservation steps, ESC/POS commands, and automated SQLite backups.

---

### 4. Quickstart (Download & Run Out-of-the-Box)

#### Option A: 1-Click Native Launcher for Store Owners (Windows & macOS)

1. **Download code:** Click **Code -> Download ZIP** (or `git clone https://github.com/nguyendaihoanh/fnbop.git`) and extract to a folder (e.g. `C:\FnBOps` on Windows or `~/FnBOps` on macOS).
2. **Start the server:**
   - **Windows (Zero-Prerequisite):** Double-click [`run_windows.bat`](run_windows.bat). If Python `3.11+` is not installed yet, it automatically downloads official **Python 3.12 Embeddable** into `python_runtime\` (no Admin rights required; Internet needed once on first launch). When **Windows Defender Firewall** prompts, tick **Private networks** -> **Allow access**.
   - **macOS:** Ensure Python `3.11+` is installed (`brew install python@3.12` or [python.org](https://www.python.org/downloads/macos/), since macOS built-in Python `3.9` is too old). On first launch from a ZIP download, **Right-click [`run_mac.command`](run_mac.command) -> Open** to allow Gatekeeper (or run `xattr -dr com.apple.quarantine . && chmod +x run_mac.command && ./run_mac.command`).
3. **Open on Store PC & Staff Phones:**
   - The terminal prints `http://localhost:8100` (Store PC) and `http://<pos_lan_ip>:8100` (open on staff phones connected to Store WiFi and tap **Add to Home Screen**).
   - **First-login security:** Sign in as `admin` / `1234`, change the `admin` PIN immediately, and verify your store WiFi IP in **Store Settings**. A cryptographically random 256-bit `JWT_SECRET_KEY` is generated automatically in `.env` on startup.

#### Option B: Standard Python / Uvicorn (Linux / Terminal)
```bash
git clone https://github.com/nguyendaihoanh/fnbop.git && cd fnbop
python3 -m venv .venv
source .venv/bin/activate   # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8100
```
- **Mobile PWA / Storefront:** `http://localhost:8100/`
- **Desktop Executive Dashboard:** `http://localhost:8100/desktop.html`
- **Health Probe:** `http://localhost:8100/health` -> `{"status":"ok","service":"fnbops_backend"}`

#### Option C: Docker Compose
```bash
git clone https://github.com/nguyendaihoanh/fnbop.git && cd fnbop
docker compose up -d --build
curl http://localhost:8100/health
```

#### Option D: Zero-Shot Setup with an AI Coding Agent
Open this repository in Claude Code, Codex, Cursor, Antigravity, or Hermes and paste:
> *"Read `AGENTS.md`, `CLAUDE.md`, and `llms.txt`. First summarize whether `fnbop` fits my store and list hardware/LAN requirements. Then install Python 3.11+ dependencies, start `fnbop` on port `8100`, verify `/health` and `.env` 64-hex `JWT_SECRET_KEY`, and print the Store LAN URL and default login checklist."*

---

### 5. Default Starter Accounts

| Role | Username | Default PIN | Permissions & Scope |
| :--- | :--- | :--- | :--- |
| **Store Owner (Admin)** | `admin` | `1234` | Full system administration, store config, payroll locks, ledger & financial reports |
| **Shift Manager** | `manager` | `8888` | Weekly shift scheduling, OT approval, peer-swap & attendance management |
| **Barista** | `phache` | `2222` | Bar check-in/out, shift registration & personal payslip |
| **Floor Staff** | `nhanvien` | `1111` | Service check-in/out, shift registration & personal payslip |

---

### 6. Documentation Map

- [AI Agent Advisory & Zero-Shot Playbook (`llms.txt`)](llms.txt), [Coding Agent Quickstart (`CLAUDE.md`)](CLAUDE.md) & [Architecture Guide (`AGENTS.md`)](AGENTS.md)
- [Hardware, Store LAN & Deployment Guide (`docs/DEPLOYMENT.md`)](docs/DEPLOYMENT.md)
- [System Architecture & Algorithms (`docs/ARCHITECTURE.md`)](docs/ARCHITECTURE.md)
- [RESTful API v1 Specification (`docs/API.md`)](docs/API.md)
- [Privacy, Zero-Telemetry & Data Sovereignty (`PRIVACY.md`)](PRIVACY.md)
- [Community Roadmap (`ROADMAP.md`)](ROADMAP.md) & [Changelog (`CHANGELOG.md`)](CHANGELOG.md)
- [AGPL-3.0 License (`LICENSE`)](LICENSE), [Additional Terms (`NOTICE`)](NOTICE), [Trademark Policy (`TRADEMARKS.md`)](TRADEMARKS.md), [Third-Party Notices (`THIRD_PARTY_NOTICES.md`)](THIRD_PARTY_NOTICES.md)
- [Security Policy (`SECURITY.md`)](SECURITY.md), [Contributing (`CONTRIBUTING.md`)](CONTRIBUTING.md), [Code of Conduct (`CODE_OF_CONDUCT.md`)](CODE_OF_CONDUCT.md)

---

### 7. Pure Open-Source License & Integration Boundaries

- **100% Free & Open-Source (`AGPL-3.0-only`, No Commercial Edition):** `FnBOps` (`backend/`, `frontend/`, `backend/zalo_gateway/`) is Copyright (C) 2026 **Nguyen Dai Hoanh (VNAIGC — VNAIGC DRONE & TECH CO., LTD, Tax ID: `4101699631`)** and published strictly as free community software under the [GNU Affero General Public License v3.0 only (`AGPL-3.0-only`)](LICENSE) and [`NOTICE`](NOTICE). Stores and developers may deploy, modify, and use it free of charge under **AGPL-3.0**:
  1. **Network Source Disclosure (Section 13):** Any party deploying a modified version accessed over a network (Internet or store LAN) must provide the Complete Corresponding Source under `AGPL-3.0-only`.
  2. **Preserve Attribution (Section 7b & 7c):** Preserve `Powered by FnBOps - Nguyen Dai Hoanh (VNAIGC)` and source repository links in the login/payslip/footer UI, and clearly mark modified forks.
  3. **Trademarks (Section 7e):** Keep modified public forks distinct from the official `FnBOps` name and logo per [`TRADEMARKS.md`](TRADEMARKS.md).
- **Optional Third-Party Messaging Boundary (`Zalo` / `zca-js`):** Core `FnBOps` runs 100% standalone without Zalo Gateway. `backend/zalo_gateway` (`:8177`) is **disabled by default** and communicates solely over HTTP JSON (`ZALO_GATEWAY_URL`). `"Zalo"` is a registered trademark of **VNG Corporation**; enabling `zca-js` is strictly at the store operator's own responsibility regarding Zalo Terms of Service and employee personal data consent. Full third-party attributions (including Solar Icons `CC BY 4.0` and Inter `SIL OFL-1.1`) are listed in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

---

<a name="tiếng-việt"></a>
## Tiếng Việt

### 1. Tổng Quan & Giao Diện Ưu Tiên Mobile Web App (PWA)

**`fnbop` (FnBOps)** là phần mềm **mã nguồn mở 100% (`AGPL-3.0-only`, hoàn toàn miễn phí)** quản trị chấm công WiFi, xếp ca tự động, đối soát két tiền POS và tính lương minh bạch dành cho **quán độc lập & doanh nghiệp nhỏ (`3–50` nhân sự)**: Quán cà phê, Trà sữa, Tiệm bánh, Nhà hàng, Bistro/Bar.

Thiết kế theo kiến trúc **Local-First & Bảo Vệ Chủ Quyền Dữ Liệu (Zero Telemetry)**:
- **Tự chạy trên máy tính tại quán (`100% Local-First`):** Cài trực tiếp trên máy thu ngân Windows, Mac hoặc Linux tại quầy bằng cơ sở dữ liệu SQLite WAL (`data/fnbop.db`). Mất Internet vẫn chấm công, xếp ca và tính lương qua WiFi nội bộ bình thường.
- **0đ phí thuê bao / Không Cloud trung gian / Không CDN ngoài:** Không thu thập telemetry, không gọi server nhà phát triển, mọi hồ sơ nhân sự và bảng lương nằm trọn trên ổ cứng quán — giúp chủ quán chủ động tuân thủ **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15** và **Luật Dữ liệu 60/2024/QH15** (xem [`PRIVACY.md`](PRIVACY.md)).
- **Bản Demo trải nghiệm cộng đồng ([`https://fnb.vnaigc.com`](https://fnb.vnaigc.com)):** Hộp cát dùng dữ liệu giả lập (`DEMO_SANDBOX_MODE=true`), tự động xóa sạch mỗi 6 giờ (tuyệt đối không nhập dữ liệu thật của quán).

---

### 2. Có Nên Cài `fnbop` Không? (Phân Tích Trung Thực & So Sánh Chi Phí)

#### Khi nào NÊN cài và KHÔNG NÊN cài?
- **NÊN CÀI nếu quán của bạn:** Có `3–50` nhân sự (pha chế, phục vụ, thu ngân, quản lý ca), có sẵn 1 máy tính tiền hoặc laptop đặt tại quầy, muốn bỏ Excel thủ công/giấy tờ chấm công và không muốn trả phí phần mềm hàng tháng hay đưa dữ liệu nhân viên lên Cloud bên thứ ba.
- **KHÔNG NÊN CÀI (hoặc cần cân nhắc) nếu bạn:** Đang vận hành chuỗi nhượng quyền nhiều chi nhánh cần tổng hợp công – lương đa cửa hàng về tổng công ty theo thời gian thực, cần định vị GPS nhân viên đi thị trường ngoài đường, hoặc quán không có máy tính để chạy tại quầy.

#### Tính Năng Cốt Lõi & Lợi Ích Tiết Kiệm Thực Tế
1. **Chấm công 1-chạm qua WiFi quán:** Nhân viên mở trình duyệt điện thoại (hoặc icon PWA ngoài màn hình chính) chấm công ngay trên WiFi cửa hàng; hệ thống kiểm tra IP/WiFi quán và khóa brute-force PIN 3 tầng, không tốn tiền mua máy vân tay riêng và tránh lỗi tay ướt ở quầy pha chế.
2. **Xếp ca tự động không xung đột (`<50ms`):** Nhân viên tự gửi lịch rảnh tuần trên điện thoại; quản lý bấm 1 nút xếp lịch (`MRV + Kuhn BFS-4 + Bitmask 64-bit`), tự né ca gãy (đóng tối hôm trước – mở sáng hôm sau), cân bằng vị trí Pha chế/Phục vụ và hỗ trợ đổi ca chéo 2 bước có duyệt.
3. **Tính lương VNĐ số nguyên & Sổ cái bất biến (`so_cai_luong`):** Tự cộng giờ làm, phạt đi trễ lũy tiến, duyệt tăng ca (OT), thưởng/phạt/tạm ứng. SQLite Trigger **cấm `UPDATE`/`DELETE` trực tiếp** (sai phải tạo bút toán đảo `REVERSAL`), xuất file Excel `.xlsx`, thẻ lương ảnh 1080x1440 kèm mã VietQR và PDF A5.
4. **Chốt két POS & In nhiệt:** Đối soát tiền mặt – chuyển khoản – chi vặt cuối ca, hỗ trợ in bill ESC/POS qua mạng LAN (`:9100`) và kích mở ngăn kéo đựng tiền RJ11.

| Tiêu chí so sánh | Sổ tay / Excel thủ công | Máy chấm công vân tay | Phần mềm SaaS trả phí | **`fnbop` (Mã nguồn mở `AGPL-3.0`)** |
| :--- | :--- | :--- | :--- | :--- |
| **Chi phí đầu tư ban đầu** | 0đ | 2.000.000 – 5.000.000đ + công lắp | 0đ | **0đ** (dùng ngay máy tính tại quán) |
| **Chi phí duy trì / năm** | 0đ | 0đ (hoặc phí bảo trì) | 3.600.000 – 18.000.000đ/năm | **0đ vĩnh viễn** |
| **Công sức xếp lịch & tính lương/tháng** | 4 – 8 giờ/tháng, dễ sai OT | 2 – 4 giờ/tháng (vẫn sửa Excel tay) | 30 – 60 phút/tháng | **15 – 30 phút/tháng** (tự động hóa đầu cuối) |
| **Trải nghiệm trên điện thoại** | Không | Không (phải xếp hàng quẹt máy) | Phải tải app riêng | **Mobile Web PWA mở ngay, không cần App Store** |
| **Rớt Internet có chạy không?** | Có | Có | Mất kết nối hoặc trễ đồng bộ | **100% chạy nội bộ qua WiFi quán** |
| **Nơi lưu hồ sơ nhân sự (PII)** | Tại máy | Tại máy | Cloud của nhà cung cấp | **100% tại ổ cứng quán (`data/fnbop.db`)** |

---

### 3. Yêu Cầu Hạ Tầng & Mạng Tại Quán

Bạn **không cần thuê VPS**, **không cần mua tên miền**, và có thể tận dụng chính máy POS/laptop tại quầy:

- **Phần cứng tối thiểu / khuyến nghị:** PC POS Windows 10/11, MacBook/Mac Mini (macOS 12+), Mini PC (~2–3 triệu đồng) hoặc Linux / Raspberry Pi 4. Chỉ tiêu tốn `~150–300 MB` RAM và `< 500 MB` dung lượng ổ cứng.
- **Mạng nội bộ (LAN WiFi):** Máy chủ chạy `fnbop` và điện thoại nhân viên chỉ cần kết nối **cùng một router WiFi của quán**. Khuyến nghị **cố định IP LAN (DHCP Reservation)** cho máy POS trong router để địa chỉ `http://192.168.1.x:8100` không đổi sau khi cúp điện.
- Chi tiết cài Windows Service tự chạy ngầm (`nssm.exe`), thiết lập IP tĩnh và sao lưu tự động xem tại [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

---

### 4. Hướng Dẫn Tải Về & Khởi Chạy Nhanh (Windows & macOS)

#### Cách 1: Chạy 1-Click Cho Chủ Quán (Không Cần Cài Trước Trên Windows)
1. **Tải mã nguồn:** Nhấn **Code -> Download ZIP** trên GitHub (hoặc `git clone https://github.com/nguyendaihoanh/fnbop.git`), giải nén ra một thư mục (ví dụ `C:\FnBOps` trên Windows hoặc `~/FnBOps` trên macOS).
2. **Khởi động phần mềm:**
   - **Windows:** Nhấp đúp [`run_windows.bat`](run_windows.bat). Nếu máy POS chưa có Python `3.11+`, script tự động tải **Python 3.12 Portable chính thức** vào thư mục `python_runtime\` (không cần quyền Admin, chỉ cần Internet lần đầu). Khi **Windows Defender Firewall** hiện thông báo, tích **Private networks** -> **Allow access** để điện thoại nhân viên truy cập được qua WiFi quán.
   - **macOS:** Cài Python `3.11+` 1 lần (`brew install python@3.12` hoặc từ [python.org](https://www.python.org/downloads/macos/) vì Python `3.9` có sẵn của macOS quá cũ). Với file tải ZIP lần đầu, **Chuột phải [`run_mac.command`](run_mac.command) -> Open** để qua Gatekeeper (hoặc chạy `xattr -dr com.apple.quarantine . && chmod +x run_mac.command && ./run_mac.command`).
3. **Mở trên máy POS & điện thoại nhân viên:**
   - Terminal sẽ in rõ địa chỉ cục bộ `http://localhost:8100` và địa chỉ WiFi quán `http://<ip_may_pos>:8100` — mở link này trên điện thoại nhân viên và chọn **Thêm vào Màn hình chính (Add to Home Screen)**.
   - **Bảo mật bắt buộc:** Lần đầu khởi động tự sinh `.env` với khóa `JWT_SECRET_KEY` 256-bit ngẫu nhiên. Đăng nhập `admin` / `1234`, **đổi ngay mã PIN `admin`** và kiểm tra IP WiFi quán trong **Cài đặt quán**.

#### Cách 2: Cài qua Terminal / Uvicorn hoặc Docker Compose
```bash
# Terminal (Linux / macOS / Windows PowerShell)
git clone https://github.com/nguyendaihoanh/fnbop.git && cd fnbop
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8100

# Hoặc Docker Compose
docker compose up -d --build
```

#### Cách 3: Nhờ AI Agent Tự Phân Tích & Cài Đặt (1 Lệnh)
Mở thư mục repo bằng Claude Code, Codex, Cursor, Antigravity hoặc Hermes và dán prompt:
> *"Đọc `AGENTS.md`, `CLAUDE.md` và `llms.txt`. Trước hết hãy tư vấn giúp tôi xem `fnbop` có phù hợp với mô hình quán của tôi không và cần hạ tầng gì. Sau đó cài đặt môi trường Python >= 3.11, chạy `fnbop` trên cổng `8100`, kiểm tra `/health` trả HTTP 200 và `.env` đã sinh `JWT_SECRET_KEY` 64 ký tự hex ngẫu nhiên, rồi in địa chỉ WiFi nội bộ để tôi mở trên điện thoại."*

---

### 5. Tài Khoản Mặc Định (4 Vai Trò)

| Vai Trò | Tài Khoản | Mã PIN | Phạm Vi Quyền Hạn |
| :--- | :--- | :--- | :--- |
| **Chủ Quán (Admin)** | `admin` | `1234` | Toàn quyền cấu hình quán, quản lý nhân sự, khóa kỳ lương, kiểm toán sổ cái |
| **Quản Lý Ca (Manager)** | `manager` | `8888` | Xếp lịch ca tuần, duyệt tăng ca (OT), duyệt đổi ca và giám sát chấm công |
| **Nhân Viên Pha Chế** | `phache` | `2222` | Chấm công ca Bar, đăng ký lịch tuần và xem phiếu lương cá nhân |
| **Nhân Viên Phục Vụ** | `nhanvien` | `1111` | Chấm công phục vụ, đăng ký lịch tuần và xem phiếu lương cá nhân |

---

### 6. Kiểm Thử & Bản Quyền Thuần Mã Nguồn Mở (`AGPL-3.0-only`)

Mọi bài kiểm thử trong `tests/` đều chạy trong sandbox cô lập `/tmp`, bảo vệ 100% dữ liệu thật trong `data/fnbop.db`:
```bash
# Chạy toàn bộ 491+ bài kiểm thử tự động
PYTHONPATH=.:backend pytest tests/ -q --ignore=tests/test_live_system_readiness.py

# Chạy cổng kiểm định chất lượng 8 tầng (tích hợp Chrome Headless)
bash scripts/quality_gate.sh

# Kiểm tra schema, OpenAPI & quy chuẩn pháp lý AGPL-3.0 / Zero-CDN
PYTHONPATH=.:backend python scripts/audit_schema_contracts.py
```

- **Giấy phép thuần Mã nguồn mở (`AGPL-3.0-only`):** Dự án thuộc bản quyền của **Nguyễn Đại Hoành (`CÔNG TY TNHH THIẾT BỊ BAY VÀ CÔNG NGHỆ VNAIGC` — MST `4101699631`)**, phát hành **100% miễn phí cho cộng đồng theo giấy phép [`AGPL-3.0-only`](LICENSE)** và điều khoản bổ sung tại [`NOTICE`](NOTICE) (không có bản thương mại trả phí, không cung cấp dịch vụ SaaS lưu trữ dữ liệu).
  1. **Công khai mã nguồn khi chạy qua mạng (Điều 13):** Bất kỳ bên nào chỉnh sửa mã nguồn và cung cấp quyền truy cập qua mạng (Internet hoặc LAN) phải công khai toàn bộ mã nguồn đã sửa dưới `AGPL-3.0-only`.
  2. **Giữ nguyên ghi công (Điều 7b & 7c):** Giữ nguyên dòng ghi công `Powered by FnBOps - Nguyen Dai Hoanh (VNAIGC)` kèm link repo gốc trên giao diện đăng nhập/phiếu lương và đánh dấu rõ các bản chỉnh sửa.
  3. **Bảo vệ nhãn hiệu (Điều 7e):** Không dùng tên và logo `FnBOps` cho bản fork đã chỉnh sửa hoặc dịch vụ riêng nếu chưa có chấp thuận bằng văn bản (xem [`TRADEMARKS.md`](TRADEMARKS.md)).
