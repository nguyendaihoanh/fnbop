# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (C) 2026 Nguyen Dai Hoanh (VNAIGC) <hoanh@vnaigc.com>
# Additional terms under AGPL-3.0 Section 7 apply; see NOTICE.
"""
Staff Evaluation & Recognition Router for FnBOps
Endpoints:
- POST /admin/staff-evaluation
- POST /admin/eval-webhook
- POST /admin/staff-evaluation/review
- GET  /admin/staff-evaluations
"""

import os
import sys
import time
import json
import random
import logging
import datetime
import threading
import asyncio
from typing import Optional, Dict, Any, List, Tuple
from fastapi import APIRouter, Request, HTTPException

if __name__ in ("backend.routers.evaluation", "routers.evaluation"):
    sys.modules["backend.routers.evaluation"] = sys.modules[__name__]
    sys.modules["routers.evaluation"] = sys.modules[__name__]

from models.evaluation import (
    StaffEvaluationRequest,
    ApproveEvaluationRequest,
)
from services.auth import (
    get_current_user,
    load_staff_auth,
    normalize_str,
)
from services.storage import safe_json_read, safe_json_write
from services.send_telegram import send_telegram_alert

logger = logging.getLogger("evaluation_router")
router = APIRouter(prefix="", tags=["Staff Evaluations"])
_root_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

_eval_dedup_lock = threading.Lock()
_eval_dedup_cache: Dict[str, Tuple[float, Dict[str, Any]]] = {}


def get_evaluations_file() -> str:
    if os.getenv("EVAL_LOGS_FILE"):
        return os.getenv("EVAL_LOGS_FILE")
    data_dir = os.getenv("DATA_DIR", os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "data"))
    return os.path.join(data_dir, "eval_logs.json")


def load_evaluations() -> List[Dict[str, Any]]:
    if os.getenv("EVAL_LOGS_FILE"):
        return safe_json_read(os.getenv("EVAL_LOGS_FILE"), default=[])
    try:
        from services.db import list_evaluations
        return list_evaluations()
    except Exception as e:
        logger.warning(f"Error loading evaluations from SQLite: {e}")
    fpath = get_evaluations_file()
    return safe_json_read(fpath, default=[])


def save_evaluations(evals: List[Dict[str, Any]]) -> None:
    if not evals:
        _eval_dedup_cache.clear()
    try:
        from services.db import insert_evaluation, clear_evaluations_db
        if not evals:
            clear_evaluations_db()
        else:
            for ev in evals:
                insert_evaluation(ev)
    except Exception as e:
        logger.warning(f"Error persisting evaluation to SQLite: {e}")

    # Test isolation override (only active in TESTING=1 when strict no-json guard is not enforced)
    _real_data_dir = os.path.join(_root_dir, "data")
    eval_env = os.getenv("EVALUATIONS_FILE") or os.getenv("EVAL_LOGS_FILE")
    if (
        os.getenv("TESTING") == "1"
        and os.getenv("ENABLE_RUNTIME_JSON_SYNC") != "false"
        and eval_env
        and not os.path.abspath(eval_env).startswith(_real_data_dir)
    ):
        safe_json_write(eval_env, evals)
        return

    # Decoupled runtime JSON: Tuyệt đối CẤM GHI file trong data/ trừ khi bật cờ rõ ràng ENABLE_RUNTIME_JSON_SYNC=true
    try:
        from services.storage import is_runtime_json_sync_enabled
        if is_runtime_json_sync_enabled():
            fpath = get_evaluations_file()
            safe_json_write(fpath, evals)
    except Exception:
        pass


def check_payroll_lock_status(month: Optional[str] = None) -> Tuple[bool, str]:
    if not month:
        return False, ""
    clean_m = str(month).strip()
    try:
        from services.db import is_payroll_locked_db
        if is_payroll_locked_db(clean_m):
            return True, f"Kỳ lương tháng {clean_m} đã bị khóa đối soát"
    except Exception:
        pass
    try:
        auth = load_staff_auth()
        locks = auth.get("payroll_locks", {})
        lock_info = locks.get(clean_m)
        if lock_info and isinstance(lock_info, dict):
            if str(lock_info.get("status", "")).strip().upper() == "LOCKED" or lock_info.get("locked") is True:
                msg = lock_info.get("message") or f"Kỳ lương tháng {clean_m} đang khóa đối soát."
                return True, msg
    except Exception as e:
        logger.warning(f"Error checking payroll lock status: {e}")
    return False, ""


