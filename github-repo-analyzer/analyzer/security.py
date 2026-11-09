import re
import os
from .utils import redact_secret


SECRET_PATTERNS = [
    (r"(?:AKIA|ASIA)[0-9A-Z]{16}", "AWS Access Key"),
    (r"(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{36,}", "GitHub Token"),
    (r"sk-[A-Za-z0-9]{20,}", "OpenAI / Stripe Secret Key"),
    (r"xox[bpsa]-[0-9a-zA-Z\-]{10,}", "Slack Token"),
    (r"-----BEGIN (?:RSA |EC |DSA )?PRIVATE KEY-----", "Private Key"),
    (r"(?i)(?:api[_-]?key|apikey|secret[_-]?key|access[_-]?token|auth[_-]?token|credentials|password)\s*[:=]\s*['\"][A-Za-z0-9+/=_\-]{8,}['\"]", "Hardcoded Secret/API Key"),
    (r"(?i)mongodb(?:\+srv)?://[^\s'\"]+:[^\s'\"]+@", "MongoDB Connection String"),
    (r"(?i)postgres(?:ql)?://[^\s'\"]+:[^\s'\"]+@", "PostgreSQL Connection String"),
    (r"(?i)mysql://[^\s'\"]+:[^\s'\"]+@", "MySQL Connection String"),
]

UNSAFE_CODE_PATTERNS = {
    "Python": [
        (r"\beval\s*\(", "Use of eval() — potential code injection"),
        (r"\bexec\s*\(", "Use of exec() — potential code injection"),
        (r"subprocess\..*shell\s*=\s*True", "Shell=True in subprocess — command injection risk"),
        (r"os\.system\s*\(", "os.system() — prefer subprocess with shell=False"),
        (r"pickle\.loads?\s*\(", "Pickle deserialization — potential arbitrary code execution"),
        (r"yaml\.load\s*\([^)]*\)(?!.*Loader)", "yaml.load without SafeLoader — code execution risk"),
        (r"__import__\s*\(", "Dynamic import — potential code injection"),
    ],
    "JavaScript": [
        (r"\beval\s*\(", "Use of eval() — potential code injection"),
        (r"innerHTML\s*=", "innerHTML assignment — potential XSS"),
        (r"document\.write\s*\(", "document.write() — potential XSS"),
        (r"dangerouslySetInnerHTML", "dangerouslySetInnerHTML — potential XSS"),
        (r"new\s+Function\s*\(", "new Function() — potential code injection"),
    ],
    "TypeScript": [
        (r"\beval\s*\(", "Use of eval() — potential code injection"),
        (r"innerHTML\s*=", "innerHTML assignment — potential XSS"),
        (r"dangerouslySetInnerHTML", "dangerouslySetInnerHTML — potential XSS"),
    ],
    "Go": [
        (r"fmt\.Sprintf\s*\(.*%s.*\)\s*.*(?:Query|Exec)", "Potential SQL injection via string formatting"),
    ],
}

