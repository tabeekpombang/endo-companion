import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  createCheckIn,
  updateCheckIn,
  type CheckIn,
  type DailyImpact,
  type Symptom,
} from "../api/checkIns";
import { symptomCategories } from "../api/symptoms";
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenHeader } from "../components/ScreenHeader";
import { colors } from "../theme/colors";

const painLevels = Array.from({ length: 11 }, (_, level) => level);

const impacts: { value: DailyImpact; label: string }[] = [
  { value: "NOT_AT_ALL", label: "Not at all" },
  { value: "A_LITTLE", label: "A little" },
  { value: "A_LOT", label: "A lot" },
];

const symptomEmojis: Record<Symptom, string> = {
  PELVIC_PAIN: "🫀",
  SEVERE_MENSTRUAL_CRAMPING: "💥",
  PAINFUL_PERIODS: "🌺",
  LOWER_ABDOMINAL_PAIN: "🩹",
  BACK_PAIN: "🦴",
  OVULATION_PAIN: "🥚",
  HEAVY_MENSTRUAL_BLEEDING: "🩸",
  IRREGULAR_BLEEDING: "🗓️",
  PELVIC_PRESSURE: "🪨",
  BLOATING: "🎈",
  CONSTIPATION: "🧱",
  DIARRHEA: "🚽",
  NAUSEA: "🤢",
  VOMITING: "🤮",
  ABDOMINAL_CRAMPING: "🌀",
  EXCESSIVE_GAS: "💨",
  PAINFUL_BOWEL_MOVEMENTS: "🚻",
  LOSS_OF_APPETITE: "🍽️",
  PAINFUL_URINATION: "🚰",
  FREQUENT_URINATION: "⏱️",
  DIFFICULTY_EMPTYING_BLADDER: "🫗",
  BLADDER_PRESSURE: "🫧",
  BLADDER_PAIN: "💧",
  BLOOD_IN_URINE: "🧪",
  PAIN_WHEN_BLADDER_FULL: "🛑",
  PAINFUL_INTERCOURSE: "💔",
  PAIN_DURING_PENETRATION: "⚡",
  PAIN_AFTER_INTERCOURSE: "🌡️",
  HIP_PAIN: "🦵",
  LEG_PAIN: "🦿",
  MUSCLE_SPASMS: "💪",
  FATIGUE: "😴",
  HEADACHE: "🤕",
  MIGRAINE: "🌩️",
  DIZZINESS: "😵‍💫",
  LIGHTHEADEDNESS: "🪶",
  SLEEP_DISTURBANCES: "🌙",
  DIFFICULTY_CONCENTRATING: "🧠",
  ANXIETY: "🫨",
  LOW_MOOD: "🌧️",
  STRESS: "😣",
  OTHER: "✨",
};

type TrackScreenProps = {
  onSaved: () => void;
  onSignOut: () => void;
  checkInToEdit?: CheckIn;
};

