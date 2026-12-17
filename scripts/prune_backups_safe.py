#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (C) 2026 Nguyen Dai Hoanh (VNAIGC) <hoanh@vnaigc.com>
# Additional terms under AGPL-3.0 Section 7 apply; see NOTICE.
"""
Safe Backup Pruner for FnBOps.
Default mode is DRY-RUN (prints candidate deletions without touching disk).
Pass --apply explicitly to delete old archives outside retention window.
Protects all live SQLite & JSON production state files unconditionally.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import time
from typing import Any, Dict, List, Optional, Tuple

PROTECTED_BASENAMES = frozenset({
    "fnbop.db",
    "fnbop.db-wal",
    "fnbop.db-shm",
    "data.json",
    "staff_auth.json",
    "roster_schedule.json",
    "store_config.json",
    "attendance_logs.json",
    "eval_logs.json",
    "shift_approvals.json",
    "payroll_disbursements.json",
    ".env",
})

SKIP_DIRS = frozenset({".git", ".venv", "venv", "node_modules", "__pycache__"})


def _get_entry_size_bytes(path: str) -> int:
    if os.path.isfile(path) or os.path.islink(path):
        try:
            return os.path.getsize(path)
        except OSError:
            return 0
    total = 0
    for root, _, files in os.walk(path):
        for fn in files:
            fp = os.path.join(root, fn)
            try:
                total += os.path.getsize(fp)
            except OSError:
                pass
    return total


def _is_protected(path: str) -> bool:
    base = os.path.basename(path)
    return base in PROTECTED_BASENAMES


def plan_and_prune_backups(
    root_dir: str,
    keep_days: int = 14,
    keep_min: int = 5,
    apply: bool = False,
    now_ts: Optional[float] = None,
) -> Dict[str, Any]:
    """
    Scans `_backups`, `data/backups`, and stale `*.bak*` files under `root_dir`.
    Always retains the newest `keep_min` entries per backup directory AND anything
    newer than `keep_days` days. Requires `apply=True` to delete on disk.
    """
    abs_root = os.path.abspath(root_dir)
    current_ts = float(now_ts if now_ts is not None else time.time())
    cutoff_ts = current_ts - (max(1, int(keep_days)) * 86400.0)
    min_keep_count = max(0, int(keep_min))

    candidates_delete: List[Dict[str, Any]] = []
    candidates_keep: List[Dict[str, Any]] = []
    seen_paths = set()

    backup_dirs = [
        os.path.join(abs_root, "_backups"),
        os.path.join(abs_root, "data", "backups"),
    ]

    for bdir in backup_dirs:
        if not os.path.isdir(bdir):
            continue
        entries: List[Tuple[str, float]] = []
        for name in os.listdir(bdir):
            full_p = os.path.join(bdir, name)
            if _is_protected(full_p):
                continue
            try:
                mtime = os.path.getmtime(full_p)
            except OSError:
                mtime = current_ts
            entries.append((full_p, mtime))

        # Sort newest first
        entries.sort(key=lambda item: item[1], reverse=True)
        for idx, (full_p, mtime) in enumerate(entries):
            seen_paths.add(full_p)
            size_b = _get_entry_size_bytes(full_p)
            info = {
                "path": full_p,
                "category": "backup_archive",
                "age_days": round((current_ts - mtime) / 86400.0, 1),
                "size_bytes": size_b,
            }
            if idx < min_keep_count or mtime >= cutoff_ts:
                info["reason"] = "within_keep_min" if idx < min_keep_count else "within_keep_days"
                candidates_keep.append(info)
            else:
                info["reason"] = f"older_than_{keep_days}d_outside_top_{min_keep_count}"
                candidates_delete.append(info)

    # Scan *.bak* files in top-level, backend, frontend, data
    scan_roots = [abs_root] + [
        os.path.join(abs_root, sub)
        for sub in ("backend", "frontend", "data")
        if os.path.isdir(os.path.join(abs_root, sub))
    ]
    for sroot in scan_roots:
        for cur_root, dirnames, filenames in os.walk(sroot):
            dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
            for fn in filenames:
                if ".bak" not in fn:
                    continue
                full_p = os.path.join(cur_root, fn)
                if full_p in seen_paths or _is_protected(full_p):
                    continue
                seen_paths.add(full_p)
                try:
                    mtime = os.path.getmtime(full_p)
                except OSError:
                    mtime = current_ts
                size_b = _get_entry_size_bytes(full_p)
                info = {
                    "path": full_p,
                    "category": "bak_file",
                    "age_days": round((current_ts - mtime) / 86400.0, 1),
                    "size_bytes": size_b,
                }
                if mtime >= cutoff_ts:
                    info["reason"] = "within_keep_days"
                    candidates_keep.append(info)
                else:
                    info["reason"] = f"stale_bak_older_than_{keep_days}d"
                    candidates_delete.append(info)

    deleted_paths: List[str] = []
    errors: List[str] = []
    reclaimed_bytes = 0

    for item in candidates_delete:
        p = item["path"]
        if apply:
            try:
                if os.path.isdir(p) and not os.path.islink(p):
                    shutil.rmtree(p)
                elif os.path.exists(p) or os.path.islink(p):
                    os.remove(p)
                deleted_paths.append(p)
                reclaimed_bytes += item["size_bytes"]
            except Exception as exc:
                errors.append(f"{p}: {exc}")
        else:
            reclaimed_bytes += item["size_bytes"]

    return {
        "mode": "APPLY" if apply else "DRY_RUN",
        "root": abs_root,
        "keep_days": keep_days,
        "keep_min": min_keep_count,
        "kept_count": len(candidates_keep),
        "delete_candidate_count": len(candidates_delete),
        "deleted_count": len(deleted_paths),
        "reclaimable_bytes": reclaimed_bytes,
        "reclaimable_mb": round(reclaimed_bytes / (1024 * 1024), 2),
        "candidates_delete": candidates_delete,
        "kept": candidates_keep,
        "deleted_paths": deleted_paths,
        "errors": errors,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Safe FnBOps Backup Pruner (Dry-Run by default)")
    parser.add_argument("--root", required=True, help="Target project root directory")
    parser.add_argument("--keep-days", type=int, default=14, help="Retain backups newer than N days (default: 14)")
    parser.add_argument("--keep-min", type=int, default=5, help="Always keep at least N newest entries per backup dir (default: 5)")
    parser.add_argument("--apply", action="store_true", help="Actually delete eligible old archives (omit for dry-run)")
    args = parser.parse_args()

    res = plan_and_prune_backups(
        root_dir=args.root,
        keep_days=args.keep_days,
        keep_min=args.keep_min,
        apply=args.apply,
    )
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 1 if res["errors"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
