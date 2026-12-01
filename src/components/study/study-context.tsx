import { createContext, useContext, useState, type ReactNode } from "react";
import { initialRecords, type StudyRecord } from "@/lib/study-data";
type Essay = { id: number; theme: string; date: string; score: number; text: string };
type Session = { id: number; day: number; subject: string; time: string; done: boolean };
type StudyState = {
  records: StudyRecord[];
  addRecord: (record: Omit<StudyRecord, "id">) => void;
  essays: Essay[];
  addEssay: (essay: Omit<Essay, "id">) => void;
  sessions: Session[];
  toggleSession: (id: number) => void;
  addSession: (session: Omit<Session, "id" | "done">) => void;
  dailyGoal: number;
  weeklyGoal: number;
  setGoals: (daily: number, weekly: number) => void;
};
const StudyContext = createContext<StudyState | null>(null);
export function StudyProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState(initialRecords);
  const [essays, setEssays] = useState<Essay[]>([
    {
      id: 1,
      theme: "O papel da polícia na promoção da cidadania",
      date: "2026-11-28",
      score: 8.5,
      text: "A segurança pública é um compromisso coletivo. A atuação policial deve aliar a proteção da sociedade ao respeito aos direitos fundamentais, fortalecendo a confiança entre instituições e cidadãos.",
    },
    {
      id: 2,
      theme: "Os desafios da segurança pública no Brasil",
      date: "2026-11-21",
      score: 7.8,
      text: "O enfrentamento dos desafios da segurança pública exige políticas integradas de prevenção, educação e proteção social.",
    },
  ]);
  const [sessions, setSessions] = useState<Session[]>([
    { id: 1, day: 1, subject: "Língua Portuguesa", time: "08:00 – 09:30", done: true },
    { id: 2, day: 1, subject: "Direito Constitucional", time: "10:00 – 11:00", done: true },
    { id: 3, day: 1, subject: "Raciocínio Lógico", time: "14:00 – 15:00", done: false },
    { id: 4, day: 0, subject: "Direito Penal", time: "08:00 – 10:00", done: true },
    { id: 5, day: 2, subject: "Direitos Humanos", time: "08:00 – 10:00", done: false },
    { id: 6, day: 3, subject: "História de Pernambuco", time: "08:00 – 10:00", done: false },
    { id: 7, day: 4, subject: "Língua Portuguesa", time: "08:00 – 10:00", done: false },
    { id: 8, day: 5, subject: "Raciocínio Lógico", time: "09:00 – 11:00", done: false },
  ]);
  const [dailyGoal, setDailyGoal] = useState(4);
  const [weeklyGoal, setWeeklyGoal] = useState(24);
  return (
    <StudyContext.Provider
      value={{
        records,
        addRecord: (r) => setRecords((prev) => [{ ...r, id: Date.now() }, ...prev]),
        essays,
        addEssay: (e) => setEssays((prev) => [{ ...e, id: Date.now() }, ...prev]),
        sessions,
        toggleSession: (id) =>
          setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s))),
        addSession: (s) => setSessions((prev) => [...prev, { ...s, id: Date.now(), done: false }]),
        dailyGoal,
        weeklyGoal,
        setGoals: (d, w) => {
          setDailyGoal(d);
          setWeeklyGoal(w);
        },
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}
export function useStudy() {
  const context = useContext(StudyContext);
  if (!context) throw new Error("StudyProvider ausente");
  return context;
}
