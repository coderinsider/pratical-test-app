import os


def check_readme(files: list[dict]) -> list[dict]:
    """Check README quality."""
    findings = []
    readme = None
    for f in files:
        if f["path"].upper().startswith("README"):
            readme = f
            break

    if readme is None:
        findings.append({
            "type": "missing_file",
            "severity": "high",
            "message": "No README file found",
            "suggestion": (
                "Create a README.md with at least: project name and description, installation instructions, "
                "usage examples, and contributing guidelines. A good README is the front door of your project."
            ),
        })
        return findings

    if readme["content"] is None:
        return findings

    content = readme["content"]
    if len(content) < 100:
        findings.append({
            "type": "quality",
            "severity": "medium",
            "message": "README is very short (< 100 chars) — add project description, setup instructions, usage examples",
            "suggestion": (
                "Expand your README with these sections: ## Description, ## Installation, ## Usage, "
                "## Configuration, ## Contributing, ## License. Include code examples and screenshots if applicable."
            ),
        })

    headers = [line for line in content.splitlines() if line.startswith("#")]
    if len(headers) < 2:
        findings.append({
            "type": "quality",
            "severity": "low",
            "message": "README lacks structure — consider adding sections (Installation, Usage, Contributing, etc.)",
            "suggestion": (
                "Break your README into clear sections using markdown headers (##). "
                "Common sections: Getting Started, Prerequisites, Installation, Usage, API Reference, "
                "Contributing, License."
            ),
        })

    return findings


def check_gitignore(files: list[dict]) -> list[dict]:
    has_gitignore = any(f["path"] == ".gitignore" for f in files)
    if not has_gitignore:
        return [{
            "type": "missing_file",
            "severity": "medium",
            "message": "No .gitignore file — risk of committing build artifacts, secrets, or IDE files",
            "suggestion": (
                "Create a .gitignore file. Use gitignore.io (https://www.toptal.com/developers/gitignore) "
                "to generate one for your tech stack, or start with GitHub's templates at "
                "github.com/github/gitignore."
            ),
        }]
    return []


def check_license(files: list[dict]) -> list[dict]:
    has_license = any(
        os.path.basename(f["path"]).upper().startswith("LICENSE")
        for f in files
    )
    if not has_license:
        return [{
            "type": "missing_file",
            "severity": "low",
            "message": "No LICENSE file — others cannot legally use or contribute to this project",
            "suggestion": (
                "Add a LICENSE file. For open source, popular choices are MIT (permissive), "
                "Apache 2.0 (permissive with patent protection), or GPL-3.0 (copyleft). "
                "Use https://choosealicense.com to pick the right one. On GitHub, click "
                "Add file → Create new file → type 'LICENSE' and GitHub will offer templates."
            ),
        }]
    return []


def check_package_manager(files: list[dict]) -> list[dict]:
    """Check for package manager configuration."""
    package_files = {
        "package.json", "requirements.txt", "pyproject.toml", "setup.py",
        "Pipfile", "go.mod", "Cargo.toml", "Gemfile", "composer.json",
        "pom.xml", "build.gradle", "build.gradle.kts", "mix.exs",
    }
    file_names = {os.path.basename(f["path"]) for f in files}

    if not package_files & file_names:
        return [{
            "type": "missing_config",
            "severity": "low",
            "message": "No package manager configuration found",
            "suggestion": (
                "Initialize a package manager for your project. For example: "
                "'npm init' (Node.js), 'pip freeze > requirements.txt' or 'poetry init' (Python), "
                "'go mod init' (Go), or 'cargo init' (Rust). This tracks dependencies and enables reproducible builds."
            ),
        }]
    return []


def check_editorconfig(files: list[dict]) -> list[dict]:
    has_editorconfig = any(f["path"] == ".editorconfig" for f in files)
    if not has_editorconfig:
        return [{
            "type": "missing_config",
            "severity": "low",
            "message": "No .editorconfig — may lead to inconsistent formatting across contributors",
            "suggestion": (
                "Create an .editorconfig file to enforce consistent indentation, line endings, and charset "
                "across editors. Example:\n"
                "root = true\n[*]\nindent_style = space\nindent_size = 2\nend_of_line = lf\ncharset = utf-8\n"
                "trim_trailing_whitespace = true\ninsert_final_newline = true"
            ),
        }]
    return []


def check_dependency_updates(files: list[dict]) -> list[dict]:
    """Check for Dependabot or Renovate configuration."""
    has_dependabot = any(
        f["path"] in (".github/dependabot.yml", ".github/dependabot.yaml")
        for f in files
    )
    has_renovate = any(
        os.path.basename(f["path"]) in ("renovate.json", "renovate.json5", ".renovaterc", ".renovaterc.json")
        for f in files
    )
    if not has_dependabot and not has_renovate:
        return [{
            "type": "missing_config",
            "severity": "low",
            "message": "No Dependabot or Renovate config — consider automated dependency updates",
            "suggestion": (
                "Enable Dependabot by creating .github/dependabot.yml:\n"
                "version: 2\nupdates:\n  - package-ecosystem: 'npm' # or pip, gomod, etc.\n"
                "    directory: '/'\n    schedule:\n      interval: 'weekly'\n\n"
                "Alternatively, install Renovate from the GitHub Marketplace for more advanced dependency management."
            ),
        }]
    return []


def run_best_practices_checks(files: list[dict]) -> dict:
    """Run all best practices checks."""
    all_findings = []
    all_findings.extend(check_readme(files))
    all_findings.extend(check_gitignore(files))
    all_findings.extend(check_license(files))
    all_findings.extend(check_package_manager(files))
    all_findings.extend(check_editorconfig(files))
    all_findings.extend(check_dependency_updates(files))

    score = 10.0
    for finding in all_findings:
        if finding["severity"] == "high":
            score -= 2.5
        elif finding["severity"] == "medium":
            score -= 1.5
        elif finding["severity"] == "low":
            score -= 0.75

    score = max(0.0, min(10.0, score))

    return {
        "category": "Best Practices",
        "score": round(score, 1),
        "findings": all_findings,
        "summary": f"{len(all_findings)} issue(s) found",
    }