UNSAFE_PATTERN_SUGGESTIONS = {
    r"\beval\s*\(": "Replace eval() with a safer alternative like JSON.parse() for data, or ast.literal_eval() in Python. If dynamic execution is truly needed, use a sandboxed environment.",
    r"\bexec\s*\(": "Avoid exec() entirely. Refactor to use explicit function calls, importlib, or a plugin architecture instead of executing dynamic code strings.",
    r"subprocess\..*shell\s*=\s*True": "Use shell=False (the default) and pass arguments as a list: subprocess.run(['cmd', 'arg1', 'arg2']). This prevents shell injection attacks.",
    r"os\.system\s*\(": "Replace os.system() with subprocess.run() using a list of arguments (not a shell string). This avoids shell injection and gives better error handling.",
    r"pickle\.loads?\s*\(": "Avoid pickle for untrusted data. Use JSON, MessagePack, or Protocol Buffers instead. If pickle is required, only deserialize data from trusted sources.",
    r"yaml\.load\s*\([^)]*\)(?!.*Loader)": "Use yaml.safe_load() instead of yaml.load(). If you need yaml.load(), always specify Loader=yaml.SafeLoader explicitly.",
    r"__import__\s*\(": "Replace __import__() with explicit imports or importlib.import_module(). Validate module names against an allowlist if dynamic imports are needed.",
    r"innerHTML\s*=": "Use textContent for plain text, or use a sanitization library like DOMPurify before setting innerHTML: element.innerHTML = DOMPurify.sanitize(userInput).",
    r"document\.write\s*\(": "Replace document.write() with DOM manipulation methods like createElement(), appendChild(), or use a templating framework that auto-escapes output.",
    r"dangerouslySetInnerHTML": "Sanitize the HTML string with DOMPurify before passing it to dangerouslySetInnerHTML. Better yet, use a Markdown renderer or structured content instead of raw HTML.",
    r"new\s+Function\s*\(": "Avoid new Function() as it is equivalent to eval(). Use direct function definitions or a mapping of allowed operations instead.",
    r"fmt\.Sprintf\s*\(.*%s.*\)\s*.*(?:Query|Exec)": "Use parameterized queries instead of string formatting: db.Query('SELECT * FROM users WHERE id = $1', id). This prevents SQL injection.",
}

LANG_EXT_MAP = {
    ".py": "Python", ".js": "JavaScript", ".ts": "TypeScript",
    ".tsx": "TypeScript", ".jsx": "JavaScript", ".go": "Go",
}


def check_secrets(files: list[dict]) -> list[dict]:
    """Scan files for hardcoded secrets."""
    findings = []
    for f in files:
        if f["content"] is None:
            continue
        for line_num, line in enumerate(f["content"].splitlines(), 1):
            for pattern, secret_type in SECRET_PATTERNS:
                match = re.search(pattern, line)
                if match:
                    findings.append({
                        "type": "secret",
                        "severity": "critical",
                        "message": f"{secret_type} detected",
                        "file": f["path"],
                        "line": line_num,
                        "match": redact_secret(match.group(0)),
                        "suggestion": (
                            f"Remove the hardcoded {secret_type.lower()} from source code. "
                            "Use environment variables or a secrets manager (e.g., AWS Secrets Manager, "
                            "HashiCorp Vault, or GitHub Actions secrets). Add the file to .gitignore if needed, "
                            "and rotate the exposed credential immediately."
                        ),
                    })
    return findings


def check_env_files(files: list[dict]) -> list[dict]:
    """Check for committed .env files."""
    findings = []
    for f in files:
        basename = os.path.basename(f["path"])
        if basename == ".env" or basename.startswith(".env.") and "example" not in basename.lower():
            findings.append({
                "type": "env_file",
                "severity": "high",
                "message": f"Environment file committed: {f['path']}",
                "file": f["path"],
                "suggestion": (
                    "Add .env to your .gitignore file and remove it from version control with "
                    "'git rm --cached .env'. Provide a .env.example file with placeholder values "
                    "so contributors know which variables are needed."
                ),
            })
    return findings


def check_unsafe_patterns(files: list[dict]) -> list[dict]:
    """Check for unsafe code patterns based on language."""
    findings = []
    for f in files:
        if f["content"] is None:
            continue
        ext = os.path.splitext(f["path"])[1].lower()
        lang = LANG_EXT_MAP.get(ext)
        if not lang or lang not in UNSAFE_CODE_PATTERNS:
            continue

        for line_num, line in enumerate(f["content"].splitlines(), 1):
            for pattern, message in UNSAFE_CODE_PATTERNS[lang]:
                if re.search(pattern, line):
                    findings.append({
                        "type": "unsafe_pattern",
                        "severity": "medium",
                        "message": message,
                        "file": f["path"],
                        "line": line_num,
                        "suggestion": UNSAFE_PATTERN_SUGGESTIONS.get(pattern, "Review this code for potential security vulnerabilities and refactor to use safer alternatives."),
                    })
    return findings