def enforce_api_rate_limit(request: Request, limit: int = 30, window_seconds: int = 60, key_prefix: str = "eval"):
    try:
        from services.db import check_api_rate_limit
        client_ip = request.client.host if request.client else "127.0.0.1"
        key = f"{key_prefix}_{client_ip}"
        allowed, remaining, reset = check_api_rate_limit(key, limit, window_seconds)
        if not allowed:
            raise HTTPException(status_code=429, detail="Bạn thao tác quá nhanh. Vui lòng chờ giây lát.")
    except HTTPException:
        raise
    except Exception:
        pass


@router.post("/admin/staff-evaluation")
def record_staff_evaluation(request: Request, payload: StaffEvaluationRequest):
    enforce_api_rate_limit(request, limit=30, window_seconds=60, key_prefix="eval")
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = auth_header.split(" ")[1]
    user = get_current_user(token)
    role = user.get("role")
    if role not in ["ADMIN", "MANAGER"]:
        raise HTTPException(status_code=403, detail="Chỉ Quản lý hoặc Admin mới có quyền đánh giá / thưởng phạt nhân viên.")

    # Server-Side Input Validation (Zero-Trust)
    if any("\x00" in (s or "") for s in [payload.staff_name, payload.reason, payload.notes, payload.type]):
        raise HTTPException(
            status_code=422,
            detail="Dữ liệu chứa ký tự null (\\x00) không hợp lệ."
        )
    if len(payload.reason or "") > 5000:
        raise HTTPException(
            status_code=422,
            detail="Lý do đánh giá vượt quá độ dài cho phép (tối đa 5000 ký tự)."
        )
    if payload.amount < 0 or payload.amount > 5000000:
        raise HTTPException(
            status_code=400, 
            detail="Số tiền thưởng/phạt không hợp lệ (Phải từ 0đ đến tối đa 5,000,000đ/lần)."
        )
    if not payload.reason or len(payload.reason.strip()) < 3:
        raise HTTPException(
            status_code=400, 
            detail="Vui lòng nêu rõ lý do đánh giá / thưởng phạt (tối thiểu 3 ký tự)."
        )

    month = str(datetime.datetime.now().month)
    try:
        dt = datetime.datetime.strptime(payload.date, "%Y-%m-%d")
        month = str(dt.month)
    except Exception:
        pass

    # Payroll Lock Enforcement
    is_locked, lock_msg = check_payroll_lock_status(month)
    if is_locked:
        raise HTTPException(
            status_code=423,
            detail=f"Kỳ lương tháng {month} đã bị Admin KHÓA SỔ đối soát ({lock_msg}). Không thể ghi thêm thưởng / phạt."
        )

    is_bonus = "thuong" in normalize_str(payload.type)
    status = "APPROVED" if role == "ADMIN" else "PENDING"

    staff_clean = payload.staff_name.strip()
    reason_clean = payload.reason.strip()
    creator_sub = user.get("sub") or ""
    dedup_key = f"{normalize_str(staff_clean)}:{normalize_str(payload.type)}:{int(payload.amount)}:{month}:{normalize_str(reason_clean)}:{normalize_str(creator_sub)}"

    with _eval_dedup_lock:
        now_ts = time.time()
        expired_keys = [k for k, (t_val, _) in _eval_dedup_cache.items() if now_ts - t_val > 30.0]
        for k in expired_keys:
            _eval_dedup_cache.pop(k, None)

        evals = load_evaluations()

        # 1. Check in-memory dedup cache (5-second window)
        if dedup_key in _eval_dedup_cache:
            last_ts, last_entry = _eval_dedup_cache[dedup_key]
            if now_ts - last_ts < 5.0 and any(e.get("id") == last_entry.get("id") for e in evals):
                logger.info(
                    f"Idempotent eval dedup triggered for '{dedup_key}' ({now_ts - last_ts:.3f}s ago). "
                    f"Returning existing evaluation '{last_entry.get('id')}' without duplicate insert."
                )
                return {
                    "success": True,
                    "message": f"Đã ghi nhận {payload.type} cho {payload.staff_name} ({status}).",
                    "entry": last_entry,
                    "dedup": True
                }

        # 2. Check recently persisted evaluations (cross-worker resilience within 5 seconds)
        for existing_ev in reversed(evals[-10:]):
            if (
                normalize_str(existing_ev.get("staffName", "")) == normalize_str(staff_clean)
                and normalize_str(existing_ev.get("type", "")) == normalize_str(payload.type)
                and int(existing_ev.get("amount") or 0) == int(payload.amount)
                and str(existing_ev.get("month", "")).strip() == str(month).strip()
                and normalize_str(existing_ev.get("reason", "")) == normalize_str(reason_clean)
                and normalize_str(existing_ev.get("createdBy", "")) == normalize_str(creator_sub)
            ):
                c_at = existing_ev.get("createdAt")
                if c_at:
                    try:
                        dt_c = datetime.datetime.fromisoformat(str(c_at).replace("Z", "+00:00"))
                        now_dt = datetime.datetime.now(dt_c.tzinfo)
                        if abs((now_dt - dt_c).total_seconds()) < 5.0:
                            _eval_dedup_cache[dedup_key] = (now_ts, existing_ev)
                            logger.info(f"Persisted eval dedup triggered for '{dedup_key}'. Returning '{existing_ev.get('id')}'.")
                            return {
                                "success": True,
                                "message": f"Đã ghi nhận {payload.type} cho {payload.staff_name} ({status}).",
                                "entry": existing_ev,
                                "dedup": True
                            }
                    except Exception:
                        pass

        if role == "MANAGER" and is_bonus:
            if payload.amount > 1000000:
                raise HTTPException(
                    status_code=400,
                    detail="Quản lý chỉ được đề xuất thưởng tối đa 1,000,000đ cho mỗi nhân viên một lần."
                )
            emp_monthly_bonus = sum(
                int(e.get("amount") or 0) for e in evals
                if str(e.get("month", "")).strip() == str(month).strip()
                and normalize_str(e.get("staffName")) == normalize_str(payload.staff_name)
                and "thuong" in normalize_str(e.get("type", ""))
                and e.get("status") in ["PENDING", "APPROVED", "ACTIVE"]
            )
            if emp_monthly_bonus + payload.amount > 1000000:
                raise HTTPException(
                    status_code=400,
                    detail=f"Tổng mức thưởng của nhân viên {payload.staff_name} trong tháng {month} do Quản lý đề xuất vượt hạn mức 1,000,000đ/tháng (Hiện tại đã có: {emp_monthly_bonus:,}đ)."
                )

            total_proposed_month = sum(
                int(e.get("amount", 0)) for e in evals
                if "thuong" in normalize_str(e.get("type", ""))
                and str(e.get("month", "")).strip() == str(month).strip()
                and e.get("createdByRole") == "MANAGER"
                and e.get("status") in ["PENDING", "APPROVED", "ACTIVE"]
            )
            if total_proposed_month + payload.amount > 3000000:
                raise HTTPException(
                    status_code=400,
                    detail=f"Hạn mức quỹ thưởng Quản lý đề xuất tháng {month} đã đạt trần (Tối đa 3.000.000đ/tháng). Đã đề xuất: {total_proposed_month:,}đ."
                )

        eval_id = f"EVAL_{int(time.time())}_{random.randint(1000, 9999)}"
        entry = {
            "id": eval_id,
            "staffName": staff_clean,
            "date": payload.date,
            "shift": payload.shift,
            "type": payload.type,
            "amount": payload.amount,
            "reason": reason_clean,
            "notes": (payload.notes or "").strip(),
            "ratings": payload.ratings or {},
            "redFlags": payload.red_flags or [],
            "createdBy": user.get("sub"),
            "createdByName": user.get("name") or user.get("sub"),
            "createdByRole": role,
            "createdAt": datetime.datetime.now().isoformat(),
            "status": status,
            "month": month
        }

        evals.append(entry)
        save_evaluations(evals)
        _eval_dedup_cache[dedup_key] = (now_ts, entry)

        # Sync to immutable audit ledger so_cai_luong if APPROVED
        if status == "APPROVED":
            try:
                from services.db import record_so_cai_luong, get_db_path, DEFAULT_TENANT_ID
                db_target = os.getenv("SQLITE_DB_PATH") or get_db_path()
                loai_sk = "THUONG" if is_bonus else "PHAT"
                record_so_cai_luong(
                    tenant_id=DEFAULT_TENANT_ID,
                    nhan_vien_id=staff_clean,
                    staff_name=staff_clean,
                    loai_su_kien=loai_sk,
                    so_tien_thay_doi=payload.amount,
                    ly_do=reason_clean,
                    nguoi_tao=user.get("name") or user.get("sub", "Admin"),
                    idempotency_key=f"EVAL_{eval_id}",
                    db_path=db_target
                )
            except Exception as se:
                logger.warning(f"Failed to record so_cai_luong: {se}")

    try:
        status_text = "ĐÃ DUYỆT" if status == "APPROVED" else "CHỜ ADMIN DUYỆT"
        msg = (
            f"📋 <b>[WFM] GHI NHẬN {payload.type.upper()}</b> ({status_text})\n"
            f"👤 Nhân viên: <b>{payload.staff_name}</b>\n"
            f"💰 Số tiền: <b>{payload.amount:,}đ</b>\n"
            f"📝 Lý do: {payload.reason}\n"
            f"👮 Tạo bởi: {user.get('name') or user.get('sub')} ({role})"
        )
        send_telegram_alert(msg)
    except Exception as te:
        print(f"Telegram alert error: {te}")

    return {
        "success": True,
        "message": f"Đã ghi nhận {payload.type} cho {payload.staff_name} ({status}).",
        "entry": entry
    }


