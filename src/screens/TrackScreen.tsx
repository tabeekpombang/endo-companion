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
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenHeader } from "../components/ScreenHeader";
import { colors } from "../theme/colors";

const painLevels = Array.from({ length: 11 }, (_, level) => level);

const impacts: { value: DailyImpact; label: string }[] = [
  { value: "NOT_AT_ALL", label: "Not at all" },
  { value: "A_LITTLE", label: "A little" },
  { value: "A_LOT", label: "A lot" },
];

const symptomOptions: { value: Symptom; label: string; emoji: string }[] = [
  { value: "PELVIC_PAIN", label: "Pelvic pain", emoji: "🩺" },
  { value: "BLOATING", label: "Bloating", emoji: "🎈" },
  { value: "FATIGUE", label: "Fatigue", emoji: "😴" },
  { value: "BACK_PAIN", label: "Back pain", emoji: "🦴" },
  { value: "NAUSEA", label: "Upset stomach", emoji: "🤢" },
  { value: "HEADACHE", label: "Headache", emoji: "🤕" },
  { value: "CONSTIPATION", label: "Constipation", emoji: "🧱" },
  { value: "DIARRHEA", label: "Diarrhea", emoji: "🚽" },
  { value: "BLADDER_PAIN", label: "Painful bladder", emoji: "💧" },
  { value: "PAINFUL_INTERCOURSE", label: "Painful intercourse", emoji: "❤️‍🩹" },
  { value: "PAINFUL_PERIODS", label: "Painful periods", emoji: "🩸" },
  { value: "OTHER", label: "Other", emoji: "✨" },
];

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

        <Text style={styles.label}>What did you experience?</Text>
        <Text style={styles.helper}>Choose any that apply.</Text>
        <View style={styles.symptomGrid}>
          {symptomOptions.map((symptom) => (
            <SymptomChoice
              key={symptom.value}
              label={symptom.label}
              emoji={symptom.emoji}
              selected={selectedSymptoms.includes(symptom.value)}
              onPress={() => toggleSymptom(symptom.value)}
            />
          ))}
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

type SymptomChoiceProps = {
  label: string;
  emoji: string;
  selected: boolean;
  onPress: () => void;
};

function SymptomChoice({ label, emoji, selected, onPress }: SymptomChoiceProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.symptomChoice,
        selected && styles.selectedSymptomChoice,
        pressed && styles.pressedChoice,
      ]}
    >
      <Text style={styles.symptomImage}>{emoji}</Text>
      <Text
        numberOfLines={2}
        style={[styles.symptomChoiceText, selected && styles.selectedChoiceText]}
      >
        {label}
      </Text>
    </Pressable>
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
  symptomGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    marginTop: 3,
  },
  symptomChoice: {
    width: "31%",
    minHeight: 104,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
    paddingHorizontal: 6,
    paddingVertical: 12,
  },
  selectedSymptomChoice: {
    borderColor: colors.mauve,
    backgroundColor: colors.surfacePink,
  },
  symptomImage: {
    fontSize: 38,
    lineHeight: 44,
  },
  symptomChoiceText: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 15,
    textAlign: "center",
    marginTop: 8,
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
