# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (C) 2026 Nguyen Dai Hoanh (VNAIGC) <hoanh@vnaigc.com>
# Additional terms under AGPL-3.0 Section 7 apply; see NOTICE.
"""Reset ephemeral public OSS demo sandbox state cleanly with synthetic seed data."""

import argparse
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)
BACKEND_DIR = os.path.join(PROJECT_ROOT, "backend")

for p in (BACKEND_DIR, PROJECT_ROOT):
    if p not in sys.path:
        sys.path.insert(0, p)

os.environ.setdefault("TZ", "Asia/Ho_Chi_Minh")

EPHEMERAL_FILES = (
    "fnbop.db",
    "fnbop.db-wal",
    "fnbop.db-shm",
    "staff_auth.json",
    "data.json",
    "store_config.json",
    "shift_approvals.json",
    "pos_heartbeat.json",
    "attendance_logs.json",
    "eval_logs.json",
    "roster_schedule.json",
)


def reset_demo_sandbox(data_dir: str) -> None:
    """Wipe ephemeral sandbox files and re-seed fresh synthetic starter data."""
    os.environ["DATA_DIR"] = data_dir
    os.environ["DATABASE_PATH"] = os.path.join(data_dir, "fnbop.db")
    os.makedirs(data_dir, exist_ok=True)

    for fname in EPHEMERAL_FILES:
        fpath = os.path.join(data_dir, fname)
        if os.path.exists(fpath):
            os.remove(fpath)

    from services.db import init_db
    from services.demo_seed import seed_if_empty

    init_db(os.path.join(data_dir, "fnbop.db"))
    seed_if_empty(
        db_path=os.path.join(data_dir, "fnbop.db"),
        auth_path=os.path.join(data_dir, "staff_auth.json"),
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Reset FnBOps public demo sandbox data.")
    parser.add_argument(
        "--confirm-reset",
        action="store_true",
        help="Required explicit confirmation flag to wipe synthetic demo data.",
    )
    parser.add_argument(
        "--data-dir",
        default=os.getenv("DATA_DIR") or os.path.join(PROJECT_ROOT, "data"),
        help="Target DATA_DIR to reset (defaults to DATA_DIR env or ./data).",
    )
    args = parser.parse_args()

    is_demo = os.getenv("DEMO_SANDBOX_MODE", "false").strip().lower() in ("true", "1")
    if not is_demo or not args.confirm_reset:
        print(
            "REFUSED: reset_demo_sandbox.py requires BOTH DEMO_SANDBOX_MODE=true "
            "AND --confirm-reset to protect self-hosted store databases.",
            file=sys.stderr,
        )
        return 2

    reset_demo_sandbox(os.path.abspath(args.data_dir))
    print(f"Demo sandbox reset OK ({os.path.abspath(args.data_dir)})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
