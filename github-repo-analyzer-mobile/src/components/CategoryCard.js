import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { getScoreColor, CATEGORY_ICONS } from "../utils";
import { colors, spacing, radius } from "../theme";
import FindingItem from "./FindingItem";

export default function CategoryCard({ category }) {
  const autoExpand = category.findings.length > 0 && category.score < 8;
  const [expanded, setExpanded] = useState(autoExpand);
  const color = getScoreColor(category.score);
  const icon = CATEGORY_ICONS[category.category] || "📋";

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`${category.category}, score ${category.score} out of 10. ${expanded ? "Collapse" : "Expand"} details.`}
      >
        <View style={styles.titleRow}>
          <Text style={styles.icon}>{icon}</Text>
          <Text style={styles.name}>{category.category}</Text>
        </View>
        <View style={styles.scoreRow}>
          <View style={styles.scoreBar}>
            <View
              style={[
                styles.scoreFill,
                { width: `${category.score * 10}%`, backgroundColor: color },
              ]}
            />
          </View>
          <Text style={[styles.scoreNum, { color }]}>{category.score}</Text>
          <Text style={styles.chevron}>{expanded ? "▲" : "▼"}</Text>
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.details}>
          {category.findings.length === 0 ? (
            <Text style={styles.noFindings}>
              ✓ No issues found — great job!
            </Text>
          ) : (
            category.findings.map((f, i) => <FindingItem key={i} finding={f} />)
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.md,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  icon: {
    fontSize: 18,
    marginRight: spacing.sm,
  },
  name: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  scoreBar: {
    width: 60,
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: "hidden",
  },
  scoreFill: {
    height: "100%",
    borderRadius: 3,
  },
  scoreNum: {
    fontSize: 16,
    fontWeight: "700",
    minWidth: 28,
    textAlign: "right",
  },
  chevron: {
    color: colors.textMuted,
    fontSize: 12,
    marginLeft: spacing.xs,
  },
  details: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  noFindings: {
    color: colors.green,
    fontSize: 14,
    paddingVertical: spacing.sm,
  },
});
