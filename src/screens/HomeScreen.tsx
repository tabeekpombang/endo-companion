import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { getCheckIns, type CheckIn, type Symptom } from "../api/checkIns";
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenHeader } from "../components/ScreenHeader";
import { colors } from "../theme/colors";

type HomeScreenProps = {
  onTrack: () => void;
  onHistory: () => void;
  onSignOut: () => void;
  refreshKey: number;
};

const symptomLabels: Record<Symptom, string> = {
  PELVIC_PAIN: "Pelvic pain",
  BLOATING: "Bloating",
  FATIGUE: "Fatigue",
  BACK_PAIN: "Back pain",
  NAUSEA: "Upset stomach",
  HEADACHE: "Headache",
  CONSTIPATION: "Constipation",
  DIARRHEA: "Diarrhea",
  BLADDER_PAIN: "Painful bladder",
  PAINFUL_INTERCOURSE: "Painful intercourse",
  PAINFUL_PERIODS: "Painful periods",
  OTHER: "Other",
};

const impactLabels = {
  NOT_AT_ALL: "Not at all",
  A_LITTLE: "A little",
  A_LOT: "A lot",
} as const;

export function HomeScreen({ onTrack, onHistory, onSignOut, refreshKey }: HomeScreenProps) {
  const [latestCheckIn, setLatestCheckIn] = useState<CheckIn | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    getCheckIns()
      .then((checkIns) => {
        if (active) setLatestCheckIn(checkIns[0] ?? null);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error
            ? loadError.message
            : "Your recent check-in could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey, retryKey]);

  return (
    <>
      <ScreenHeader
        eyebrow="YOUR PRIVATE SPACE"
        title="A little space for you"
        subtitle="One day at a time."
        onSignOut={onSignOut}
      />

      <View style={styles.checkInCard}>
        <Text style={styles.cardEyebrow}>YOUR DAILY CHECK-IN</Text>
        <Text style={styles.cardTitle}>How are you feeling today?</Text>
        <Text style={styles.bodyText}>
          A quick check-in can help you keep track of what matters to you.
        </Text>
        <PrimaryButton label="＋  Log how you feel" onPress={onTrack} />
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Your health journey</Text>
        <Pressable
          accessibilityRole="button"
          onPress={onHistory}
          style={({ pressed }) => [styles.historyLink, pressed && styles.pressed]}
        >
          <Text style={styles.historyLinkText}>View all</Text>
        </Pressable>
      </View>
      {loading ? (
        <View style={styles.card}>
          <ActivityIndicator color={colors.mauve} />
          <Text style={styles.bodyText}>Loading your recent check-in…</Text>
        </View>
      ) : error ? (
        <View style={styles.card}>
          <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setRetryKey((current) => current + 1)}
            style={styles.retryButton}
          >
            <Text style={styles.historyLinkText}>Try again</Text>
          </Pressable>
        </View>
      ) : latestCheckIn ? (
        <View style={styles.card}>
          <Text style={styles.cardEyebrow}>LATEST CHECK-IN</Text>
          <Text style={styles.cardTitle}>{formatDate(latestCheckIn.recordedDate)}</Text>
          <View style={styles.summaryRow}>
            <SummaryItem label="Pain" value={`${latestCheckIn.painLevel}/10`} />
            <SummaryItem label="Daily impact" value={impactLabels[latestCheckIn.dailyImpact]} />
          </View>
          {latestCheckIn.symptoms.length > 0 ? (
            <Text style={styles.bodyText}>
              {latestCheckIn.symptoms.map((symptom) => symptomLabels[symptom]).join(" · ")}
            </Text>
          ) : (
            <Text style={styles.bodyText}>No symptoms selected</Text>
          )}
        </View>
      ) : (
        <View style={styles.card}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyIconText}>♡</Text>
          </View>
          <Text style={styles.cardTitle}>Your check-ins will live here</Text>
          <Text style={styles.bodyText}>
            When you log an entry, you can come back here to review it.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onTrack}
            style={styles.retryButton}
          >
            <Text style={styles.historyLinkText}>Log your first check-in</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.careCard}>
        <Text style={styles.careIcon}>✳</Text>
        <View style={styles.careCopy}>
          <Text style={styles.careTitle}>
            Rest is part of caring for yourself.
          </Text>
          <Text style={styles.careText}>You don’t have to do it all today.</Text>
        </View>
      </View>
      <Text style={styles.privacyNote}>
        Use fictional health details while testing the app.
      </Text>
    </>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

function formatDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

const styles = StyleSheet.create({
  checkInCard: {
    backgroundColor: colors.surfacePink,
    borderColor: colors.surfacePink,
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    marginBottom: 14,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
  },
  cardEyebrow: {
    color: colors.mauve,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.55,
  },
  cardTitle: {
    color: colors.plum,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: "600",
    marginTop: 7,
  },
  bodyText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    color: colors.plum,
    fontSize: 17,
    fontWeight: "600",
  },
  historyLink: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  historyLinkText: {
    color: colors.mauve,
    fontSize: 13,
    fontWeight: "600",
  },
  retryButton: {
    alignSelf: "flex-start",
    minHeight: 40,
    justifyContent: "center",
    marginTop: 6,
  },
  errorText: {
    color: "#A13C45",
    fontSize: 13,
    lineHeight: 19,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 14,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 12,
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 11,
  },
  summaryValue: {
    color: colors.plum,
    fontSize: 15,
    fontWeight: "600",
    marginTop: 4,
  },
  emptyIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfacePink,
  },
  emptyIconText: {
    color: colors.mauve,
    fontSize: 21,
  },
  careCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceGreen,
    borderColor: colors.surfaceGreen,
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    paddingVertical: 15,
    marginTop: 2,
    marginBottom: 14,
  },
  careIcon: {
    color: colors.green,
    fontSize: 21,
    marginRight: 12,
  },
  careCopy: {
    flex: 1,
  },
  careTitle: {
    color: colors.plum,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  careText: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 3,
  },
  privacyNote: {
    color: colors.muted,
    fontSize: 11,
    textAlign: "center",
    marginTop: 3,
    marginBottom: 8,
  },
  pressed: {
    opacity: 0.7,
  },
});
