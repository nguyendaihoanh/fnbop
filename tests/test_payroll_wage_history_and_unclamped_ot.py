# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (C) 2026 Nguyen Dai Hoanh (VNAIGC) <hoanh@vnaigc.com>
"""
TDD regression tests for:
1. Monthly wage_history isolation (raising hourly_rate never retroactively mutates prior months),
   including full SQLite schema + staff_repo persistence and /admin/update-staff-profile API.
2. Unclamped OT shifts surfacing into PENDING approval queue while capped at standard pay until approved.
3. Safe backup pruner (`scripts/prune_backups_safe.py`) protecting live DB/JSON/.env files.
"""

import os
import sys
import tempfile
import time
from fastapi.testclient import TestClient

_TEST_DIR = os.path.dirname(os.path.abspath(__file__))
_ROOT_DIR = os.path.dirname(_TEST_DIR)
_BACKEND_DIR = os.path.join(_ROOT_DIR, "backend")
for p in (_ROOT_DIR, _BACKEND_DIR):
    if p not in sys.path:
        sys.path.insert(0, p)

from main import app
from backend.services.auth import create_access_token
from backend.services.db.schema import init_db
from backend.services.db.staff_repo import upsert_staff_account, load_staff_auth_from_sqlite, get_staff_directory_map
from backend.services.payroll_calc import (
    calculate_staff_payslip_breakdown,
    compute_all_shift_records_server_side,
    compute_unclamped_worked_mins,
    resolve_staff_wage_for_month,
)
from scripts.prune_backups_safe import plan_and_prune_backups


def _synthetic_accounts():
    return {
        "nv_test_01": {
            "full_name": "Nhân Viên Kiểm Thử 01",
            "position": "SERVICE",
            "hourly_rate": 22000,
            "previous_hourly_rate": 17000,
            "rate_effective_from": "2026-11",
            "wage_history": {"9": 17000, "2026-09": 17000, "10": 17000, "2026-10": 17000, "11": 22000, "2026-11": 22000},
            "role": "STAFF",
            "aliases": ["NVKT01", "nv_test_01"],
            "sheet_names": ["NVKT01"],
        }
    }


def test_monthly_wage_history_isolates_prior_months():
    """Raising hourly_rate in month 11 must preserve 17,000đ for month 9 & 10 while paying 22,000đ in month 11."""
    accs = _synthetic_accounts()
    acc = accs["nv_test_01"]

    assert resolve_staff_wage_for_month(acc, "9") == 17000
    assert resolve_staff_wage_for_month(acc, "2026-10") == 17000
    assert resolve_staff_wage_for_month(acc, "11") == 22000
    assert resolve_staff_wage_for_month(acc, "2026-12") == 22000

    mock_data = {
        "DỮ LIỆU": [
            ["STT", "Ngày", "Tên Nhân Viên", "Ca", "Vào", "Ra", "Tổng phút", "Ghi chú", "Tháng", "Trễ"],
            ["1", "15/10/2026", "NVKT01", "Sáng", "06:00", "11:30", "330", "", "10", "0"],
            ["2", "15/11/2026", "NVKT01", "Sáng", "06:00", "11:30", "330", "", "11", "0"],
        ]
    }
    res_m10 = calculate_staff_payslip_breakdown("nv_test_01", month="10", data_json=mock_data, staff_accounts=accs)
    res_m11 = calculate_staff_payslip_breakdown("nv_test_01", month="11", data_json=mock_data, staff_accounts=accs)

    assert res_m10["base_wage"] == 17000
    assert res_m10["standard_pay"] == 93500  # 5.5h * 17,000
    assert res_m11["base_wage"] == 22000
    assert res_m11["standard_pay"] == 121000  # 5.5h * 22,000

    computed = compute_all_shift_records_server_side(mock_data, {}, accs)
    assert computed["15/10/2026|NVKT01|Sáng|06:00"]["wage"] == 17000
    assert computed["15/11/2026|NVKT01|Sáng|06:00"]["wage"] == 22000


