# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (C) 2026 Nguyen Dai Hoanh (VNAIGC) <hoanh@vnaigc.com>
# Additional terms under AGPL-3.0 Section 7 apply; see NOTICE.
"""Tests for .env JWT auto-bootstrap (Win/Mac out-of-the-box) and 1-click launchers."""

import os
import re
import shutil
import stat
import subprocess
import sys
import tempfile

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(CURRENT_DIR)
BACKEND_DIR = os.path.join(PROJECT_ROOT, "backend")


def _run_auth_bootstrap_in_dir(workdir: str, extra_env=None):
    env = {
        k: v
        for k, v in os.environ.items()
        if k not in ("JWT_SECRET_KEY", "DATA_DIR", "TESTING")
    }
    env["PYTHONPATH"] = f"{workdir}:{BACKEND_DIR}"
    if extra_env:
        env.update(extra_env)

    code = (
        "import os, sys;"
        f"sys.path.insert(0, {BACKEND_DIR!r});"
        "import services.auth as a;"
        f"a._root_dir = {workdir!r};"
        f"a._env_path = os.path.join({workdir!r}, '.env');"
        f"a._env_example_path = os.path.join({workdir!r}, '.env.example');"
        "os.environ.pop('JWT_SECRET_KEY', None);"
        "s = a.ensure_bootstrap_jwt_secret();"
        "print('RES=' + str(s));"
    )
    return subprocess.run(
        [sys.executable, "-c", code],
        cwd=workdir,
        env=env,
        capture_output=True,
        text=True,
    )


def test_jwt_bootstrap_replaces_env_example_placeholder():
    with tempfile.TemporaryDirectory() as tmp:
        shutil.copyfile(os.path.join(PROJECT_ROOT, ".env.example"), os.path.join(tmp, ".env"))
        shutil.copyfile(os.path.join(PROJECT_ROOT, ".env.example"), os.path.join(tmp, ".env.example"))

        proc = _run_auth_bootstrap_in_dir(tmp)
        assert proc.returncode == 0, proc.stderr

        env_text = open(os.path.join(tmp, ".env"), "r", encoding="utf-8").read()
        m = re.search(r"(?m)^JWT_SECRET_KEY=([0-9a-f]{64})$", env_text)
        assert m is not None, f"Expected 64-hex JWT_SECRET_KEY in .env, got:\n{env_text}"
        assert "change_this_to_a_random_32_character" not in env_text


def test_jwt_bootstrap_creates_env_when_missing():
    with tempfile.TemporaryDirectory() as tmp:
        shutil.copyfile(os.path.join(PROJECT_ROOT, ".env.example"), os.path.join(tmp, ".env.example"))

        proc = _run_auth_bootstrap_in_dir(tmp)
        assert proc.returncode == 0, proc.stderr

        env_file = os.path.join(tmp, ".env")
        assert os.path.exists(env_file)
        env_text = open(env_file, "r", encoding="utf-8").read()
        m = re.search(r"(?m)^JWT_SECRET_KEY=([0-9a-f]{64})$", env_text)
        assert m is not None


def test_jwt_bootstrap_preserves_custom_secret_and_replaces_legacy_placeholder():
    with tempfile.TemporaryDirectory() as tmp:
        env_file = os.path.join(tmp, ".env")

        # 1. Legacy placeholder must be replaced
        with open(env_file, "w", encoding="utf-8") as f:
            f.write("JWT_SECRET_KEY=CHANGE_ME_TO_A_SECURE_RANDOM_STRING_AT_LEAST_32_CHARS\nON_PREMISE_MODE=true\n")
        proc1 = _run_auth_bootstrap_in_dir(tmp)
        assert proc1.returncode == 0, proc1.stderr
        text1 = open(env_file, "r", encoding="utf-8").read()
        m1 = re.search(r"(?m)^JWT_SECRET_KEY=([0-9a-f]{64})$", text1)
        assert m1 is not None

        # 2. Existing strong secret must NEVER be overwritten on restart
        real_secret = m1.group(1)
        proc2 = _run_auth_bootstrap_in_dir(tmp)
        assert proc2.returncode == 0, proc2.stderr
        text2 = open(env_file, "r", encoding="utf-8").read()
        assert f"JWT_SECRET_KEY={real_secret}" in text2


def test_launchers_mac_and_windows_contracts():
    mac_path = os.path.join(PROJECT_ROOT, "run_mac.command")
    win_path = os.path.join(PROJECT_ROOT, "run_windows.bat")

    mac_bytes = open(mac_path, "rb").read()
    assert b"\r\n" not in mac_bytes
    assert bool(os.stat(mac_path).st_mode & stat.S_IXUSR)
    mac_text = mac_bytes.decode("utf-8")
    assert "sys.version_info >= (3, 11)" in mac_text
    assert "/opt/homebrew/bin/python3.12" in mac_text
    assert "FNBOPS_NO_BROWSER" in mac_text
    assert "uvicorn backend.main:app" in mac_text

    bash_chk = subprocess.run(["bash", "-n", mac_path], capture_output=True, text=True)
    assert bash_chk.returncode == 0, bash_chk.stderr

    win_text = open(win_path, "r", encoding="utf-8").read()
    assert "sys.version_info >= (3, 11)" in win_text
    assert "for %%V in (-3.13 -3.12 -3.11 -3)" in win_text
    assert "python_runtime\\python.exe" in win_text
    assert "python-3.12.10-embed-" in win_text
    assert "python312._pth" in win_text
    assert "FNBOPS_NO_BROWSER" in win_text
    assert "uvicorn backend.main:app" in win_text


def test_windows_tz_ucrt_guard():
    main_text = open(os.path.join(BACKEND_DIR, "main.py"), "r", encoding="utf-8").read()
    assert 'if os.name == "nt":' in main_text
    assert 'if "/" in str(os.environ.get("TZ", "")):' in main_text
    assert 'os.environ.pop("TZ", None)' in main_text

    win_text = open(os.path.join(PROJECT_ROOT, "run_windows.bat"), "r", encoding="utf-8").read()
    assert 'findstr "/" >nul && set "TZ="' in win_text

    env_example_text = open(os.path.join(PROJECT_ROOT, ".env.example"), "r", encoding="utf-8").read()
    assert re.search(r"(?m)^TZ=.*\/", env_example_text) is None
