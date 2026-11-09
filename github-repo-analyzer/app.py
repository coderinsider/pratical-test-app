import os
import traceback

from flask import Flask, render_template, request, jsonify

from analyzer.utils import parse_github_url, clone_repo, cleanup_repo, walk_files, detect_languages
from analyzer.security import run_security_checks
from analyzer.best_practices import run_best_practices_checks
from analyzer.code_quality import run_code_quality_checks
from analyzer.testing import run_testing_checks
from analyzer.documentation import run_documentation_checks

app = Flask(__name__)

WEIGHTS = {
    "Security": 0.30,
    "Best Practices": 0.25,
    "Code Quality": 0.20,
    "Testing & CI/CD": 0.15,
    "Documentation": 0.10,
}


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/analyze", methods=["POST"])
def analyze():
    data = request.get_json()
    if not data or "url" not in data:
        return jsonify({"error": "Missing 'url' field"}), 400

    url = data["url"].strip()
    if not url:
        return jsonify({"error": "URL cannot be empty"}), 400

    repo_path = None
    try:
        owner, repo = parse_github_url(url)
        repo_path = clone_repo(owner, repo)
        files = walk_files(repo_path)
        languages = detect_languages(files)

        # Run all checks
        results = [
            run_security_checks(files),
            run_best_practices_checks(files),
            run_code_quality_checks(files, languages),
            run_testing_checks(files),
            run_documentation_checks(files),
        ]

        # Calculate weighted overall score
        overall_score = sum(
            r["score"] * WEIGHTS.get(r["category"], 0)
            for r in results
        )
        overall_score = round(overall_score, 1)

        total_findings = sum(len(r["findings"]) for r in results)

        return jsonify({
            "repo": f"{owner}/{repo}",
            "overall_score": overall_score,
            "total_findings": total_findings,
            "languages": languages,
            "categories": results,
        })

    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except RuntimeError as e:
        return jsonify({"error": str(e)}), 422
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "An unexpected error occurred during analysis."}), 500
    finally:
        if repo_path:
            cleanup_repo(repo_path)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    app.run(debug=True, host="0.0.0.0", port=port)
