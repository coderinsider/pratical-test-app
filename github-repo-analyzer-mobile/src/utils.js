import { colors } from "./theme";

export function getScoreColor(score) {
  if (score >= 8) return colors.green;
  if (score >= 6) return colors.yellow;
  if (score >= 4) return colors.orange;
  return colors.red;
}

export function getScoreLabel(score) {
  if (score >= 9) return "Excellent";
  if (score >= 8) return "Great";
  if (score >= 7) return "Good";
  if (score >= 6) return "Fair";
  if (score >= 4) return "Needs Improvement";
  if (score >= 2) return "Poor";
  return "Critical";
}

export const CATEGORY_ICONS = {
  Security: "🔒",
  "Best Practices": "✅",
  "Code Quality": "📐",
  "Testing & CI/CD": "🧪",
  Documentation: "📝",
};
