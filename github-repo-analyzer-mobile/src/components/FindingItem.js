import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, radius } from "../theme";

const SEVERITY_COLORS = {
  critical: colors.red,
  high: colors.orange,
  medium: colors.yellow,
  low: colors.textMuted,
};

export default function FindingItem({ finding }) {
  const dotColor = SEVERITY_COLORS[finding.severity] || colors.textMuted;
  const location = finding.file
    ? finding.file + (finding.line ? `:${finding.line}` : "")
    : null;

  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <View style={styles.content}>
        <Text style={styles.message}>{finding.message}</Text>
        {location && <Text style={styles.location}>{location}</Text>}
        {finding.suggestion && (
          <View style={styles.suggestion}>
            <Text style={styles.suggestionLabel}>💡 How to fix:</Text>
            <Text style={styles.suggestionText}>{finding.suggestion}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: spacing.sm,
  },
  content: {
    flex: 1,
  },
  message: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  location: {
    color: colors.accent,
    fontSize: 12,
    marginTop: 2,
  },
  suggestion: {
    backgroundColor: colors.bg,
    borderRadius: radius - 4,
    padding: spacing.sm,
    marginTop: spacing.xs,
  },
  suggestionLabel: {
    color: colors.yellow,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 2,
  },
  suggestionText: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
});
