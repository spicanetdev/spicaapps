"""Check that every package in packages/ follows the toolkit rules. Standard library only."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def check_package(path: Path) -> list[str]:
    problems: list[str] = []
    name = path.name
    if not (path / "README.md").is_file():
        problems.append(f"{name}: missing README.md")
    if not any((path / folder).is_dir() for folder in ("test", "tests")):
        problems.append(f"{name}: missing test/ or tests/")
    package_json = path / "package.json"
    pyproject = path / "pyproject.toml"
    pubspec = path / "pubspec.yaml"
    if package_json.is_file():
        data = json.loads(package_json.read_text(encoding="utf-8"))
        if data.get("private") is not True:
            problems.append(f"{name}: package.json must set private: true")
        if not data.get("version"):
            problems.append(f"{name}: package.json has no version")
    elif pyproject.is_file():
        text = pyproject.read_text(encoding="utf-8")
        if "Private :: Do Not Upload" not in text:
            problems.append(f"{name}: pyproject.toml needs the Private :: Do Not Upload classifier")
        if not re.search(r"^version\s*=", text, re.MULTILINE):
            problems.append(f"{name}: pyproject.toml has no version")
    elif pubspec.is_file():
        text = pubspec.read_text(encoding="utf-8")
        if not re.search(r"^publish_to:\s*[\"']?none", text, re.MULTILINE):
            problems.append(f"{name}: pubspec.yaml needs publish_to: none")
        if not re.search(r"^version:\s*\S", text, re.MULTILINE):
            problems.append(f"{name}: pubspec.yaml has no version")
    else:
        problems.append(f"{name}: no package.json, pyproject.toml or pubspec.yaml")
    return problems


def main() -> int:
    packages = sorted(
        path for path in (ROOT / "packages").iterdir()
        if path.is_dir() and not path.name.startswith(".")
    )
    problems = [problem for path in packages for problem in check_package(path)]
    for problem in problems:
        print(problem, file=sys.stderr)
    print(f"packages checked: {len(packages)}; {'FAIL' if problems else 'PASS'}")
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())