def test_sqlite_wage_history_persistence_and_api_backfill(tmp_path):
    """SQLite staff_accounts persists wage_history_json, previous_hourly_rate, and rate_effective_from."""
    db_file = str(tmp_path / "test_wh.db")
    init_db(db_file)

    upsert_staff_account(
        username="nv_wh_01",
        full_name="Nhân Viên SQLite 01",
        role="STAFF",
        position="SERVICE",
        hourly_rate=22000,
        wage_history={"9": 18000, "2026-09": 18000, "10": 18000, "2026-10": 18000, "11": 22000, "2026-11": 22000},
        previous_hourly_rate=18000,
        rate_effective_from="2026-11",
        db_path=db_file,
    )

    loaded = load_staff_auth_from_sqlite(db_path=db_file)
    acc = loaded["staff_accounts"]["nv_wh_01"]
    assert acc["hourly_rate"] == 22000
    assert acc["previous_hourly_rate"] == 18000
    assert acc["rate_effective_from"] == "2026-11"
    assert acc["wage_history"]["9"] == 18000
    assert acc["wage_history"]["2026-11"] == 22000

    # Calling upsert again WITHOUT wage_history must preserve existing DB history
    upsert_staff_account(
        username="nv_wh_01",
        full_name="Nhân Viên SQLite 01",
        role="STAFF",
        position="SERVICE",
        hourly_rate=22000,
        db_path=db_file,
    )
    dir_map = get_staff_directory_map(db_path=db_file)
    assert dir_map["nv_wh_01"]["wage_history"]["10"] == 18000
    assert dir_map["nv_wh_01"]["previous_hourly_rate"] == 18000

    # API test: Admin creates a disposable synthetic staff and raises rate with effective_month="2026-11"
    client = TestClient(app)
    admin_tok = create_access_token({"sub": "admin", "role": "ADMIN"})
    res_create = client.post(
        "/api/v1/cc/admin/create-staff-account",
        headers={"Authorization": f"Bearer {admin_tok}"},
        json={
            "username": "nv_api_wh",
            "full_name": "Nhân Viên API Wage History",
            "pin": "2468",
            "role": "STAFF",
            "position": "SERVICE",
            "gender": "NAM",
            "hourly_rate": 18000,
        },
    )
    assert res_create.status_code == 200, res_create.text
    created_uname = res_create.json()["username"]

    res_up = client.post(
        "/api/v1/cc/admin/update-staff-profile",
        headers={"Authorization": f"Bearer {admin_tok}"},
        json={"username": created_uname, "hourly_rate": 24000, "effective_month": "2026-11"},
    )
    assert res_up.status_code == 200, res_up.text

    res_list = client.get("/api/v1/cc/admin/staff-accounts", headers={"Authorization": f"Bearer {admin_tok}"})
    assert res_list.status_code == 200
    accs = res_list.json().get("accounts") or res_list.json().get("staff_accounts") or {}
    nv_acc = accs[created_uname]
    assert nv_acc["hourly_rate"] == 24000
    assert nv_acc["previous_hourly_rate"] == 18000
    assert nv_acc["rate_effective_from"] == "2026-11"
    assert nv_acc["wage_history"]["10"] == 18000
    assert nv_acc["wage_history"]["11"] == 24000


def test_clamped_morning_ot_surfaces_as_pending_and_caps_pay_until_approved():
    """Clamped effective_duration_mins=345 vs actual 05:54->12:46 (406p from 06:00) must surface as PENDING."""
    accs = _synthetic_accounts()
    raw_logs = [
        {
            "id": 9101,
            "username": "nv_test_01",
            "full_name": "Nhân Viên Kiểm Thử 01",
            "date": "29/11/2026",
            "shift": "Ca Sáng",
            "shift_name": "Ca Sáng",
            "shift_key": "sang",
            "checkin": "05:54",
            "checkout": "12:46",
            "duration_mins": 412,
            "effective_duration_mins": 345,
            "scheduled_start": "06:00",
            "scheduled_end": "11:30",
            "status": "ON_TIME",
            "hourly_rate_snapshot": 22000,
        }
    ]

    res = calculate_staff_payslip_breakdown(
        staff_name="nv_test_01",
        attendance_logs=raw_logs,
        staff_accounts=accs,
        month="11",
    )
    assert res["total_shifts"] == 1
    sh = res["shift_records"][0]
    assert sh["ot_status"] == "PENDING"
    assert sh["minutes"] == 406.0
    assert sh["effective_minutes"] == 330.0

    unclamped = compute_unclamped_worked_mins("05:54", "12:46", scheduled_start="06:00", fallback_tot_mins=412)
    assert unclamped == 406.0
    mock_data = {
        "DỮ LIỆU": [
            ["STT", "Ngày", "Tên Nhân Viên", "Ca", "Vào", "Ra", "Tổng phút", "Ghi chú", "Tháng", "Trễ"],
            ["1", "29/11/2026", "Nhân Viên Kiểm Thử 01", "Sáng", "05:54", "12:46", str(int(unclamped)), "", "11", "0"],
        ]
    }
    computed = compute_all_shift_records_server_side(mock_data, {}, accs)
    rec = computed["29/11/2026|NVKT01|Sáng|05:54"]
    assert rec["otStatus"] == "PENDING"
    assert rec["mins"] == 406.0
    assert rec["effectiveMins"] == 330.0


