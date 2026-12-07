import type { Symptom } from "./checkIns";

export type SymptomCategory = {
  id: string;
  title: string;
  description: string;
  symptoms: { value: Symptom; label: string }[];
};

export const symptomCategories: SymptomCategory[] = [
  {
    id: "pelvic-menstrual",
    title: "Pelvic and menstrual",
    description: "Pain, bleeding, and cycle-related experiences",
    symptoms: [
      { value: "PELVIC_PAIN", label: "Pelvic pain" },
      { value: "SEVERE_MENSTRUAL_CRAMPING", label: "Menstrual cramps" },
      { value: "LOWER_ABDOMINAL_PAIN", label: "Lower abdominal pain" },
      { value: "BACK_PAIN", label: "Back pain" },
      { value: "OVULATION_PAIN", label: "Ovulation pain" },
      { value: "HEAVY_MENSTRUAL_BLEEDING", label: "Heavy bleeding" },
      { value: "IRREGULAR_BLEEDING", label: "Irregular bleeding" },
    ],
  },
  {
    id: "digestive",
    title: "Digestive",
    description: "Stomach and bowel experiences",
    symptoms: [
      { value: "BLOATING", label: "Bloating" },
      { value: "CONSTIPATION", label: "Constipation" },
      { value: "DIARRHEA", label: "Diarrhea" },
      { value: "NAUSEA", label: "Nausea" },
      { value: "VOMITING", label: "Vomiting" },
      { value: "EXCESSIVE_GAS", label: "Excessive gas" },
      { value: "PAINFUL_BOWEL_MOVEMENTS", label: "Painful bowel movements" },
      { value: "LOSS_OF_APPETITE", label: "Loss of appetite" },
    ],
  },
  {
    id: "urinary",
    title: "Urinary",
    description: "Bladder and urination experiences",
    symptoms: [
      { value: "PAINFUL_URINATION", label: "Painful urination" },
      { value: "FREQUENT_URINATION", label: "Frequent urination" },
      { value: "DIFFICULTY_EMPTYING_BLADDER", label: "Difficulty urinating" },
      { value: "BLOOD_IN_URINE", label: "Blood in urine" },
    ],
  },
  {
    id: "sexual-intimacy",
    title: "Sexual and intimacy-related",
    description: "Optional experiences related to intimacy",
    symptoms: [
      { value: "PAINFUL_INTERCOURSE", label: "Painful intercourse" },
      { value: "PAIN_DURING_PENETRATION", label: "Painful penetration" },
      { value: "PAIN_AFTER_INTERCOURSE", label: "Pain after intercourse" },
    ],
  },
  {
    id: "musculoskeletal",
    title: "Musculoskeletal",
    description: "Back, hip, leg, and muscle experiences",
    symptoms: [
      { value: "HIP_PAIN", label: "Hip pain" },
      { value: "LEG_PAIN", label: "Leg pain" },
      { value: "MUSCLE_SPASMS", label: "Muscle spasms" },
    ],
  },
  {
    id: "neurological-general",
    title: "Neurological and general",
    description: "Energy, sleep, and nervous-system experiences",
    symptoms: [
      { value: "FATIGUE", label: "Fatigue" },
      { value: "HEADACHE", label: "Headache" },
      { value: "MIGRAINE", label: "Migraines" },
      { value: "DIZZINESS", label: "Dizziness" },
      { value: "LIGHTHEADEDNESS", label: "Lightheadedness" },
      { value: "SLEEP_DISTURBANCES", label: "Sleep disturbances" },
      { value: "DIFFICULTY_CONCENTRATING", label: "Difficulty concentrating" },
    ],
  },
  {
    id: "emotional-wellbeing",
    title: "Emotional well-being",
    description: "Optional experiences, not assumed to affect everyone",
    symptoms: [
      { value: "ANXIETY", label: "Anxiety" },
      { value: "LOW_MOOD", label: "Low mood" },
      { value: "STRESS", label: "Stress" },
    ],
  },
];

const symptomLabels: Record<string, string> = Object.fromEntries(
  symptomCategories.flatMap((category) =>
    category.symptoms.map(({ value, label }) => [value, label]),
  ),
);

export function getSymptomLabel(symptom: string) {
  return symptomLabels[symptom]
    ?? symptom.toLowerCase().replaceAll("_", " ");
}