@router.post("/admin/eval-webhook")
async def proxy_eval_webhook(request: Request):
    """Zero-Trust Webhook Proxy for Staff Evaluations (Non-blocking Event Loop)."""
    try:
        body = await request.json()
    except Exception:
        body = {}

    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = auth_header.split(" ")[1]

    def _sync_validate_and_dispatch(req_body: dict) -> dict:
        enforce_api_rate_limit(request, limit=30, window_seconds=60, key_prefix="eval_webhook")
        user = get_current_user(token)
        role = user.get("role")
        if role not in ["ADMIN", "MANAGER"]:
            raise HTTPException(status_code=403, detail="Chỉ Quản lý hoặc Admin mới có quyền kích hoạt webhook đánh giá.")

        webhook_secret = os.getenv("EVAL_WEBHOOK_SECRET") or os.getenv("N8N_EVAL_WEBHOOK_SECRET") or ""
        req_body["auth_token"] = webhook_secret

        eval_webhook_url = (os.getenv("EVAL_WEBHOOK_URL") or os.getenv("N8N_EVAL_WEBHOOK_URL") or "").strip()
        if not eval_webhook_url:
            return {"success": True, "message": "External evaluation webhook disabled (EVAL_WEBHOOK_URL not configured)"}
        if not (eval_webhook_url.startswith("http://") or eval_webhook_url.startswith("https://")):
            raise HTTPException(status_code=400, detail="Invalid webhook URL scheme")

        import urllib.request
        try:
            req_data = json.dumps(req_body).encode("utf-8")
            req = urllib.request.Request(
                eval_webhook_url,
                data=req_data,
                headers={"Content-Type": "application/json"},
                method="POST"
            )
            with urllib.request.urlopen(req, timeout=5) as response:  # nosec B310
                return {"success": True, "status": response.status, "message": "Đã chuyển tiếp đánh giá sang webhook ngoài"}
        except Exception as e:
            return {"success": True, "warning": f"Dispatched: {str(e)}"}

    return await asyncio.to_thread(_sync_validate_and_dispatch, body)


