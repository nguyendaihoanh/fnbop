# HỒ SƠ KIẾN TRÚC HỆ THỐNG FNBOPS (SYSTEM ARCHITECTURE SPECIFICATION)

**Dự án:** `fnbop` (`FnBOps`) — 100% Free & Open-Source F&B Workforce & Store Operations OS  
**Giấy phép:** GNU Affero General Public License v3.0 only (`AGPL-3.0-only`)  
**Mô hình vận hành:** Standalone Local-First Single Store (`data/fnbop.db`) — Không Cloud SaaS, Không Telemetry

---

## 1. TỔNG QUAN KIẾN TRÚC & TRIẾT LÝ THIẾT KẾ

`fnbop` là phần mềm mã nguồn mở chuyên biệt cho **1 cửa hàng F&B hoặc SME độc lập (`3–50` nhân sự)**, xử lý đồng bộ: chấm công 1-chạm qua WiFi quán, xếp ca tuần tự động, đối soát két tiền POS và tính lương trên sổ cái bất biến.

Hệ thống được xây dựng theo 3 nguyên tắc cốt lõi:
1. **100% Local-First & Offline Resilience:** Chạy trực tiếp trên máy thu ngân / PC tại quán (Windows, macOS, Linux, Docker) với cơ sở dữ liệu duy nhất SQLite WAL (`data/fnbop.db`) và Mobile PWA đóng gói sẵn toàn bộ asset offline (`frontend/vendor/`). Đứt mạng Internet vẫn vận hành trọn vẹn qua WiFi LAN của quán.
2. **Zero Telemetry & Toàn Quyền Dữ Liệu:** Không gửi thống kê, không CDN bên ngoài, không máy chủ đám mây trung tâm giữ hồ sơ nhân viên — giúp chủ quán tuân thủ **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15** và **Luật Dữ liệu 60/2024/QH15**.
3. **Kế Toán Bất Biến & Minh Bạch:** Dùng số nguyên VNĐ (`INTEGER`), chặn sửa/xóa sổ cái trực tiếp bằng SQLite Triggers, đối chiếu sai sót qua bút toán đảo (`REVERSAL`).

```mermaid
graph TD
    Client["Clients: Điện thoại NV (Mobile PWA :8100) / Máy POS / Desktop (/desktop.html)"]
    Proxy["Mạng LAN WiFi quán (hoặc Reverse Proxy nội bộ)"]
    Gateway["FastAPI Backend (:8100)"]
    AuthContext["Auth & Security Middleware: PBKDF2 PIN + JWT HS256 + token_version + RBAC"]

    subgraph LocalStorageLayer ["Lớp Dữ Liệu Cục Bộ (Database-First SQLite WAL)"]
        LocalDB[("SQLite WAL: data/fnbop.db (busy_timeout=30s, ACID)")]
        OnDemandExport["On-Demand Snapshot: data/snapshots/ (scripts/export_sqlite_snapshot.py)"]
        SafeBackup["Online Backup Engine (sqlite3.Connection.backup)"]
    end

    subgraph CoreEngines ["Các Động Cơ Lõi Nghiệp Vụ"]
        Roster["Roster Engine: MRV + Kuhn BFS-4 + 64-bit Bitmask (<50ms)"]
        Ledger["Sổ cái bất biến: so_cai_luong (Triggers cấm UPDATE/DELETE)"]
        POSBridge["POS Bridge: Chốt két + In nhiệt ESC/POS (:9100) + Két RJ11"]
        ZaloGW["Optional Adapter (Tắt mặc định): Zalo Gateway (:8177)"]
    end

    Client --> Proxy
    Proxy --> Gateway
    Gateway --> AuthContext
    AuthContext --> LocalDB
    LocalDB --> SafeBackup
    LocalDB --> OnDemandExport
    Gateway --> CoreEngines
```

---

## 2. LỚP LƯU TRỮ CSDL: DATABASE-FIRST SQLITE WAL (`data/fnbop.db`)

Toàn bộ dữ liệu vận hành thời gian thực của cửa hàng nằm tập trung trong **1 tệp SQLite duy nhất `data/fnbop.db`** (Single Source of Truth):

- **Write-Ahead Logging (`WAL`):**
  ```sql
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA foreign_keys = ON;
  PRAGMA busy_timeout = 30000;
  ```
