import os


def check_readme_quality(files: list[dict]) -> list[dict]:
    """Deep check on README content quality."""
    readme = None
    for f in files:
        if f["path"].upper().startswith("README"):
            readme = f
            break

    if readme is None or readme["content"] is None:
        return []  # Already flagged by best_practices

    content = readme["content"]
    findings = []

    desired_sections = ["install", "usage", "getting started", "setup", "configuration"]
    content_lower = content.lower()
    has_any = any(section in content_lower for section in desired_sections)
    if not has_any and len(content) > 200:
        findings.append({
            "type": "documentation",
            "severity": "low",
            "message": "README lacks setup/usage/installation sections",
            "suggestion": (
                "Add practical sections to your README:\n"
                "• ## Getting Started — prerequisites and initial setup\n"
                "• ## Installation — step-by-step install commands\n"
                "• ## Usage — code examples showing how to use the project\n"
                "• ## Configuration — environment variables and config options"
            ),
        })

    return findings


def check_contributing(files: list[dict]) -> list[dict]:
    has_contributing = any(
        os.path.basename(f["path"]).upper().startswith("CONTRIBUTING")
        for f in files
    )
    if not has_contributing:
        return [{
            "type": "missing_file",
            "severity": "low",
            "message": "No CONTRIBUTING.md — helps onboard new contributors",
            "suggestion": (
                "Create a CONTRIBUTING.md covering: how to set up the dev environment, "
                "coding standards, how to submit PRs, issue labeling conventions, and "
                "how to run tests locally. GitHub provides a template when you create this file."
            ),
        }]
    return []


def check_changelog(files: list[dict]) -> list[dict]:
    has_changelog = any(
        os.path.basename(f["path"]).upper().startswith("CHANGELOG")
        for f in files
    )
    if not has_changelog:
        return [{
            "type": "missing_file",
            "severity": "low",
            "message": "No CHANGELOG.md — helps users track changes between versions",
            "suggestion": (
                "Create a CHANGELOG.md following the Keep a Changelog format (keepachangelog.com). "
                "Organize entries under: Added, Changed, Deprecated, Removed, Fixed, Security. "
                "Consider automating with tools like 'conventional-changelog' or 'git-cliff'."
            ),
        }]
    return []


def check_code_of_conduct(files: list[dict]) -> list[dict]:
    has_coc = any(
        "CODE_OF_CONDUCT" in f["path"].upper()
        for f in files
    )
    if not has_coc:
        return [{
            "type": "missing_file",
            "severity": "low",
            "message": "No CODE_OF_CONDUCT.md — recommended for open source projects",
            "suggestion": (
                "Add a CODE_OF_CONDUCT.md to set community expectations. The Contributor Covenant "
                "(contributor-covenant.org) is widely adopted. On GitHub, go to Insights → Community → "
                "Code of conduct to add one with a template."
            ),
        }]
    return []


def check_docs_directory(files: list[dict]) -> list[dict]:
    has_docs = any(
        f["path"].startswith("docs/") or f["path"].startswith("doc/")
        for f in files
    )
    if not has_docs:
        return [{
            "type": "suggestion",
            "severity": "low",
            "message": "No docs/ directory — consider adding documentation for complex projects",
            "suggestion": (
                "Create a docs/ directory for detailed documentation: architecture overviews, "
                "API references, deployment guides, and tutorials. Consider using a static site "
                "generator like MkDocs, Docusaurus, or VitePress to publish them."
            ),
        }]
    return []


def run_documentation_checks(files: list[dict]) -> dict:
    all_findings = []
    all_findings.extend(check_readme_quality(files))
    all_findings.extend(check_contributing(files))
    all_findings.extend(check_changelog(files))
    all_findings.extend(check_code_of_conduct(files))
    all_findings.extend(check_docs_directory(files))

    score = 10.0
    for finding in all_findings:
        if finding["severity"] == "low":
            score -= 1.0

    score = max(0.0, min(10.0, score))

    return {
        "category": "Documentation",
        "score": round(score, 1),
        "findings": all_findings,
        "summary": f"{len(all_findings)} issue(s) found",
    }
