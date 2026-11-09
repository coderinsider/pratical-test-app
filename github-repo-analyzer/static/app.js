const form = document.getElementById("analyze-form");
const urlInput = document.getElementById("repo-url");
const analyzeBtn = document.getElementById("analyze-btn");
const btnText = analyzeBtn.querySelector(".btn-text");
const btnLoading = analyzeBtn.querySelector(".btn-loading");
const errorDiv = document.getElementById("error-message");
const resultsDiv = document.getElementById("results");

const CATEGORY_ICONS = {
    "Security": "🔒",
    "Best Practices": "✅",
    "Code Quality": "📐",
    "Testing & CI/CD": "🧪",
    "Documentation": "📝",
};

function getScoreColor(score) {
    if (score >= 8) return "var(--green)";
    if (score >= 6) return "var(--yellow)";
    if (score >= 4) return "var(--orange)";
    return "var(--red)";
}

function getScoreLabel(score) {
    if (score >= 9) return "Excellent";
    if (score >= 8) return "Great";
    if (score >= 7) return "Good";
    if (score >= 6) return "Fair";
    if (score >= 4) return "Needs Improvement";
    if (score >= 2) return "Poor";
    return "Critical";
}

function setLoading(loading) {
    analyzeBtn.disabled = loading;
    btnText.hidden = loading;
    btnLoading.hidden = !loading;
    urlInput.disabled = loading;
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.hidden = false;
    resultsDiv.hidden = true;
}

function hideError() {
    errorDiv.hidden = true;
}

function renderResults(data) {
    resultsDiv.hidden = false;

    // Overall score
    const scoreEl = document.getElementById("overall-score");
    const ring = document.getElementById("score-ring");
    const scoreCircle = document.getElementById("score-circle");
    const color = getScoreColor(data.overall_score);

    scoreEl.textContent = data.overall_score;
    scoreEl.style.color = color;
    ring.style.stroke = color;

    const circumference = 326.73;
    const offset = circumference - (data.overall_score / 10) * circumference;
    ring.style.strokeDashoffset = offset;

    // Meta
    document.getElementById("repo-name").textContent = data.repo;
    const label = document.getElementById("score-label");
    label.textContent = getScoreLabel(data.overall_score);
    label.style.color = color;
    document.getElementById("total-findings").textContent =
        `${data.total_findings} finding${data.total_findings !== 1 ? "s" : ""} across all categories`;

    // Languages
    const langDiv = document.getElementById("languages");
    langDiv.replaceChildren();
    const sorted = Object.entries(data.languages).sort((a, b) => b[1] - a[1]);
    for (const [lang, count] of sorted.slice(0, 8)) {
        const tag = document.createElement("span");
        tag.className = "lang-tag";
        tag.textContent = `${lang} (${count})`;
        langDiv.appendChild(tag);
    }

    // Categories
    const catDiv = document.getElementById("categories");
    catDiv.replaceChildren();
    for (const cat of data.categories) {
        catDiv.appendChild(createCategoryCard(cat));
    }

    // Prompt Recommendations
    renderPromptRecommendations(data.categories);
}