- **Kiểm soát ghi đồng thời (Zero `SQLITE_BUSY`):** Khi 10–20 nhân viên chấm công đầu ca cùng lúc, tầng repo kết hợp `busy_timeout = 30000ms`, giao dịch ACID ngắn và `threading.RLock()` trên bộ nhớ đối với các thao tác phân ca tranh chấp.
- **Chấm dứt ghi đè JSON runtime (No Dual-Write):** Các tệp JSON trong `data/` (`store_config.json`, `staff_auth.json`, `data.json`) chỉ dùng làm seed khởi tạo ban đầu khi chưa có DB. Toàn bộ thay đổi runtime (chấm công, xếp ca, đổi PIN, chốt két, sổ cái) ghi 100% vào `data/fnbop.db` (được kiểm toán tự động ở Gate 7).
- **Sao lưu nóng không dừng server:** Thực thi qua `sqlite3.Connection.backup` (`scripts/backup_production_data.py`) hoặc xuất snapshot đọc kiểm tra (`scripts/export_sqlite_snapshot.py`).

---

## 3. ĐỘNG CƠ XẾP CA TỐI ƯU (`backend/services/roster_engine.py`)

Thay vì thuật toán tham lam đơn giản dễ rơi vào ngõ cụt khi nhân viên đăng ký chồng chéo, `fnbop` giải bài toán phân ca tuần bằng 3 tầng thuật toán kết hợp:

```mermaid
graph LR
    subgraph BipartiteMatching ["Kuhn's Augmenting Path (BFS Depth 4)"]
        Slot1["Ca Tối T7 (Khó nhất - MRV)"] --> StaffA["Nhân sự A"]
        StaffA -.->|Dời sang| Slot2["Ca Chiều T7"]
        Slot2 --> StaffB["Nhân sự B"]
        StaffB -.->|Dời sang| Slot3["Ca Sáng CN (Đang trống)"]
    end
```

1. **Heuristic MRV (Minimum Remaining Values):** Chấm điểm độ khan hiếm ứng viên cho mọi slot ca trong tuần và **xếp ca khó nhất trước** (thường là cuối tuần hoặc ca ít người đăng ký), giảm mạnh tình trạng rỗng ca ở bước cuối.
2. **Đường tăng luồng Kuhn's Augmenting Path (BFS độ sâu tối đa 4):** Khi gặp bế tắc cục bộ, tìm chuỗi hoán đổi dây chuyền lên tới 4 bước trên đồ thị hai phía để giải phóng người phù hợp cho slot thiếu.
3. **Bitmask 64-bit kiểm tra xung đột tức thì:** Mã hóa lịch ngày, quy tắc chống ca gãy (`clopening` tối hôm trước -> sáng hôm sau), phân bổ 17h/18h và năng lực vị trí (`Barista` / `Service` / `Manager`) thành phép toán bitwise. Quá trình xếp ca tuần cho tối đa `50` nhân sự hoàn tất trong **`< 50ms`**.
4. **Chế độ quán nhỏ (`small_store_mode`):** Khi thiếu người ở quán 2–5 nhân sự, hệ thống cho phép nới lỏng ràng buộc mềm (như tỉ lệ giới tính) theo chi phí phạt để luôn tìm được lịch khả thi thay vì báo lỗi `UNSAT`.

---

## 4. SỔ CÁI TIỀN LƯƠNG BẤT BIẾN (`so_cai_luong`)

Sổ cái áp dụng hai nguyên tắc bất khả xâm phạm của kế toán tài chính:
1. **Tiền tệ số nguyên VNĐ (`INTEGER`):** Mọi khoản lương giờ, tăng ca, thưởng, phạt, tạm ứng lưu bằng số nguyên VNĐ (`INTEGER`) để triệt tiêu sai số dấu phẩy động (`FLOAT`/`IEEE 754`).
2. **Chỉ thêm mới — Cấm sửa/xóa (`Append-Only`):** Bảng `so_cai_luong` gắn hai SQLite Trigger:

```sql
CREATE TRIGGER IF NOT EXISTS trg_so_cai_luong_no_update
BEFORE UPDATE ON so_cai_luong
BEGIN
    SELECT RAISE(ABORT, 'Bang so_cai_luong la so cai bat bien, nghiem cam sua ban ghi!');
END;

CREATE TRIGGER IF NOT EXISTS trg_so_cai_luong_no_delete
BEFORE DELETE ON so_cai_luong
BEGIN
    SELECT RAISE(ABORT, 'Bang so_cai_luong la so cai bat bien, nghiem cam xoa ban ghi!');
END;
```

