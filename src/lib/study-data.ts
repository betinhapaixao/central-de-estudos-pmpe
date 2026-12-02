export type StudyRecord = {
  id: number;
  date: string;
  subject: string;
  minutes: number;
  correct: number;
  incorrect: number;
};
export const initialRecords: StudyRecord[] = [
  {
    id: 1,
    date: "2026-12-01",
    subject: "Língua Portuguesa",
    minutes: 90,
    correct: 32,
    incorrect: 8,
  },
  {
    id: 2,
    date: "2026-12-01",
    subject: "Direito Constitucional",
    minutes: 60,
    correct: 22,
    incorrect: 8,
  },
  {
    id: 3,
    date: "2026-11-30",
    subject: "Raciocínio Lógico",
    minutes: 120,
    correct: 36,
    incorrect: 14,
  },
  { id: 4, date: "2026-11-29", subject: "Direito Penal", minutes: 90, correct: 28, incorrect: 7 },
  {
    id: 5,
    date: "2026-11-28",
    subject: "História de Pernambuco",
    minutes: 120,
    correct: 32,
    incorrect: 8,
  },
  {
    id: 6,
    date: "2026-11-27",
    subject: "Língua Portuguesa",
    minutes: 90,
    correct: 36,
    incorrect: 9,
  },
  {
    id: 7,
    date: "2026-11-26",
    subject: "Direitos Humanos",
    minutes: 90,
    correct: 24,
    incorrect: 6,
  },
];
export const subjects = [
  "Língua Portuguesa",
  "Direito Constitucional",
  "Raciocínio Lógico",
  "Direito Penal",
  "História de Pernambuco",
  "Direitos Humanos",
  "Informática",
];

export const scheduleSubjects = [
  ...subjects,
  "Redação",
];
];
export function summarize(records: StudyRecord[]) {
  const minutes = records.reduce((sum, r) => sum + r.minutes, 0);
  const correct = records.reduce((sum, r) => sum + r.correct, 0);
  const incorrect = records.reduce((sum, r) => sum + r.incorrect, 0);
  return {
    hours: minutes / 60,
    correct,
    incorrect,
    questions: correct + incorrect,
    accuracy: correct + incorrect ? Math.round((correct / (correct + incorrect)) * 100) : 0,
  };
}
export const formatHours = (hours: number) =>
  `${Math.floor(hours)}h${hours % 1 ? ` ${Math.round((hours % 1) * 60)}min` : ""}`;
