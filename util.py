"""Utilities for Vercel Sandbox."""
from pathlib import Path

from vercel.sandbox.models import WriteFile


def collect_files(dir_path: Path, prefix: str = "") -> list[WriteFile]:
    """Collect files from directory as WriteFile list for sandbox.write_files()."""
    if not dir_path.is_dir():
        raise SystemExit(f"Directory not found: {dir_path}")
    files: list[WriteFile] = []
    for p in dir_path.iterdir():
        rel = f"{prefix}{p.name}" if prefix else p.name
        if p.is_file():
            files.append({"path": rel, "content": p.read_bytes()})
        elif p.is_dir():
            files.extend(collect_files(p, f"{rel}/"))
    if not files:
        raise SystemExit(f"Directory is empty: {dir_path}")
    return files