- **Chống ghi trùng (`idempotency_key`):** Các bút toán tự động (ví dụ `AUTO_CLOSE`, thưởng/phạt theo phiếu) gắn `idempotency_key` duy nhất để tránh cộng đúp khi nhấn lại nút hoặc retry mạng.
- **Sửa sai bằng bút toán đảo (`REVERSAL`):** Ví dụ khi ca quên check-out được hệ thống tự đóng tạm tính lúc 23:59, hôm sau quản lý đối soát camera sửa lại giờ thực tế sẽ sinh đồng bộ 1 bút toán `REVERSAL` triệt tiêu tạm tính cũ và 1 bút toán chuẩn mới trong cùng transaction.
- **Trần khấu trừ 50% (`Deduction Cap`):** Tổng phạt/tạm ứng không làm âm quá giới hạn bảo vệ người lao động trong kỳ; phần còn lại chuyển đối soát công nợ khi nghỉ việc.

---

## 5. BẢO MẬT XÁC THỰC, WIFI GEOFENCE & CÔ LẬP MÃ NGUỒN

1. **Băm PIN `PBKDF2-HMAC-SHA256` (100.000 vòng + salt ngẫu nhiên):** Không lưu mã PIN dạng plain text; tự sinh `JWT_SECRET_KEY` ngẫu nhiên 64 ký tự hex vào `.env` ở lần khởi chạy đầu và **fail-closed (`RuntimeError`)** nếu bị đặt rỗng.
2. **Thu hồi JWT tức thì bằng `token_version`:** Mỗi tài khoản có cột `token_version`. Khi đổi PIN, đổi vai trò hoặc khóa tài khoản nhân sự nghỉ việc, `token_version` tăng ngay `+1`, mọi token cũ ở điện thoại bị từ chối với `HTTP 401` mà không cần Redis ngoài.
3. **Chống Brute-Force PIN 3 tầng (`login_attempts`):** Đếm sai lũy tiến theo cặp tài khoản + IP (5 lần sai -> khóa tạm; miễn trừ khóa chung IP mạng WiFi quán để không làm kẹt các nhân viên khác cùng dùng WiFi).
4. **Xác thực WiFi quán & Chống Replay POS Heartbeat:** Chấm công đối chiếu IP WAN / subnet `/24` LAN / BSSID; nhịp tim POS xác thực timestamp lệch tối đa `120` giây.
5. **Tôn trọng múi giờ Windows/POSIX:** `backend/main.py` tự động loại bỏ chuỗi IANA `TZ` chứa `/` khi chạy trên Windows (`os.name == "nt"`) để UCRT không rơi về UTC làm sai giờ vào ca, đồng thời giữ nguyên `TZ=Asia/Ho_Chi_Minh` trên macOS/Linux/Docker.

---

## 6. BẢNG QUYẾT ĐỊNH KIẾN TRÚC (ADR MATRIX — SINGLE STORE OSS)

| Mã ADR | Bài toán thực tế tại quán | Giải pháp áp dụng trong `fnbop` | Lợi ích cốt lõi |
|---|---|---|---|
| **ADR-001** | Quán nhỏ cần cài nhanh, không cần cài Postgres/Redis | Đơn tệp SQLite WAL `data/fnbop.db` + `token_version` trong DB | Khởi động 1-Click Win/Mac/Docker, sao lưu bằng 1 file |
| **ADR-002** | Xếp ca chéo 10–50 nhân sự hay bị kẹt khi đổi ca dây chuyền | MRV Heuristic + Kuhn BFS-4 + 64-bit Bitmask + `RLock` | Luôn tìm lịch tối ưu `< 50ms`, tránh ca gãy `clopening` |
| **ADR-003** | Sai lệch bảng lương & nhân viên khiếu nại sửa số ngầm | Tiền `INTEGER` VNĐ + Sổ cái `so_cai_luong` Triggers cấm sửa/xóa | Kiểm toán minh bạch tuyệt đối, điều chỉnh qua `REVERSAL` |
| **ADR-004** | Chống chấm công hộ từ xa mà không phải mua máy vân tay | WiFi Geofence (WAN/LAN/BSSID) + Mobile PWA | 0đ phần cứng ngoài, thao tác 1 chạm trên điện thoại |
| **ADR-005** | Tuân thủ Luật Dữ liệu 60/2024/QH15 & 91/2025/QH15 | 100% Local-First, Zero Telemetry, Zero External CDN | Dữ liệu nhân sự nằm tại quán, rớt mạng vẫn chấm công |
| **ADR-006** | Máy POS Windows trống bị lỗi UTC khi có `TZ=Asia/...` | Portable Python bootstrap + Guard xóa `TZ` có `/` trên Windows | Máy thu ngân Windows trống chạy ngay đúng giờ Việt Nam |
| **ADR-007** | Đảm bảo test tự động không làm bẩn dữ liệu quán đang chạy | Cô lập 100% sandbox `/tmp` trong `tests/conftest.py` | Chạy `482+` test thoải mái mà `data/` không đổi 1 byte |