def test_early_checkin_and_extreme_ot_safeguards():
    """Early check-in stays STANDARD (354p <= 390p); APPROVE/CUT & >720p cap behave safely."""
    accs = _synthetic_accounts()
    early_logs = [
        {
            "id": 9102,
            "username": "nv_test_01",
            "full_name": "Nhân Viên Kiểm Thử 01",
            "date": "05/11/2026",
            "shift": "Ca Tối",
            "shift_name": "Ca Tối",
            "shift_key": "toi",
            "checkin": "16:41",
            "checkout": "22:54",
            "duration_mins": 373,
            "effective_duration_mins": 354,
            "scheduled_start": "17:00",
            "scheduled_end": "23:00",
            "status": "ON_TIME",
            "hourly_rate_snapshot": 22000,
        }
    ]
    res_early = calculate_staff_payslip_breakdown("nv_test_01", month="11", attendance_logs=early_logs, staff_accounts=accs)
    assert res_early["shift_records"][0]["ot_status"] == "STANDARD"
    assert res_early["shift_records"][0]["effective_minutes"] == 354.0

    extreme_logs = [
        {
            "id": 9103,
            "username": "nv_test_01",
            "full_name": "Nhân Viên Kiểm Thử 01",
            "date": "29/11/2026",
            "shift": "Ca Sáng",
            "shift_name": "Ca Sáng",
            "shift_key": "sang",
            "checkin": "06:00",
            "checkout": "19:30",
            "duration_mins": 810,
            "effective_duration_mins": 810,
            "scheduled_start": "06:00",
            "scheduled_end": "11:30",
            "status": "ON_TIME",
            "hourly_rate_snapshot": 22000,
        }
    ]
    res_ext = calculate_staff_payslip_breakdown("nv_test_01", month="11", attendance_logs=extreme_logs, staff_accounts=accs)
    assert res_ext["shift_records"][0]["ot_status"] == "PENDING"
    assert res_ext["shift_records"][0]["effective_minutes"] == 330.0

    res_appr = calculate_staff_payslip_breakdown(
        "nv_test_01",
        month="11",
        attendance_logs=extreme_logs,
        shift_approvals={"29/11/2026|NVKT01|Ca Sáng|06:00": {"status": "APPROVE", "approved_mins": 420}},
        staff_accounts=accs,
    )
    assert res_appr["shift_records"][0]["ot_status"] == "APPROVED"
    assert res_appr["shift_records"][0]["effective_minutes"] == 420.0

    res_cut = calculate_staff_payslip_breakdown(
        "nv_test_01",
        month="11",
        attendance_logs=extreme_logs,
        shift_approvals={"29/11/2026|NVKT01|Ca Sáng|06:00": {"status": "CUT", "approved_mins": 330}},
        staff_accounts=accs,
    )
    assert res_cut["shift_records"][0]["ot_status"] == "CUT"
    assert res_cut["shift_records"][0]["effective_minutes"] == 330.0


def test_prune_backups_safe_protects_live_files_and_supports_dry_run():
    """Dry-run deletes nothing; live DB/JSON/.env are protected even on --apply."""
    with tempfile.TemporaryDirectory() as tmpdir:
        data_dir = os.path.join(tmpdir, "data")
        bdir = os.path.join(data_dir, "backups")
        os.makedirs(bdir, exist_ok=True)

        live_db = os.path.join(data_dir, "fnbop.db")
        live_json = os.path.join(data_dir, "data.json")
        live_env = os.path.join(tmpdir, ".env")
        old_bak = os.path.join(data_dir, "stale.json.bak_old")
        old_arch = os.path.join(bdir, "backup_very_old.zip")

        for p in (live_db, live_json, live_env, old_bak, old_arch):
            with open(p, "w", encoding="utf-8") as f:
                f.write("data")

        now_ts = time.time()
        old_ts = now_ts - (30 * 86400)
        os.utime(old_bak, (old_ts, old_ts))
        os.utime(old_arch, (old_ts, old_ts))
        os.utime(live_db, (old_ts, old_ts))

        # Add 2 newer archives with keep_min=1 so old_arch is outside keep_min & keep_days
        for i in range(2):
            np = os.path.join(bdir, f"backup_new_{i}.zip")
            with open(np, "w", encoding="utf-8") as f:
                f.write("new")
            os.utime(np, (now_ts - i * 10, now_ts - i * 10))

        dry = plan_and_prune_backups(tmpdir, keep_days=14, keep_min=1, apply=False, now_ts=now_ts)
        assert dry["mode"] == "DRY_RUN"
        assert dry["deleted_count"] == 0
        assert dry["delete_candidate_count"] == 2
        assert os.path.exists(old_bak) and os.path.exists(old_arch)

        applied = plan_and_prune_backups(tmpdir, keep_days=14, keep_min=1, apply=True, now_ts=now_ts)
        assert applied["mode"] == "APPLY"
        assert applied["deleted_count"] == 2
        assert not os.path.exists(old_bak)
        assert not os.path.exists(old_arch)
        assert os.path.exists(live_db)
        assert os.path.exists(live_json)
        assert os.path.exists(live_env)
