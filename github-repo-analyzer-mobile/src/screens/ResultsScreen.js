import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { StatusBar } from "expo-status-bar";
import ScoreRing from "../components/ScoreRing";
import CategoryCard from "../components/CategoryCard";
import { colors, spacing, radius } from "../theme";

export default function ResultsScreen({ route }) {
  const { data } = route.params;

  const sortedLangs = Object.entries(data.languages).sort(
    (a, b) => b[1] - a[1],
  );

  const recommendations = [];
  for (const cat of data.categories) {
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

  const handleCopyRecommendations = async () => {
    const numbered = recommendations.map((r, i) => `${i + 1}. ${r}`).join("\n");
    await Clipboard.setStringAsync(numbered);
    Alert.alert("Copied", "Recommendations copied to clipboard.");
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Repo name */}
        <Text style={styles.repoName}>{data.repo}</Text>

        {/* Overall score */}
        <ScoreRing score={data.overall_score} />

        <Text style={styles.findings}>
          {data.total_findings} finding{data.total_findings !== 1 ? "s" : ""}{" "}
          across all categories
        </Text>

        {/* Languages */}
        {sortedLangs.length > 0 && (
          <View style={styles.langContainer}>
            {sortedLangs.slice(0, 8).map(([lang, count]) => (
              <View key={lang} style={styles.langTag}>
                <Text style={styles.langText}>
                  {lang} ({count})
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Category cards */}
        <View style={styles.categories}>
          {data.categories.map((cat) => (
            <CategoryCard key={cat.category} category={cat} />
          ))}
        </View>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <View style={styles.recsSection}>
            <View style={styles.recsHeader}>
              <Text style={styles.recsTitle}>
                💡 Copilot-Ready Recommendations ({recommendations.length})
              </Text>
              <TouchableOpacity
                onPress={handleCopyRecommendations}
                style={styles.copyBtn}
                accessibilityRole="button"
                accessibilityLabel="Copy all recommendations"
              >
                <Text style={styles.copyBtnText}>Copy All</Text>
              </TouchableOpacity>
            </View>
            {recommendations.map((rec, i) => (
              <View key={i} style={styles.recItem}>
                <Text style={styles.recNumber}>{i + 1}.</Text>
                <Text style={styles.recText}>{rec}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    padding: spacing.lg,
    paddingBottom: 60,
  },
  repoName: {
    color: colors.accent,
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  findings: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  langContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  langTag: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  langText: {
    color: colors.text,
    fontSize: 12,
  },
  categories: {
    marginTop: spacing.sm,
  },
  recsSection: {
    backgroundColor: colors.surface,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  recsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  recsTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
  },
  copyBtn: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: spacing.sm,
  },
  copyBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  recItem: {
    flexDirection: "row",
    paddingVertical: spacing.xs,
  },
  recNumber: {
    color: colors.textMuted,
    fontSize: 13,
    marginRight: spacing.sm,
    minWidth: 20,
  },
  recText: {
    color: colors.textMuted,
    fontSize: 13,
    flex: 1,
    lineHeight: 19,
  },
});