function getToday() {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function dateFromIso(value: string) {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function formatDisplayDate(value: string) {
  const date = dateFromIso(value);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isoDateFromParts(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function calendarDays(year: number, month: number) {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = Array.from({ length: firstWeekday }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) days.push(day);
  while (days.length % 7 !== 0) days.push(null);
  return days;
}

export function TrackScreen({ onSaved, onSignOut, checkInToEdit }: TrackScreenProps) {
  const [recordedDate, setRecordedDate] = useState(checkInToEdit?.recordedDate ?? getToday);
  const [painLevel, setPainLevel] = useState<number | null>(checkInToEdit?.painLevel ?? null);
  const [dailyImpact, setDailyImpact] = useState<DailyImpact | null>(checkInToEdit?.dailyImpact ?? null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<Symptom[]>(checkInToEdit?.symptoms ?? []);
  const [openCategories, setOpenCategories] = useState<Set<string>>(
    () => new Set(symptomCategories.map(({ id }) => id)),
  );
  const [symptomSearch, setSymptomSearch] = useState("");
  const [notes, setNotes] = useState(checkInToEdit?.notes ?? "");
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const selectedDate = dateFromIso(recordedDate);
  const [calendarMonth, setCalendarMonth] = useState(
    new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
  );

  const changeMonth = (offset: number) => {
    setCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() + offset, 1));
  };

  const selectCalendarDate = (day: number) => {
    const nextDate = isoDateFromParts(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      day,
    );
    setRecordedDate(nextDate);
    setDatePickerOpen(false);
  };

  const toggleSymptom = (symptom: Symptom) => {
    setSelectedSymptoms((selected) => selected.includes(symptom)
      ? selected.filter((item) => item !== symptom)
      : [...selected, symptom]);
  };

  const toggleCategory = (categoryId: string) => {
    setOpenCategories((current) => {
      const next = new Set(current);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });
  };

  const searchTerm = symptomSearch.trim().toLocaleLowerCase();

  const handleSave = async () => {
    if (!isValidDate(recordedDate)) {
      setError("Enter a valid date in YYYY-MM-DD format.");
      return;
    }
    if (painLevel === null || dailyImpact === null) {
      setError("Choose a pain level and how symptoms affected your day.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const checkIn = {
        recordedDate,
        painLevel,
        dailyImpact,
        symptoms: selectedSymptoms,
        notes: notes.trim() || null,
      };
      if (checkInToEdit) {
        await updateCheckIn(checkInToEdit.id, checkIn);
      } else {
        await createCheckIn(checkIn);
      }
      onSaved();
    } catch (saveError) {
      setError(saveError instanceof Error
        ? saveError.message
        : "Your check-in could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ScreenHeader
        eyebrow="YOUR PRIVATE SPACE"
        title={checkInToEdit ? "Edit your check-in" : "How are you feeling?"}
        onSignOut={onSignOut}
      />

      <View style={styles.card}>
        <Text style={styles.intro}>
          Your check-in is a personal record, not a diagnosis. Share only what
          feels useful to you.
        </Text>

        <Text style={styles.label}>Date</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Check-in date, ${formatDisplayDate(recordedDate)}. Change date`}
          onPress={() => setDatePickerOpen((open) => !open)}
          style={({ pressed }) => [styles.dateButton, pressed && styles.pressedChoice]}
        >
          <Ionicons name="calendar-outline" size={20} color={colors.mauve} />
          <Text style={styles.dateButtonText}>{formatDisplayDate(recordedDate)}</Text>
          <Ionicons
            name={datePickerOpen ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.muted}
          />
        </Pressable>
        {datePickerOpen ? (
          <View style={styles.datePickerWrap}>
            <View style={styles.calendarHeader}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous month"
                onPress={() => changeMonth(-1)}
                style={styles.calendarArrow}
              >
                <Ionicons name="chevron-back" size={20} color={colors.mauve} />
              </Pressable>
              <Text style={styles.calendarMonth}>
                {calendarMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next month"
                disabled={calendarMonth.getFullYear() > new Date().getFullYear()
                  || (calendarMonth.getFullYear() === new Date().getFullYear()
                    && calendarMonth.getMonth() >= new Date().getMonth())}
                onPress={() => changeMonth(1)}
                style={styles.calendarArrow}
              >
                <Ionicons name="chevron-forward" size={20} color={colors.mauve} />
              </Pressable>
            </View>
            <View style={styles.weekRow}>
              {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
                <Text key={`${day}-${index}`} style={styles.weekDay}>{day}</Text>
              ))}
            </View>
            <View style={styles.calendarGrid}>
              {calendarDays(calendarMonth.getFullYear(), calendarMonth.getMonth()).map((day, index) => {
                if (day === null) return <View key={`blank-${index}`} style={styles.calendarDay} />;
                const iso = isoDateFromParts(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
                const isFuture = iso > getToday();
                const isSelected = iso === recordedDate;
                return (
                  <Pressable
                    key={iso}
                    accessibilityRole="button"
                    accessibilityLabel={iso}
                    accessibilityState={{ selected: isSelected, disabled: isFuture }}
                    disabled={isFuture}
                    onPress={() => selectCalendarDate(day)}
                    style={[
                      styles.calendarDay,
                      isSelected && styles.selectedCalendarDay,
                    ]}
                  >
                    <Text style={[
                      styles.calendarDayText,
                      isFuture && styles.futureCalendarDayText,
                      isSelected && styles.selectedCalendarDayText,
                    ]}>{day}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        <Text style={styles.label}>Pain level</Text>
        <Text style={styles.helper}>0 means no pain; 10 is the most severe.</Text>
        <View style={styles.choiceRow}>
          {painLevels.map((level) => (
            <Choice
              key={level}
              label={String(level)}
              selected={painLevel === level}
              onPress={() => setPainLevel((current) => current === level ? null : level)}
              accessibilityLabel={`Pain level ${level}`}
            />
          ))}
        </View>

        <Text style={styles.label}>How much did symptoms affect your day?</Text>
        <View style={styles.choiceRow}>
          {impacts.map((impact) => (
            <Choice
              key={impact.value}
              label={impact.label}
              selected={dailyImpact === impact.value}
              onPress={() => setDailyImpact((current) =>
                current === impact.value ? null : impact.value)}
            />
          ))}
        </View>

        <Text style={styles.label}>Symptoms</Text>
        <Text style={styles.helper}>Choose any that apply. These are personal experiences, not a diagnosis.</Text>
        <View style={styles.symptomSearch}>
          <Ionicons name="search" size={19} color={colors.muted} />
          <TextInput
            accessibilityLabel="Search symptoms"
            value={symptomSearch}
            onChangeText={setSymptomSearch}
            placeholder="Search symptoms"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            style={styles.symptomSearchInput}
          />
          {symptomSearch ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear symptom search"
              onPress={() => setSymptomSearch("")}
            >
              <Ionicons name="close-circle" size={19} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
        <View style={styles.categoryList}>
          {symptomCategories.map((category) => {
            const visibleSymptoms = category.symptoms.filter(({ label }) =>
              !searchTerm || label.toLocaleLowerCase().includes(searchTerm));
            if (visibleSymptoms.length === 0) return null;
            const selectedCount = category.symptoms.filter(({ value }) =>
              selectedSymptoms.includes(value)).length;
            const expanded = Boolean(searchTerm) || openCategories.has(category.id);
            return (
              <View key={category.id} style={styles.categoryCard}>
                <View style={styles.categoryHeader}>
                  <View style={styles.categoryCopy}>
                    <Text style={styles.categoryTitle}>{category.title}</Text>
                    {category.id === "emotional-wellbeing" ? (
                      <Text style={styles.categoryDescription}>Optional experiences</Text>
                    ) : null}
                  </View>
                  {selectedCount ? (
                    <Text style={styles.categoryCount}>{selectedCount}</Text>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${expanded ? "Collapse" : "Expand"} ${category.title} symptoms`}
                    accessibilityState={{ expanded }}
                    onPress={() => toggleCategory(category.id)}
                    style={({ pressed }) => [styles.categoryToggle, pressed && styles.pressedChoice]}
                  >
                    <Ionicons
                      name={expanded ? "chevron-up" : "chevron-down"}
                      size={17}
                      color="#D83C70"
                    />
                  </Pressable>
                </View>
                {expanded ? (
                  <View style={styles.categorySymptoms}>
                    {visibleSymptoms.map((symptom) => (
                      <SymptomTile
                        key={symptom.value}
                        emoji={symptomEmojis[symptom.value]}
                        label={symptom.label}
                        selected={selectedSymptoms.includes(symptom.value)}
                        onPress={() => toggleSymptom(symptom.value)}
                      />
                    ))}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          accessibilityLabel="Optional check-in notes"
          value={notes}
          onChangeText={setNotes}
          placeholder="Anything else you want to remember?"
          multiline
          maxLength={2000}
          textAlignVertical="top"
          style={[styles.textInput, styles.notesInput]}
        />
        <Text style={styles.helper}>{notes.length}/2000</Text>

        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
        {saving ? (
          <ActivityIndicator
            accessibilityLabel="Saving check-in"
            color={colors.mauve}
            style={styles.spinner}
          />
        ) : (
          <PrimaryButton
            label={checkInToEdit ? "Save changes" : "Save check-in"}
            onPress={handleSave}
          />
        )}
      </View>
      <Text style={styles.privacyNote}>
        Your check-ins are saved to your account.
      </Text>
    </>
  );
}

type ChoiceProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
};

function Choice({ label, selected, onPress, accessibilityLabel }: ChoiceProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        selected && styles.selectedChoice,
        pressed && styles.pressedChoice,
      ]}
    >
      <Text style={[styles.choiceText, selected && styles.selectedChoiceText]}>
        {label}
      </Text>
    </Pressable>
  );
}

type SymptomTileProps = {
  emoji: string;
  label: string;
  selected: boolean;
  onPress: () => void;
};

function SymptomTile({ emoji, label, selected, onPress }: SymptomTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.symptomTile,
        pressed && styles.pressedChoice,
      ]}
    >
      <View style={[styles.symptomIcon, selected && styles.selectedSymptomIcon]}>
        <Text style={styles.symptomEmoji}>{emoji}</Text>
      </View>
      <Text style={[styles.symptomTileLabel, selected && styles.selectedSymptomTileLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    marginTop: 16,
    marginBottom: 14,
  },
  intro: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  label: {
    color: colors.plum,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 18,
    marginBottom: 7,
  },
  helper: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 7,
  },
  dateButton: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.background,
    paddingHorizontal: 14,
  },
  dateButtonText: {
    flex: 1,
    color: colors.plum,
    fontSize: 14,
  },
  datePickerWrap: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.surface,
    padding: 10,
    marginTop: 8,
  },
  calendarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  calendarArrow: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarMonth: {
    color: colors.plum,
    fontSize: 14,
    fontWeight: "600",
  },
  weekRow: {
    flexDirection: "row",
    marginTop: 6,
  },
  weekDay: {
    flex: 1,
    color: colors.muted,
    fontSize: 11,
    textAlign: "center",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  calendarDay: {
    width: "14.285%",
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedCalendarDay: {
    backgroundColor: colors.mauve,
    borderRadius: 19,
  },
  calendarDayText: {
    color: colors.plum,
    fontSize: 13,
  },
  selectedCalendarDayText: {
    color: colors.surface,
    fontWeight: "700",
  },
  futureCalendarDayText: {
    color: colors.border,
  },
  textInput: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    color: colors.plum,
    backgroundColor: colors.background,
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  notesInput: {
    minHeight: 100,
  },
  choiceRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 3,
  },
  categoryList: {
    gap: 8,
    marginTop: 4,
  },
  categoryCard: {
    borderWidth: 1,
    borderColor: "#E8E8E8",
    borderRadius: 14,
    backgroundColor: colors.surface,
    padding: 16,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  categoryCopy: {
    flex: 1,
  },
  categoryTitle: {
    color: "#292629",
    fontSize: 18,
    fontWeight: "500",
  },
  categoryDescription: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 15,
    marginTop: 4,
  },
  categoryToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 36,
    height: 36,
  },
  categoryCount: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    overflow: "hidden",
    color: colors.surface,
    backgroundColor: colors.mauve,
    fontSize: 11,
    lineHeight: 22,
    textAlign: "center",
    fontWeight: "700",
  },
  categorySymptoms: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    rowGap: 16,
  },
  symptomSearch: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    borderRadius: 12,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  symptomSearchInput: {
    flex: 1,
    color: colors.plum,
    fontSize: 14,
    paddingVertical: 8,
  },
  symptomTile: {
    width: "25%",
    minHeight: 112,
    alignItems: "center",
    paddingHorizontal: 3,
  },
  symptomIcon: {
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 29,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: "#F9EAF4",
    marginBottom: 7,
  },
  selectedSymptomIcon: {
    borderColor: "#D83C70",
    backgroundColor: "#F6DCEB",
  },
  symptomEmoji: {
    fontSize: 30,
  },
  symptomTileLabel: {
    color: "#343034",
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
  },
  selectedSymptomTileLabel: {
    color: "#D83C70",
    fontWeight: "600",
  },
  choice: {
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.surface,
    paddingHorizontal: 13,
  },
  selectedChoice: {
    borderColor: colors.mauve,
    backgroundColor: colors.surfacePink,
  },
  choiceText: {
    color: colors.muted,
    fontSize: 13,
  },
  selectedChoiceText: {
    color: colors.plum,
    fontWeight: "600",
  },
  pressedChoice: {
    opacity: 0.75,
  },
  error: {
    color: "#A13C45",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 14,
  },
  spinner: {
    marginTop: 22,
  },
  privacyNote: {
    color: colors.muted,
    fontSize: 11,
    textAlign: "center",
    marginTop: 3,
    marginBottom: 8,
  },
});