function createCategoryCard(cat) {
    const card = document.createElement("div");
    card.className = "category-card";

    const color = getScoreColor(cat.score);
    const icon = CATEGORY_ICONS[cat.category] || "📋";

    const header = document.createElement("div");
    header.className = "category-header";

    const title = document.createElement("div");
    title.className = "category-title";

    const iconEl = document.createElement("span");
    iconEl.className = "category-icon";
    iconEl.textContent = icon;

    const nameEl = document.createElement("span");
    nameEl.className = "category-name";
    nameEl.textContent = cat.category;

    title.appendChild(iconEl);
    title.appendChild(nameEl);

    const scoreBadge = document.createElement("div");
    scoreBadge.className = "category-score-badge";

    const scoreBar = document.createElement("div");
    scoreBar.className = "category-score-bar";

    const scoreFill = document.createElement("div");
    scoreFill.className = "category-score-fill";
    scoreFill.style.width = `${cat.score * 10}%`;
    scoreFill.style.background = color;
    scoreBar.appendChild(scoreFill);

    const scoreNum = document.createElement("span");
    scoreNum.className = "category-score-num";
    scoreNum.style.color = color;
    scoreNum.textContent = cat.score;

    const chevron = document.createElement("span");
    chevron.className = "chevron";
    chevron.textContent = "▼";

    scoreBadge.appendChild(scoreBar);
    scoreBadge.appendChild(scoreNum);
    scoreBadge.appendChild(chevron);

    header.appendChild(title);
    header.appendChild(scoreBadge);

    const details = document.createElement("div");
    details.className = "category-details";

    if (cat.findings.length === 0) {
        const noFindings = document.createElement("p");
        noFindings.className = "no-findings";
        noFindings.textContent = "✓ No issues found — great job!";
        details.appendChild(noFindings);
    } else {
        for (const f of cat.findings) {
            const finding = document.createElement("div");
            finding.className = "finding";

            let location = "";
            if (f.file) {
                location = f.file;
                if (f.line) location += `:${f.line}`;
            }

            const severityDot = document.createElement("span");
            severityDot.className = `severity-dot severity-${f.severity}`;

            const content = document.createElement("div");
            content.className = "finding-content";

            const message = document.createElement("div");
            message.className = "finding-message";
            message.textContent = f.message;
            content.appendChild(message);

            if (location) {
                const locationEl = document.createElement("div");
                locationEl.className = "finding-location";
                locationEl.textContent = location;
                content.appendChild(locationEl);
            }

            if (f.suggestion) {
                const suggestion = document.createElement("div");
                suggestion.className = "finding-suggestion";

                const suggestionLabel = document.createElement("strong");
                suggestionLabel.textContent = "💡 How to fix:";

                suggestion.appendChild(suggestionLabel);
                suggestion.appendChild(document.createTextNode(f.suggestion));
                content.appendChild(suggestion);
            }

            finding.appendChild(severityDot);
            finding.appendChild(content);
            details.appendChild(finding);
        }
    }

    header.addEventListener("click", () => {
        details.classList.toggle("open");
        header.querySelector(".chevron").classList.toggle("open");
    });

    // Auto-expand categories with issues
    if (cat.findings.length > 0 && cat.score < 8) {
        details.classList.add("open");
        header.querySelector(".chevron").classList.add("open");
    }

    card.appendChild(header);
    card.appendChild(details);
    return card;
}

function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideError();

    const url = urlInput.value.trim();
    if (!url) return;

    setLoading(true);

    try {
        const res = await fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url }),
        });

        const data = await res.json();

        if (!res.ok) {
            showError(data.error || "An error occurred");
            return;
        }

        renderResults(data);
    } catch (err) {
        showError("Failed to connect to the server. Please try again.");
    } finally {
        setLoading(false);
    }
});

function renderPromptRecommendations(categories) {
    const section = document.getElementById("prompt-recommendations");
    const list = document.getElementById("recommendations-list");
    list.replaceChildren();

    const recommendations = [];
    for (const cat of categories) {
        for (const f of cat.findings) {
            if (f.suggestion) {
                let text = f.suggestion.trim();
                if (f.file) {
                    const loc = f.file + (f.line ? `:${f.line}` : "");
                    text = `[${loc}] ${text}`;
                }
                recommendations.push(text);
            }
        }
    }

    if (recommendations.length === 0) {
        section.hidden = true;
        return;
    }

    for (const rec of recommendations) {
        const li = document.createElement("li");
        li.textContent = rec;
        list.appendChild(li);
    }

    section.hidden = false;

    document.getElementById("copy-all-btn").onclick = () => {
        const numbered = recommendations
            .map((r, i) => `${i + 1}. ${r}`)
            .join("\n");
        navigator.clipboard.writeText(numbered).then(() => {
            const msg = document.getElementById("copy-success");
            msg.hidden = false;
            setTimeout(() => (msg.hidden = true), 2000);
        });
    };
}
