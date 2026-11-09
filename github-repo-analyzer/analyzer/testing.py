import os
import re

TEST_PATTERNS = [
    r"test[_/]", r"tests[_/]", r"__tests__", r"spec[_/]", r"specs[_/]",
    r"\.test\.", r"\.spec\.", r"_test\.", r"_spec\.",
]

CI_CONFIGS = [
    ".github/workflows",
    ".gitlab-ci.yml",
    ".travis.yml",
    "Jenkinsfile",
    ".circleci/config.yml",
    "azure-pipelines.yml",
    ".buildkite",
    "appveyor.yml",
]

COVERAGE_CONFIGS = {
    ".coveragerc", "coverage.config", ".nycrc", ".nycrc.json",
    "jest.config.js", "jest.config.ts", "jest.config.mjs",
    "vitest.config.ts", "vitest.config.js",
    "pytest.ini", "setup.cfg", "tox.ini",
}


def check_tests_exist(files: list[dict]) -> list[dict]:
    """Check if test files exist and have content."""
    test_files = []
    for f in files:
        path_lower = f["path"].lower()
        if any(re.search(p, path_lower) for p in TEST_PATTERNS):
            test_files.append(f)

    if not test_files:
        return [{
            "type": "missing_tests",
            "severity": "high",
            "message": "No test files found — automated tests are critical for code reliability",
            "suggestion": (
                "Add automated tests to your project:\n"
                "• JavaScript/TypeScript: 'npm install --save-dev vitest' or Jest, create __tests__/ or *.test.ts files\n"
                "• Python: 'pip install pytest', create tests/ directory with test_*.py files\n"
                "• Go: create *_test.go files alongside your source code\n"
                "Start with unit tests for core logic, then add integration tests for API/DB interactions."
            ),
        }]

    # Check that test files have real content
    empty_tests = [f for f in test_files if f["content"] is not None and len(f["content"].strip()) < 50]
    findings = []
    if empty_tests and len(empty_tests) == len(test_files):
        findings.append({
            "type": "quality",
            "severity": "medium",
            "message": "Test files exist but appear to be empty or trivial",
            "suggestion": (
                "Your test files need actual test cases. Write tests that cover: "
                "happy path scenarios, edge cases, error handling, and boundary conditions. "
                "Aim for at least 70-80% code coverage of critical business logic."
            ),
        })

    return findings


def check_ci_cd(files: list[dict]) -> list[dict]:
    """Check for CI/CD configuration."""
    file_paths = {f["path"] for f in files}
    dir_paths = {os.path.dirname(f["path"]) for f in files}

    has_ci = False
    for ci_config in CI_CONFIGS:
        if ci_config in file_paths or ci_config in dir_paths:
            has_ci = True
            break
        if any(fp.startswith(ci_config) for fp in file_paths):
            has_ci = True
            break

    if not has_ci:
        return [{
            "type": "missing_config",
            "severity": "medium",
            "message": "No CI/CD configuration found — automated builds and tests improve reliability",
            "suggestion": (
                "Set up CI/CD with GitHub Actions. Create .github/workflows/ci.yml:\n"
                "name: CI\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n"
                "    steps:\n      - uses: actions/checkout@v4\n      - run: npm install && npm test\n\n"
                "Adjust the 'run' command for your stack (e.g., 'pytest' for Python, 'go test ./...' for Go)."
            ),
        }]

    # Check if CI actually runs tests
    findings = []
    for f in files:
        if not f["path"].startswith(".github/workflows/") or f["content"] is None:
            continue
        content_lower = f["content"].lower()
        has_test_step = any(kw in content_lower for kw in ["test", "pytest", "jest", "mocha", "vitest", "go test", "cargo test"])
        if not has_test_step:
            findings.append({
                "type": "suggestion",
                "severity": "low",
                "message": f"Workflow {f['path']} may not run tests",
                "suggestion": (
                    f"Add a test step to your CI workflow {f['path']}. For example, add a step: "
                    "'- run: npm test' or '- run: pytest' to ensure tests run on every push and PR."
                ),
            })

    return findings


def check_coverage_config(files: list[dict]) -> list[dict]:
    file_names = {os.path.basename(f["path"]) for f in files}
    has_coverage = bool(COVERAGE_CONFIGS & file_names)

    if not has_coverage:
        # Check pyproject.toml for coverage/pytest config
        for f in files:
            if os.path.basename(f["path"]) == "pyproject.toml" and f["content"]:
                if "[tool.pytest" in f["content"] or "[tool.coverage" in f["content"]:
                    has_coverage = True
                    break

    if not has_coverage:
        return [{
            "type": "missing_config",
            "severity": "low",
            "message": "No test coverage configuration found",
            "suggestion": (
                "Add code coverage tracking:\n"
                "• JavaScript: add --coverage flag to your test command, or configure in jest.config.js/vitest.config.ts\n"
                "• Python: 'pip install pytest-cov' and run 'pytest --cov=src'\n"
                "• Go: 'go test -cover ./...'\n"
                "Integrate with Codecov or Coveralls for PR-level coverage reporting."
            ),
        }]
    return []


def run_testing_checks(files: list[dict]) -> dict:
    all_findings = []
    all_findings.extend(check_tests_exist(files))
    all_findings.extend(check_ci_cd(files))
    all_findings.extend(check_coverage_config(files))

    score = 10.0
    for finding in all_findings:
        if finding["severity"] == "high":
            score -= 3.0
        elif finding["severity"] == "medium":
            score -= 1.5
        elif finding["severity"] == "low":
            score -= 0.75

    score = max(0.0, min(10.0, score))

    return {
        "category": "Testing & CI/CD",
        "score": round(score, 1),
        "findings": all_findings,
        "summary": f"{len(all_findings)} issue(s) found",
    }