def check_security_policy(files: list[dict]) -> list[dict]:
    """Check if a security policy exists."""
    has_policy = any(
        f["path"].upper() in ("SECURITY.MD", ".GITHUB/SECURITY.MD")
        for f in files
    )
    if not has_policy:
        return [{
            "type": "missing_file",
            "severity": "low",
            "message": "No SECURITY.md found — consider adding a security policy",
            "suggestion": (
                "Create a SECURITY.md file in your repo root describing how to report vulnerabilities. "
                "You can use GitHub's built-in template: go to Settings → Code security and analysis → "
                "Security policy → Set up a security policy."
            ),
        }]
    return []


def check_dependency_lockfiles(files: list[dict]) -> list[dict]:
    """Check if dependency lock files exist alongside manifests."""
    findings = []
    file_names = {os.path.basename(f["path"]) for f in files}

    manifest_lock_pairs = [
        ("package.json", ["package-lock.json", "yarn.lock", "pnpm-lock.yaml", "bun.lockb"]),
        ("Gemfile", ["Gemfile.lock"]),
        ("Pipfile", ["Pipfile.lock"]),
        ("Cargo.toml", ["Cargo.lock"]),
        ("composer.json", ["composer.lock"]),
    ]

    for manifest, lockfiles in manifest_lock_pairs:
        if manifest in file_names and not any(lf in file_names for lf in lockfiles):
            lock_example = lockfiles[0]
            findings.append({
                "type": "missing_lockfile",
                "severity": "medium",
                "message": f"{manifest} found but no lock file — dependency versions not pinned",
                "suggestion": (
                    f"Run your package manager's install command to generate a lock file "
                    f"(e.g., {lock_example}) and commit it to version control. Lock files ensure "
                    "reproducible builds and protect against supply-chain attacks from unexpected version changes."
                ),
            })
    return findings


def check_github_actions_security(files: list[dict]) -> list[dict]:
    """Check GitHub Actions workflows for security issues."""
    findings = []
    for f in files:
        if f["content"] is None:
            continue
        if not f["path"].startswith(".github/workflows/"):
            continue

        content = f["content"]
        if "pull_request_target" in content and "actions/checkout" in content:
            findings.append({
                "type": "actions_security",
                "severity": "high",
                "message": "pull_request_target with checkout — potential code execution from untrusted PRs",
                "file": f["path"],
                "suggestion": (
                    "Avoid using 'actions/checkout' with pull_request_target, as it can run untrusted PR code "
                    "with write permissions. Instead, use the 'pull_request' event, or split into two workflows: "
                    "one to build in a safe context and another to apply results."
                ),
            })

        for line_num, line in enumerate(content.splitlines(), 1):
            if re.search(r"permissions:\s*write-all", line):
                findings.append({
                    "type": "actions_security",
                    "severity": "medium",
                    "message": "Overly permissive workflow permissions (write-all)",
                    "file": f["path"],
                    "line": line_num,
                    "suggestion": (
                        "Apply the principle of least privilege. Replace 'permissions: write-all' with "
                        "only the specific permissions your workflow needs, e.g.:\n"
                        "permissions:\n  contents: read\n  pull-requests: write"
                    ),
                })

    return findings


def run_security_checks(files: list[dict]) -> dict:
    """Run all security checks and return score + findings."""
    all_findings = []
    all_findings.extend(check_secrets(files))
    all_findings.extend(check_env_files(files))
    all_findings.extend(check_unsafe_patterns(files))
    all_findings.extend(check_security_policy(files))
    all_findings.extend(check_dependency_lockfiles(files))
    all_findings.extend(check_github_actions_security(files))

    # Score calculation
    score = 10.0
    for finding in all_findings:
        if finding["severity"] == "critical":
            score -= 3.0
        elif finding["severity"] == "high":
            score -= 2.0
        elif finding["severity"] == "medium":
            score -= 1.0
        elif finding["severity"] == "low":
            score -= 0.5

    # Cap: any critical finding caps score at 4
    if any(f["severity"] == "critical" for f in all_findings):
        score = min(score, 4.0)

    score = max(0.0, min(10.0, score))

    return {
        "category": "Security",
        "score": round(score, 1),
        "findings": all_findings,
        "summary": f"{len(all_findings)} issue(s) found",
    }