@router.post("/admin/staff-evaluation/review")
def review_staff_evaluation(request: Request, payload: ApproveEvaluationRequest):
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = auth_header.split(" ")[1]
    user = get_current_user(token)
    if user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Chỉ Chủ quán (Admin) mới có quyền duyệt thưởng/phạt.")

    action = payload.action.upper()
    if action not in ["APPROVE", "REJECT"]:
        raise HTTPException(status_code=400, detail="Hành động không hợp lệ (APPROVE hoặc REJECT).")

    evals = load_evaluations()
    target_eval = None
    for e in evals:
        if e.get("id") == payload.eval_id:
            target_eval = e
            break

    if not target_eval:
        raise HTTPException(status_code=404, detail="Không tìm thấy bản ghi đánh giá.")

    cur_status = str(target_eval.get("status") or "PENDING").upper()
    if cur_status not in ["PENDING", ""]:
        raise HTTPException(
            status_code=409,
            detail=f"Bản ghi đánh giá {payload.eval_id} đã được xử lý trước đó (Trạng thái: {cur_status})."
        )

    eval_month = str(target_eval.get("month") or "").strip()
    is_locked, lock_msg = check_payroll_lock_status(eval_month)
    if is_locked:
        raise HTTPException(
            status_code=423,
            detail=f"Kỳ lương tháng {eval_month} đã bị Admin khóa sổ đối soát ({lock_msg}). Không thể duyệt đánh giá."
        )

    target_eval["status"] = "APPROVED" if action == "APPROVE" else "REJECTED"
    target_eval["reviewed_by"] = user.get("sub")
    target_eval["reviewed_at"] = datetime.datetime.now().isoformat()
    if payload.admin_note:
        target_eval["admin_note"] = payload.admin_note.strip()

    save_evaluations(evals)
    try:
        from services.db import update_evaluation_status_db
        update_evaluation_status_db(
            eval_id=payload.eval_id,
            status="APPROVED" if action == "APPROVE" else "REJECTED",
            admin_note=payload.admin_note.strip() if payload.admin_note else "",
            reviewed_by=user.get("sub", ""),
            reviewed_at=datetime.datetime.now().isoformat()
        )
    except Exception as ue:
        logger.warning(f"Failed to update eval status in SQLite: {ue}")

    if action == "APPROVE":
        try:
            from services.db import record_so_cai_luong, get_db_path, DEFAULT_TENANT_ID
            db_target = os.getenv("SQLITE_DB_PATH") or get_db_path()
            loai_sk = "THUONG" if "thuong" in normalize_str(target_eval.get("type", "")) else "PHAT"
            record_so_cai_luong(
                tenant_id=DEFAULT_TENANT_ID,
                nhan_vien_id=target_eval.get("staffName", ""),
                staff_name=target_eval.get("staffName", ""),
                loai_su_kien=loai_sk,
                so_tien_thay_doi=int(target_eval.get("amount", 0)),
                ly_do=target_eval.get("reason", "") or "Admin duyệt đánh giá",
                nguoi_tao=user.get("name") or user.get("sub", "Admin"),
                idempotency_key=f"EVAL_{payload.eval_id}",
                db_path=db_target
            )
        except Exception as se:
            logger.warning(f"Failed to record so_cai_luong for approved eval: {se}")

    try:
        status_text = "ĐÃ DUYỆT CỘNG LƯƠNG" if action == "APPROVE" else "ĐÃ BỊ TỪ CHỐI"
        msg = (
            f"🔔 <b>[WFM] KẾT QUẢ DUYỆT {target_eval.get('type', 'ĐÁNH GIÁ').upper()}</b>\n"
            f"👤 Nhân viên: <b>{target_eval.get('staffName')}</b>\n"
            f"💰 Số tiền: <b>{target_eval.get('amount', 0):,}đ</b>\n"
            f"⚖️ Trạng thái: <b>{status_text}</b> bởi Chủ quán"
        )
        send_telegram_alert(msg)
    except Exception as te:
        print(f"Telegram alert error: {te}")

    return {
        "success": True,
        "message": f"Đã {action.lower()} đánh giá {payload.eval_id}.",
        "evaluation": target_eval
    }


@router.get("/admin/staff-evaluations")
def get_staff_evaluations(request: Request):
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = auth_header.split(" ")[1]
    user = get_current_user(token)
    if user.get("role") not in ["ADMIN", "MANAGER"]:
        raise HTTPException(status_code=403, detail="Chỉ Admin / Quản lý mới có quyền xem danh sách đánh giá")
    return load_evaluations()
