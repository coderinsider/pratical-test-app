import os
import re
import tempfile
import shutil
import subprocess


MAX_REPO_SIZE_MB = 500
CLONE_TIMEOUT_SECONDS = 60


def parse_github_url(url: str) -> tuple[str, str]:
    """Extract owner and repo name from a GitHub URL."""
    url = url.strip().rstrip("/")
    if url.endswith(".git"):
        url = url[:-4]

    patterns = [
        r"github\.com/([^/]+)/([^/]+)",
        r"^([^/]+)/([^/]+)$",
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1), match.group(2)

    raise ValueError(f"Could not parse GitHub URL: {url}")


def clone_repo(owner: str, repo: str) -> str:
    """Shallow clone a repo to a temp directory. Returns the path."""
    temp_dir = tempfile.mkdtemp(prefix="repo-analyzer-")
    clone_url = f"https://github.com/{owner}/{repo}.git"

    try:
        subprocess.run(
            [
                "git", "clone",
                "--depth=1",
                "--no-tags",
                "--single-branch",
                "--no-recurse-submodules",
                clone_url,
                temp_dir,
            ],
            timeout=CLONE_TIMEOUT_SECONDS,
            capture_output=True,
            text=True,
            check=True,
        )
    except subprocess.TimeoutExpired:
        shutil.rmtree(temp_dir, ignore_errors=True)
        raise RuntimeError("Clone timed out — repository may be too large.")
    except subprocess.CalledProcessError as e:
        shutil.rmtree(temp_dir, ignore_errors=True)
        raise RuntimeError(f"Clone failed: {e.stderr.strip()}")

    # Check total size
    total_size = get_dir_size(temp_dir)
    if total_size > MAX_REPO_SIZE_MB * 1024 * 1024:
        shutil.rmtree(temp_dir, ignore_errors=True)
        raise RuntimeError(
            f"Repository too large ({total_size // (1024*1024)}MB). "
            f"Max allowed: {MAX_REPO_SIZE_MB}MB."
        )

    return temp_dir


def cleanup_repo(path: str):
    """Remove the cloned repo directory."""
    shutil.rmtree(path, ignore_errors=True)


def get_dir_size(path: str) -> int:
    total = 0
    for dirpath, _, filenames in os.walk(path):
        for f in filenames:
            fp = os.path.join(dirpath, f)
            if not os.path.islink(fp):
                total += os.path.getsize(fp)
    return total


def walk_files(repo_path: str, max_file_size: int = 1024 * 1024) -> list[dict]:
    """Walk repository files, skipping .git, binaries, and large files."""
    files = []
    skip_dirs = {".git", "node_modules", "vendor", "__pycache__", ".venv", "venv", "dist", "build"}

    for dirpath, dirnames, filenames in os.walk(repo_path):
        dirnames[:] = [d for d in dirnames if d not in skip_dirs]

        for filename in filenames:
            filepath = os.path.join(dirpath, filename)
            if os.path.islink(filepath):
                continue

            rel_path = os.path.relpath(filepath, repo_path)
            try:
                size = os.path.getsize(filepath)
            except OSError:
                continue

            if size > max_file_size or size == 0:
                files.append({"path": rel_path, "size": size, "content": None})
                continue

            try:
                with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
                    content = f.read()
                files.append({"path": rel_path, "size": size, "content": content})
            except (OSError, UnicodeDecodeError):
                files.append({"path": rel_path, "size": size, "content": None})

    return files


def detect_languages(files: list[dict]) -> dict[str, int]:
    """Detect languages by file extension count."""
    ext_map = {
        ".py": "Python", ".js": "JavaScript", ".ts": "TypeScript",
        ".tsx": "TypeScript", ".jsx": "JavaScript", ".go": "Go",
        ".rs": "Rust", ".java": "Java", ".rb": "Ruby", ".php": "PHP",
        ".cs": "C#", ".cpp": "C++", ".c": "C", ".swift": "Swift",
        ".kt": "Kotlin", ".scala": "Scala", ".sh": "Shell",
        ".html": "HTML", ".css": "CSS", ".scss": "SCSS",
        ".vue": "Vue", ".svelte": "Svelte",
    }
    lang_counts: dict[str, int] = {}
    for f in files:
        ext = os.path.splitext(f["path"])[1].lower()
        if ext in ext_map:
            lang = ext_map[ext]
            lang_counts[lang] = lang_counts.get(lang, 0) + 1
    return lang_counts


def redact_secret(value: str) -> str:
    """Redact a secret value, showing only first 4 chars."""
    if len(value) <= 4:
        return "****"
    return value[:4] + "*" * (len(value) - 4)
