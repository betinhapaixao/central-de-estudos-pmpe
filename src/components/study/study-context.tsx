
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import type { StudyRecord } from "@/lib/study-data";

type Essay = {
  id: number;
  theme: string;
  date: string;
  score: number;
  text: string;
};

type Session = {
  id: number;
  databaseId: string;
  day: number;
  subject: string;
  time: string;
  done: boolean;
};

type StudyState = {
  records: StudyRecord[];
  addRecord: (record: Omit<StudyRecord, "id">) => Promise<void>;
  deleteRecord: (recordId: number) => Promise<void>;
  essays: Essay[];
  addEssay: (essay: Omit<Essay, "id">) => Promise<void>;
  sessions: Session[];
  toggleSession: (id: number) => Promise<void>;
  addSession: (
    session: Omit<Session, "id" | "databaseId" | "done">
  ) => Promise<void>;
  dailyGoal: number;
  weeklyGoal: number;
  setGoals: (daily: number, weekly: number) => void;
};

const StudyContext = createContext<StudyState | null>(null);

function numericId(id: string): number {
  let hash = 7;

  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }

  return hash || 1;
}

function addMinutesToTime(time: string, minutes: number): string {
  const [hours, mins] = time.slice(0, 5).split(":").map(Number);
  const total = (hours * 60 + mins + minutes) % 1440;

  const newHours = Math.floor(total / 60);
  const newMinutes = total % 60;

  return `${String(newHours).padStart(2, "0")}:${String(newMinutes).padStart(2, "0")}`;
}

function mapRecord(row: {
  id: string;
  study_date: string;
  subject: string;
  duration_minutes: number | null;
  questions_done: number;
  questions_correct: number;
}): StudyRecord {
  return {
    id: numericId(row.id),
    date: row.study_date,
    subject: row.subject,
    minutes: row.duration_minutes ?? 0,
    correct: row.questions_correct ?? 0,
    incorrect: Math.max(
      0,
      (row.questions_done ?? 0) - (row.questions_correct ?? 0)
    ),
  };
}

function mapEssay(row: {
  id: string;
  theme: string;
  essay_date: string | null;
  grade: number | null;
  essay_text: string | null;
}): Essay {
  return {
    id: numericId(row.id),
