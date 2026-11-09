import os


LINTER_CONFIGS = {
    ".eslintrc", ".eslintrc.js", ".eslintrc.json", ".eslintrc.yml", ".eslintrc.yaml",
    "eslint.config.js", "eslint.config.mjs", "eslint.config.cjs",
    ".pylintrc", ".flake8", ".ruff.toml", "ruff.toml",
    ".golangci.yml", ".golangci.yaml",
    ".rubocop.yml", ".stylelint.config.js", ".stylelintrc",
    "biome.json", "biome.jsonc",
}

FORMATTER_CONFIGS = {
    ".prettierrc", ".prettierrc.js", ".prettierrc.json", ".prettierrc.yml",
    ".prettierrc.yaml", "prettier.config.js", "prettier.config.mjs",
    ".clang-format", "rustfmt.toml", ".editorconfig",
}

TYPE_CHECK_CONFIGS = {
    "tsconfig.json", "mypy.ini", ".mypy.ini", "pyrightconfig.json",
    "jsconfig.json",
}

CODE_EXTENSIONS = {
    ".py", ".js", ".ts", ".tsx", ".jsx", ".go", ".rs", ".java",
    ".rb", ".php", ".cs", ".cpp", ".c", ".swift", ".kt", ".scala",
}


def check_linter(files: list[dict]) -> list[dict]:
    file_names = {os.path.basename(f["path"]) for f in files}
    has_linter = bool(LINTER_CONFIGS & file_names)

    # Also check pyproject.toml for ruff/flake8 config
    if not has_linter:
        for f in files:
            if os.path.basename(f["path"]) == "pyproject.toml" and f["content"]:
                if "[tool.ruff]" in f["content"] or "[tool.flake8]" in f["content"] or "[tool.pylint]" in f["content"]:
                    has_linter = True
                    break

    if not has_linter:
        return [{
            "type": "missing_config",
            "severity": "medium",
            "message": "No linter configuration found — linting helps catch bugs and enforce consistency",
            "suggestion": (
                "Add a linter for your project. Recommended options by language:\n"
                "• JavaScript/TypeScript: 'npm init @eslint/config' or use Biome\n"
                "• Python: add [tool.ruff] to pyproject.toml or 'pip install flake8'\n"
                "• Go: 'golangci-lint' (install from golangci-lint.run)\n"
                "Add a lint script to your package.json or Makefile and run it in CI."
            ),
        }]
    return []


def check_formatter(files: list[dict]) -> list[dict]:
    file_names = {os.path.basename(f["path"]) for f in files}
    has_formatter = bool(FORMATTER_CONFIGS & file_names)

    if not has_formatter:
        for f in files:
            if os.path.basename(f["path"]) == "pyproject.toml" and f["content"]:
                if "[tool.black]" in f["content"] or "[tool.ruff.format]" in f["content"]:
                    has_formatter = True
                    break

    if not has_formatter:
        return [{
            "type": "missing_config",
            "severity": "low",
            "message": "No formatter configuration found — auto-formatting reduces style debates",
            "suggestion": (
                "Add an auto-formatter:\n"
                "• JavaScript/TypeScript: 'npm install --save-dev prettier' and create .prettierrc\n"
                "• Python: add [tool.ruff.format] or [tool.black] to pyproject.toml\n"
                "• Go: gofmt is built-in — ensure your editor/CI runs it\n"
                "Add a format check to your CI pipeline to enforce it."
            ),
        }]
    return []


def check_type_checking(files: list[dict], languages: dict[str, int]) -> list[dict]:
    if not any(lang in languages for lang in ("JavaScript", "TypeScript", "Python")):
        return []

    file_names = {os.path.basename(f["path"]) for f in files}
    has_types = bool(TYPE_CHECK_CONFIGS & file_names)

    if not has_types:
        for f in files:
            if os.path.basename(f["path"]) == "pyproject.toml" and f["content"]:
                if "[tool.mypy]" in f["content"] or "[tool.pyright]" in f["content"]:
                    has_types = True
                    break

    if not has_types and ("TypeScript" in languages or "JavaScript" in languages):
        return [{
            "type": "missing_config",
            "severity": "low",
            "message": "No type checking configuration found — type checking catches bugs early",
            "suggestion": (
                "Add TypeScript or JSDoc type checking:\n"
                "• TypeScript: 'npx tsc --init' to generate tsconfig.json\n"
                "• JavaScript: create jsconfig.json with {\"compilerOptions\": {\"checkJs\": true}}\n"
                "Enable strict mode for maximum safety: \"strict\": true in compilerOptions."
            ),
        }]
    elif not has_types and "Python" in languages:
        return [{
            "type": "suggestion",
            "severity": "low",
            "message": "Consider adding mypy or pyright for Python type checking",
            "suggestion": (
                "Add type checking to catch bugs before runtime:\n"
                "• mypy: 'pip install mypy' and add [tool.mypy] to pyproject.toml with strict = true\n"
                "• pyright: 'pip install pyright' and create pyrightconfig.json\n"
                "Add type hints to your function signatures and run the checker in CI."
            ),
        }]
    return []


def check_file_sizes(files: list[dict]) -> list[dict]:
    """Flag files that are excessively large."""
    findings = []
    large_threshold = 500  # lines
    very_large_threshold = 1000

    for f in files:
        if f["content"] is None:
            continue
        ext = os.path.splitext(f["path"])[1].lower()
        if ext not in CODE_EXTENSIONS:
            continue

        lines = f["content"].count("\n") + 1
        if lines > very_large_threshold:
            findings.append({
                "type": "code_smell",
                "severity": "medium",
                "message": f"Very large file ({lines} lines) — consider breaking into smaller modules",
                "file": f["path"],
                "suggestion": (
                    f"Split {f['path']} into smaller, focused modules. Identify groups of related "
                    "functions or classes and extract them into separate files. Aim for files under "
                    "300-500 lines. Use a clear directory structure to organize the extracted modules."
                ),
            })
        elif lines > large_threshold:
            findings.append({
                "type": "code_smell",
                "severity": "low",
                "message": f"Large file ({lines} lines) — may benefit from splitting",
                "file": f["path"],
                "suggestion": (
                    f"Consider refactoring {f['path']} — look for logical groupings of functions or "
                    "classes that could be extracted into their own modules for better maintainability."
                ),
            })

    # Only report worst 5
    findings.sort(key=lambda x: 0 if x["severity"] == "medium" else 1)
    return findings[:5]


def run_code_quality_checks(files: list[dict], languages: dict[str, int]) -> dict:
    all_findings = []
    all_findings.extend(check_linter(files))
    all_findings.extend(check_formatter(files))
    all_findings.extend(check_type_checking(files, languages))
    all_findings.extend(check_file_sizes(files))

    score = 10.0
    for finding in all_findings:
        if finding["severity"] == "medium":
            score -= 1.5
        elif finding["severity"] == "low":
            score -= 0.75

    score = max(0.0, min(10.0, score))

    return {
        "category": "Code Quality",
        "score": round(score, 1),
        "findings": all_findings,
        "summary": f"{len(all_findings)} issue(s) found",
    }
