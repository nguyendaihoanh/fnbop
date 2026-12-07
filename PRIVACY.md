# Privacy, Local-First Data Sovereignty & Vietnam Data Law Notice / Chính Sách Quyền Riêng Tư & Chủ Quyền Dữ Liệu

> **Languages:** [Tiếng Việt](#tiếng-việt) | [English](#english)

---

<a name="tiếng-việt"></a>
## Phần I — Tiếng Việt

### 1. Kiến trúc 100% Local-First & Không Thu Thập Dữ Liệu (Zero Telemetry)
`fnbop` (**FnBOps**) là phần mềm mã nguồn mở quản trị ca làm việc và bảng lương theo giấy phép **`AGPL-3.0-only`**, được thiết kế ngay từ đầu theo nguyên tắc **chủ quyền dữ liệu tại máy cửa hàng (Edge / Local-First)**:

- **Không Telemetry / Không Analytics:** Mã nguồn không chứa bất kỳ mã theo dõi hành vi, Google Analytics, crash reporter, kiểm tra bản quyền qua mạng hay máy chủ thu thập dữ liệu tập trung nào.
- **Không CDN bên ngoài:** Toàn bộ thư viện giao diện (`frontend/vendor/` — Solar Icons, Chart.js, font nội bộ) được đóng gói sẵn offline, không gọi tới các CDN bên ngoài (`fonts.googleapis.com`, `cdn.jsdelivr.net`, v.v.), được kiểm soát tự động bởi [`scripts/audit_schema_contracts.py`](scripts/audit_schema_contracts.py).
- **Cơ sở dữ liệu nằm 100% tại chỗ (`data/fnbop.db`):** Toàn bộ hồ sơ nhân sự, lịch sử chấm công, ca làm và sổ cái bảng lương (`so_cai_luong`) chỉ lưu trên máy tính tiền (POS) hoặc máy chủ nội bộ do chính chủ quán kiểm soát.

### 2. Ranh Giới Trách Nhiệm Theo Pháp Luật Dữ Liệu Việt Nam (Luật 91/2025/QH15 & Luật 60/2024/QH15)
Phù hợp với **Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15** (hiệu lực từ `01/01/2026`), **Luật Dữ liệu số 60/2024/QH15** và **Nghị định 165/2025/NĐ-CP**:

1. **Tác giả (`Nguyễn Đại Hoành`) và pháp nhân liên quan (`Công ty TNHH Thiết bị bay và Công nghệ VNAIGC` — MST `4101699631`) KHÔNG vận hành dịch vụ SaaS lưu trữ tập trung**, KHÔNG thu thập, KHÔNG lưu giữ, KHÔNG xử lý và KHÔNG chuyển dữ liệu cá nhân của nhân viên hay cửa hàng của người dùng ra nước ngoài.
2. Trong mô hình tự cài đặt (`self-hosted`), tác giả chỉ cung cấp công cụ phần mềm mã nguồn mở dưới dạng mã nguồn; **tác giả không phải Bên Kiểm soát dữ liệu hay Bên Xử lý dữ liệu** đối với bất kỳ cơ sở dữ liệu nào do cửa hàng tự triển khai.
3. **Chủ cửa hàng / đơn vị tự triển khai** là Bên Kiểm soát dữ liệu tại hạ tầng riêng của mình và tự chịu trách nhiệm tuân thủ pháp luật tại nơi vận hành (bao gồm: thông báo và xin sự đồng ý của nhân viên khi chấm công, bảo mật thiết bị/ổ đĩa, sao lưu dữ liệu, bật HTTPS nội bộ và tuân thủ điều khoản bên thứ ba nếu tự kích hoạt Telegram/Zalo Gateway).

### 3. Chính Sách Bản Demo Cộng Đồng Công Khai (`https://fnb.vnaigc.com`)
Phiên bản chạy tại `https://fnb.vnaigc.com` chỉ là **hộp cát trải nghiệm giao diện mã nguồn mở (`DEMO_SANDBOX_MODE=true`)** phục vụ cộng đồng xem thử trước khi tự tải về cài đặt:

- **Chỉ dùng dữ liệu giả lập:** Hệ thống cảnh báo rõ trên màn hình đăng nhập và thanh tiêu đề. Người truy cập **tuyệt đối không nhập họ tên thật, số điện thoại thật, tài khoản ngân hàng hay bảng lương thật** lên bản Demo.
- **Tự động xóa sạch mỗi 6 giờ:** Lịch trình [`scripts/reset_demo_sandbox.py`](scripts/reset_demo_sandbox.py) định kỳ xóa toàn bộ tệp SQLite/JSON phát sinh và khôi phục về 4 tài khoản mẫu (`admin/1234`, `manager/8888`, `phache/2222`, `nhanvien/1111`).
- **Không sao lưu, không lưu nhật ký truy cập IP:** Bản Demo tắt sao lưu CSDL lên lưu trữ đám mây (`R2`), vô hiệu hóa lưu `Telegram Token` / `Zalo Gateway` ra ngoài, và tắt nhật ký truy cập (`access_log off`) trên Reverse Proxy.

---

<a name="english"></a>
## Part II — English

### 1. 100% Local-First Architecture & Zero Telemetry
`fnbop` (**FnBOps**) is open-source workforce and payroll software licensed under **`AGPL-3.0-only`**. It is built for strict **on-premise data sovereignty**:

- **Zero Telemetry / Zero Analytics:** No telemetry beacons, analytics scripts, external crash reporting, license phone-home calls, or developer-hosted cloud relay.
- **Zero External CDN Dependencies:** Frontend assets (`frontend/vendor/` — Solar Icons, Chart.js) are bundled locally for offline POS operation and verified automatically by [`scripts/audit_schema_contracts.py`](scripts/audit_schema_contracts.py).
- **Local Single-Store Database (`data/fnbop.db`):** All staff records, attendance events, schedules, and ledger entries stay exclusively on infrastructure owned and operated by the deploying store.

### 2. Legal Role & Responsibility Boundary (Including Vietnam Law 91/2025/QH15 & Law 60/2024/QH15)
- **No Cloud Hosting / No Cross-Border Transfer by Author:** **Nguyen Dai Hoanh** and **VNAIGC Drone & Tech Co., Ltd (Tax ID: `4101699631`)** publish open-source code only and **do NOT operate a hosted multi-tenant SaaS**, do NOT collect, store, access, or transfer end-user or employee personal data, and act neither as Data Controller nor Data Processor for self-hosted deployments.
- **Deployer Responsibility:** Each organization self-hosting `fnbop` acts as the sole controller of its own store data and is responsible for local legal compliance (employee consent, device encryption, TLS/LAN access control, local backups, and third-party terms if opting into external Telegram or Zalo Gateway integrations).

### 3. Public Community Sandbox Demo (`https://fnb.vnaigc.com`)
The public instance at `https://fnb.vnaigc.com` runs strictly in `DEMO_SANDBOX_MODE=true` for interface evaluation only:

- **Synthetic Data Only:** Do **NOT** enter real employee names, phone numbers, credentials, or payroll data.
- **Auto-Wipe Every 6 Hours:** [`scripts/reset_demo_sandbox.py`](scripts/reset_demo_sandbox.py) deletes all transient database files every 6 hours and restores the 4 starter demo accounts.
- **Zero Retention:** Demo SQLite snapshots are excluded from cloud/offsite backups, outbound Telegram/Zalo notifications and custom token saving are blocked (`HTTP 403`), and reverse-proxy access logs are disabled (`access_log off`).
