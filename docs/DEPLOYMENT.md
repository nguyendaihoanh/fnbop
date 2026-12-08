# FnBOps Infrastructure, Deployment & Hardware Integration Guide

> **Languages:** [English](#english) | [Tiếng Việt](#tiếng-việt)

---

<a name="english"></a>
## Part I — English Guide

### 1. Infrastructure, Hardware & Store Network Requirements

`fnbop` is engineered for **zero cloud cost** (`$0/month` recurring fee, no VPS, no public domain required). Any counter computer that stays powered on during store hours can act as the server.

#### 1.1. Hardware Sizing & Supported Operating Systems
| Tier | Target Store Size | Supported Hardware / OS | Minimum Specs |
| :--- | :--- | :--- | :--- |
| **Compact Edge** | Small kiosk / 3–10 staff | Existing counter laptop, refurbished Mini PC (Intel N100/Celeron), Raspberry Pi 4 (Linux ARM64) | 2 vCPU, 512 MB free RAM, 500 MB disk |
| **Standard Store POS** *(Recommended)* | Cafe / Restaurant / Bar (10–50 staff) | Store counter PC (Windows 10/11 64-bit) or Mac Mini / MacBook (macOS 12+) | 2+ cores, 1–2 GB free RAM, SSD (`~150–300 MB` active footprint) |
| **Containerized Host** | Docker-managed shop PC / Mini server | Ubuntu / Debian LTS with Docker Engine + Compose v2 | 2 vCPU, 1 GB RAM, 2 GB disk |

#### 1.2. Store LAN & WiFi Topology (Works Even When Internet Drops)
- **Single-Router Local Network:** Connect the host PC (Ethernet cable recommended or stable WiFi) and all staff smartphones to the **same store router**.
- **Staff Access URL:** Staff open `http://<POS_LAN_IP>:8100` (printed automatically by `run_windows.bat` / `run_mac.command`) in mobile Safari or Chrome and tap **Add to Home Screen**.
- **Internet Outage Continuity:** Because all code, icons, fonts, and `data/fnbop.db` live locally, check-in, check-out, schedule lookup, and cash closing keep working seamlessly over LAN even if fiber Internet goes down.
- **Mandatory Best Practice — Static LAN IP (DHCP Reservation):**
  1. Log into your store WiFi router admin page (typically `192.168.1.1` or `192.168.0.1`).
  2. Locate **DHCP -> Address Reservation / Static Lease** and bind the host PC's MAC address to a fixed IP (e.g., `192.168.1.50`).
  3. Staff phone shortcuts (`http://192.168.1.50:8100`) will never break after power outages or router reboots.
- **OS Firewall Notes:**
  - **Windows:** When Windows Defender Firewall prompts on first run, select **Private networks** (NOT Public, unless isolated) and click **Allow access** on TCP port `8100`.
  - **macOS:** If prompted "Do you want the application Python to accept incoming network connections?", click **Allow**.

---

### 2. Deployment Topologies

FnBOps supports three deployment modes on port **`8100`**:
1. **1-Click Native Desktop / POS:** [`run_windows.bat`](../run_windows.bat) on Windows (auto-downloads official Python 3.12 Embeddable if Python 3.11+ is absent) or [`run_mac.command`](../run_mac.command) on macOS.
2. **24/7 Background Service (Windows POS / Linux Systemd):** Runs automatically at boot with no terminal window (`nssm.exe` or `systemd`).
3. **Docker Compose Stack:** Containerized deployment with FastAPI (`:8100`), Caddy 2 reverse proxy, and persistent Docker volume.

#### 2.1. Installing as a 24/7 Windows POS Service (`nssm.exe`)
For dedicated Windows POS terminals after running `run_windows.bat` once (using bootstrapped `python_runtime\python.exe`):
```cmd
nssm.exe install FnBOpsPOS "C:\FnBOps\python_runtime\python.exe"
nssm.exe set FnBOpsPOS AppDirectory "C:\FnBOps"
nssm.exe set FnBOpsPOS AppParameters "-m uvicorn backend.main:app --host 0.0.0.0 --port 8100"
nssm.exe set FnBOpsPOS AppEnvironmentExtra ON_PREMISE_MODE=true PYTHONPATH=C:\FnBOps;C:\FnBOps\backend PYTHONIOENCODING=utf-8 PYTHONUTF8=1
nssm.exe start FnBOpsPOS
```
*(Important: Never inject `TZ=Asia/Ho_Chi_Minh` into Windows environment variables — Windows UCRT requires native system timezone, and `backend/main.py` guards against IANA `TZ` strings automatically.)*

#### 2.2. Linux Systemd Unit (`/etc/systemd/system/fnbop.service`)
```ini
[Unit]
Description=FnBOps Workforce & Store Operations OS
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/fnbop
Environment="ON_PREMISE_MODE=true" "TZ=Asia/Ho_Chi_Minh" "PYTHONPATH=/opt/fnbop:/opt/fnbop/backend"
ExecStart=/opt/fnbop/.venv/bin/python -m uvicorn backend.main:app --host 0.0.0.0 --port 8100
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

#### 2.3. Docker Compose Deployment
```bash
docker compose up -d --build
curl -sf http://localhost:8100/health
# Expected: {"status":"ok","service":"fnbops_backend"}
```

#### 2.4. Core Environment Variables (`.env`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `JWT_SECRET_KEY` | 256-bit HS256 signing key (auto-generated on first boot) | Auto-generated (64 hex chars) |
| `ON_PREMISE_MODE` | Local store LAN mode without reverse-proxy header checks | `true` (native) |
| `DEMO_SANDBOX_MODE` | Synthetic public showcase toggle (always `false` for real stores) | `false` |
| `DATA_DIR` | Directory storing `fnbop.db` and runtime exports | `./data` |
| `ZALO_GATEWAY_URL` | Optional disabled-by-default Zalo adapter endpoint | `http://127.0.0.1:8177` |
| `ENABLE_API_DOCS` | Expose Swagger UI at `/docs` | `false` |

---

### 3. POS Hardware Integration

#### 3.1. ESC/POS Thermal Receipt Printers (LAN Port `9100` & USB)
- Assign a static LAN IP (e.g., `192.168.1.200`) to your thermal printer (Epson, Xprinter, Star, Birch K80/K58) listening on TCP port `9100`.
- Verify connectivity:
  ```bash
  nc -zv 192.168.1.200 9100
  ```

#### 3.2. RJ11 Cash Drawer Kick-Out Pulse
Cash drawers connect to the thermal printer's **DK (Drawer Kick) RJ11 port**. Pin 2 24V kick command (`ESC p 0 25 250`):
- **Hex Payload:** `1B 70 00 19 FA` (`b"\x1b\x70\x00\x19\xfa"`)
- **Pin 5 Fallback:** `1B 70 01 19 FA` (`b"\x1b\x70\x01\x19\xfa"`)

#### 3.3. Local mDNS Discovery
On LAN networks, `backend/services/mdns_service.py` broadcasts Zeroconf mDNS on port `8100` so compatible staff devices can discover the store host on local WiFi.

---

### 4. Automated Database Backup & Recovery (`data/fnbop.db`)

All runtime state lives in one SQLite WAL database (`data/fnbop.db`). Run hot ACID-safe online backups anytime without stopping the server:
```bash
python scripts/backup_production_data.py
# Or export JSON state snapshot on-demand:
python scripts/export_sqlite_snapshot.py
```
- **Windows Daily Backup Task (23:30):**
  `schtasks /Create /TN "FnBOpsDailyBackup" /TR "C:\FnBOps\python_runtime\python.exe C:\FnBOps\scripts\backup_production_data.py" /SC DAILY /ST 23:30`
- **Linux/macOS Cron Backup (23:30):**
  `30 23 * * * cd /opt/fnbop && .venv/bin/python scripts/backup_production_data.py >> data/logs/backup.log 2>&1`

---

<a name="tiếng-việt"></a>
## Phần II — Hướng Dẫn Hạ Tầng & Triển Khai (Tiếng Việt)

### 1. Yêu Cầu Hạ Tầng, Phần Cứng & Mạng Tại Quán

- **Không cần thuê VPS / Hosting / Tên miền:** Chi phí hạ tầng thêm là **0đ/tháng**. Chỉ cần tận dụng máy POS Windows tại quầy thu ngân hoặc 1 chiếc Mac/Mini PC cũ (`~150–300 MB` RAM, `< 500 MB` ổ đĩa).
- **Cấu hình khuyến nghị:** PC Windows 10/11, macOS 12+, Ubuntu/Debian hoặc Raspberry Pi 4 phục vụ ổn định cho quy mô `1` cửa hàng từ `3–50` nhân sự.
- **Mạng nội bộ quán:**
  1. Đặt **IP LAN tĩnh (DHCP Reservation)** trong router WiFi cho máy chủ POS (ví dụ `192.168.1.50`) để địa chỉ `http://192.168.1.50:8100` không đổi khi mất điện.
  2. Trên Windows, khi hộp thoại **Windows Defender Firewall** hiện lên lần đầu, chọn **Private networks -> Allow access**.
  3. Khi đứt cáp Internet bên ngoài, chỉ cần WiFi router quán còn điện, toàn bộ hệ thống chấm công, xem lịch và chốt két vẫn chạy bình thường qua mạng LAN nội bộ.
- **Sao lưu dữ liệu an toàn:** Nên hẹn lịch chạy `scripts/backup_production_data.py` lúc 23:30 hằng ngày (lệnh `schtasks` trên Windows hoặc `cron` trên Mac/Linux ở mục 4 phía trên) để sao lưu nóng tệp `data/fnbop.db` và copy định kỳ sang USB hoặc ổ lưu trữ riêng của chủ quán.
