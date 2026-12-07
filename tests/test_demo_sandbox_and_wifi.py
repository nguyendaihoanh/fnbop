# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (C) 2026 Nguyen Dai Hoanh (VNAIGC) <hoanh@vnaigc.com>
# Additional terms under AGPL-3.0 Section 7 apply; see NOTICE.
"""Tests for 1-click store WiFi multi-IP binding and Zero-PII DEMO_SANDBOX_MODE."""

import os
import subprocess
import sys
import tempfile

from starlette.testclient import TestClient

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(CURRENT_DIR)
BACKEND_DIR = os.path.join(PROJECT_ROOT, "backend")
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from main import app
from services.auth import create_access_token
from services.attendance_service import get_current_cafe_ip, is_matching_cafe_wifi, set_current_cafe_ip

client = TestClient(app)


def test_store_wifi_ip_rbac_and_multi_ip_append_cap():
    admin_tok = create_access_token({"sub": "admin", "role": "ADMIN", "name": "Admin"})
    mgr_tok = create_access_token({"sub": "manager", "role": "MANAGER", "name": "Manager"})
    staff_tok = create_access_token({"sub": "nhanvien", "role": "STAFF", "name": "Staff"})

    orig_demo = os.environ.pop("DEMO_SANDBOX_MODE", None)
    orig_ip = get_current_cafe_ip()
    try:
        # STAFF forbidden
        assert client.get("/api/v1/cc/store/wifi-ip", headers={"Authorization": f"Bearer {staff_tok}"}).status_code == 403
        assert client.post("/api/v1/cc/store/wifi-ip", headers={"Authorization": f"Bearer {staff_tok}"}, json={"cafe_ip": "203.0.113.10"}).status_code == 403

        # Invalid IP rejected
        bad = client.post(
            "/api/v1/cc/store/wifi-ip",
            headers={"Authorization": f"Bearer {admin_tok}"},
            json={"cafe_ip": "not-an-ip", "mode": "replace"},
        )
        assert bad.status_code == 400

        # Replace + append by MANAGER capped at 5
        r1 = client.post(
            "/api/v1/cc/store/wifi-ip",
            headers={"Authorization": f"Bearer {mgr_tok}"},
            json={"cafe_ip": "203.0.113.1", "mode": "replace"},
        )
        assert r1.status_code == 200
        assert r1.json()["cafe_ip"] == "203.0.113.1"

        for idx in range(2, 8):
            rx = client.post(
                "/api/v1/cc/store/wifi-ip",
                headers={"Authorization": f"Bearer {mgr_tok}"},
                json={"cafe_ip": f"203.0.113.{idx}", "mode": "append"},
            )
            assert rx.status_code == 200

        saved = get_current_cafe_ip()
        parts = [p.strip() for p in saved.split(",") if p.strip()]
        assert len(parts) == 5
        assert parts == ["203.0.113.3", "203.0.113.4", "203.0.113.5", "203.0.113.6", "203.0.113.7"]
        assert is_matching_cafe_wifi("203.0.113.7", saved) is True
        assert is_matching_cafe_wifi("203.0.113.1", saved) is False
    finally:
        set_current_cafe_ip(orig_ip or "127.0.0.1")
        if orig_demo is not None:
            os.environ["DEMO_SANDBOX_MODE"] = orig_demo


def test_demo_sandbox_mode_blocks_external_channels_and_allows_demo_checkin(monkeypatch):
    monkeypatch.setenv("DEMO_SANDBOX_MODE", "true")
    admin_tok = create_access_token({"sub": "admin", "role": "ADMIN", "name": "Admin"})

    cfg_res = client.get("/api/v1/cc/store/config")
    assert cfg_res.status_code == 200
    body = cfg_res.json()
    assert body["demo_sandbox_mode"] is True
    assert body["source_repo"] == "https://github.com/nguyendaihoanh/fnbop"

    # Geofence bypass in demo mode even for external WAN IP
    assert is_matching_cafe_wifi("198.51.100.42", "203.0.113.99") is True

    # Mutating WiFi IP, sending Telegram test, or saving external tokens/Zalo must fail closed (403)
    assert client.post(
        "/api/v1/cc/store/wifi-ip",
        headers={"Authorization": f"Bearer {admin_tok}"},
        json={"cafe_ip": "198.51.100.42"},
    ).status_code == 403

    assert client.post(
        "/api/v1/cc/store/test-telegram",
        headers={"Authorization": f"Bearer {admin_tok}"},
        json={"bot_token": "123456:fake", "chat_id": "999"},
    ).status_code == 403

    assert client.post(
        "/api/v1/cc/store/config",
        headers={"Authorization": f"Bearer {admin_tok}"},
        json={"telegram_notifications": {"bot_token": "123:abc", "chat_id": "111"}},
    ).status_code == 403

    assert client.post(
        "/api/v1/cc/store/config",
        headers={"Authorization": f"Bearer {admin_tok}"},
        json={"zalo_notifications": {"enabled": True}},
    ).status_code == 403


def test_reset_demo_sandbox_script_requires_guards_and_resets_cleanly():
    script_path = os.path.join(PROJECT_ROOT, "scripts", "reset_demo_sandbox.py")
    with tempfile.TemporaryDirectory() as tmp_dir:
        sentinel = os.path.join(tmp_dir, "fnbop.db")
        with open(sentinel, "wb") as f:
            f.write(b"keep-me-when-unconfirmed")

        # 1. Must refuse without DEMO_SANDBOX_MODE=true
        env_off = {k: v for k, v in os.environ.items() if k != "DEMO_SANDBOX_MODE"}
        env_off["DEMO_SANDBOX_MODE"] = "false"
        r_refuse = subprocess.run(
            [sys.executable, script_path, "--confirm-reset", "--data-dir", tmp_dir],
            env=env_off,
            capture_output=True,
            text=True,
        )
        assert r_refuse.returncode != 0
        assert open(sentinel, "rb").read() == b"keep-me-when-unconfirmed"

        # 2. Must succeed when BOTH DEMO_SANDBOX_MODE=true and --confirm-reset are supplied
        env_on = dict(env_off)
        env_on["DEMO_SANDBOX_MODE"] = "true"
        r_ok = subprocess.run(
            [sys.executable, script_path, "--confirm-reset", "--data-dir", tmp_dir],
            env=env_on,
            capture_output=True,
            text=True,
        )
        assert r_ok.returncode == 0, r_ok.stderr
        assert "Demo sandbox reset OK" in r_ok.stdout
        assert os.path.exists(os.path.join(tmp_dir, "fnbop.db"))
        assert os.path.exists(os.path.join(tmp_dir, "staff_auth.json"))
