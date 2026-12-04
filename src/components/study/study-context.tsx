
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import type { StudyRecord } from "@/lib/study-data";
import { loadQuestionAttempts, type QuestionAttempt } from "@/lib/question-bank-data";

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
  userId: string | null;
  authReady: boolean;
  questionAttempts: QuestionAttempt[];
  questionAttemptsError: string;
  refreshQuestionAttempts: () => Promise<void>;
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
  const [hours = 0, mins = 0] = time.slice(0, 5).split(":").map(Number);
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
    theme: row.theme,
    date: row.essay_date ?? "",
    score: row.grade ?? 0,
    text: row.essay_text ?? "",
  };
}

function mapSession(row: {
  id: string;
  weekday: number;
  subject: string;
  start_time: string | null;
  duration_minutes: number | null;
  done: boolean | null;
}): Session {
  const start = row.start_time?.slice(0, 5) ?? "08:00";
  const duration = row.duration_minutes ?? 60;

  return {
    id: numericId(row.id),
    databaseId: row.id,
    day: row.weekday,
    subject: row.subject,
    time: `${start} – ${addMinutesToTime(start, duration)}`,
    done: row.done ?? false,
  };
}

function showSaveError(description: string, error: unknown) {
  console.error(`Erro ao salvar ${description}:`, error);

  if (typeof window !== "undefined") {
    window.alert(
      `Não foi possível salvar ${description}. Confira sua conexão e tente novamente.`
    );
  }
}

export function StudyProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [questionAttempts, setQuestionAttempts] = useState<QuestionAttempt[]>([]);
  const [questionAttemptsError, setQuestionAttemptsError] = useState("");
  const currentUserId = useRef(userId);
  currentUserId.current = userId;

  const refreshQuestionAttempts = useCallback(async () => {
    if (!userId) return;
    try {
      const attempts = await loadQuestionAttempts(userId);
      if (currentUserId.current !== userId) return;
      setQuestionAttempts(attempts);
      setQuestionAttemptsError("");
    } catch (error) {
      if (currentUserId.current !== userId) return;
      setQuestionAttemptsError("Não foi possível atualizar o histórico de questões.");
      throw error;
    }
  }, [userId]);

  useEffect(() => {
    setQuestionAttempts([]);
    setQuestionAttemptsError("");
    if (authReady && userId) {
      void refreshQuestionAttempts().catch(() => {});
    }
  }, [authReady, userId, refreshQuestionAttempts]);

  const [records, setRecords] = useState<StudyRecord[]>([]);
  const [essays, setEssays] = useState<Essay[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);

  const [dailyGoal, setDailyGoal] = useState(3);
  const [weeklyGoal, setWeeklyGoal] = useState(18);

  // Identifica o usuário autenticado.
  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setUserId(session?.user.id ?? null);
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;

        if (error) {
          console.error("Erro ao verificar sessão:", error);
        }

        setUserId(data.session?.user.id ?? null);
        setAuthReady(true);
      })
      .catch((error) => {
        if (!active) return;

        console.error("Erro ao carregar sessão:", error);
        setAuthReady(true);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Carrega somente os dados do usuário conectado.
  useEffect(() => {
    if (!authReady) return;

    if (!userId) {
      setRecords([]);
      setEssays([]);
      setSessions([]);
      setDailyGoal(3);
      setWeeklyGoal(18);
      return;
    }

    let active = true;

    setRecords([]);
    setEssays([]);
    setSessions([]);

    async function loadData() {
      if (!userId) return;

      const [
        recordsResult,
        essaysResult,
        sessionsResult,
        goalsResult,
      ] = await Promise.all([
        supabase
          .from("study_records")
          .select("*")
          .eq("user_id", userId)
          .order("study_date", { ascending: false }),

        supabase
          .from("essays")
          .select("*")
          .eq("user_id", userId)
          .order("essay_date", { ascending: false }),

        supabase
          .from("study_schedule")
          .select("*")
          .eq("user_id", userId)
          .order("weekday", { ascending: true }),

        supabase
          .from("study_goals")
          .select("*")
          .eq("user_id", userId)
          .order("updated_at", { ascending: false })
          .limit(1),
      ]);

      if (!active) return;

      if (recordsResult.error) {
        console.error("Erro ao carregar registros:", recordsResult.error);
      }

      if (essaysResult.error) {
        console.error("Erro ao carregar redações:", essaysResult.error);
      }

      if (sessionsResult.error) {
        console.error("Erro ao carregar cronograma:", sessionsResult.error);
      }

      if (goalsResult.error) {
        console.error("Erro ao carregar metas:", goalsResult.error);
      }

      setRecords((recordsResult.data ?? []).map(mapRecord));
      setEssays((essaysResult.data ?? []).map(mapEssay));
      setSessions((sessionsResult.data ?? []).map(mapSession));

      const goal = goalsResult.data?.[0];

      setDailyGoal(goal?.daily_hours ?? 3);
      setWeeklyGoal(goal?.weekly_hours ?? 18);
    }

    loadData().catch((error) => {
      console.error("Erro ao carregar dados:", error);
    });

    return () => {
      active = false;
    };
  }, [authReady, userId]);

  async function addRecord(record: Omit<StudyRecord, "id">) {
    if (!userId) {
      showSaveError("o registro de estudos", "Usuário não autenticado");
      return;
    }

    const questionsDone = record.correct + record.incorrect;

    const { data, error } = await supabase
      .from("study_records")
      .insert({
        user_id: userId,
        study_date: record.date,
        subject: record.subject,
        duration_minutes: record.minutes,
        questions_done: questionsDone,
        questions_correct: record.correct,
      })
      .select("*")
      .single();

    if (error || !data) {
      showSaveError("o registro de estudos", error);
      return;
    }

    setRecords((previous) => [mapRecord(data), ...previous]);
  }

  async function deleteRecord(recordId: number) {
    if (!userId) {
      throw new Error("Usuário não autenticado");
    }

    // A tela usa um ID numérico derivado do UUID do banco.
    // Localizamos o UUID real para excluir o registro correto.
    const { data: rows, error: searchError } = await supabase
      .from("study_records")
      .select("id")
      .eq("user_id", userId);

    if (searchError) {
      throw searchError;
    }

    const row = (rows ?? []).find((item) => numericId(item.id) === recordId);

    if (!row) {
      throw new Error("Registro não encontrado.");
    }

    const { error } = await supabase
      .from("study_records")
      .delete()
      .eq("id", row.id)
      .eq("user_id", userId);

    if (error) {
      throw error;
    }

    setRecords((previous) => previous.filter((item) => item.id !== recordId));
  }

  async function addEssay(essay: Omit<Essay, "id">) {
    if (!userId) {
      showSaveError("a redação", "Usuário não autenticado");
      return;
    }

    const { data, error } = await supabase
      .from("essays")
      .insert({
        user_id: userId,
        theme: essay.theme,
        essay_date: essay.date || new Date().toISOString().slice(0, 10),
        grade: essay.score,
        essay_text: essay.text,
      })
      .select("*")
      .single();

    if (error || !data) {
      showSaveError("a redação", error);
      return;
    }

    setEssays((previous) => [mapEssay(data), ...previous]);
  }

  async function addSession(
    session: Omit<Session, "id" | "databaseId" | "done">
  ) {
    if (!userId) {
      showSaveError("a sessão do cronograma", "Usuário não autenticado");
      return;
    }

    const times = session.time.match(/\d{1,2}:\d{2}/g) ?? [];
    const start = times[0] ?? "08:00";

    let duration = 60;

    if (times[0] && times[1]) {
      const [startHour = 0, startMinute = 0] = times[0].split(":").map(Number);
      const [endHour = 0, endMinute = 0] = times[1].split(":").map(Number);

      duration =
        endHour * 60 +
        endMinute -
        (startHour * 60 + startMinute);

      if (duration <= 0) duration += 1440;
    }

    const { data, error } = await supabase
      .from("study_schedule")
      .insert({
        user_id: userId,
        weekday: session.day,
        subject: session.subject,
        start_time: start,
        duration_minutes: duration,
        done: false,
      })
      .select("*")
      .single();

    if (error || !data) {
      showSaveError("a sessão do cronograma", error);
      return;
    }

    setSessions((previous) => [...previous, mapSession(data)]);
  }

  // Atualiza a conclusão no Supabase e na tela.
  async function toggleSession(id: number) {
    const currentUserId = userId;

    if (!currentUserId) {
      showSaveError("a conclusão do estudo", "Usuário não autenticado");
      return;
    }

    const session = sessions.find((item) => item.id === id);

    if (!session) return;

    const nextDone = !session.done;

    const { error } = await supabase
      .from("study_schedule")
      .update({ done: nextDone })
      .eq("id", session.databaseId)
      .eq("user_id", currentUserId);

    if (error) {
      showSaveError("a conclusão do estudo", error);
      return;
    }

    setSessions((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, done: nextDone } : item
      )
    );
  }

  function setGoals(daily: number, weekly: number) {
    setDailyGoal(daily);
    setWeeklyGoal(weekly);

    if (!userId) return;

    async function saveGoals() {
      if (!userId) return;

      const { data: existing, error: searchError } = await supabase
        .from("study_goals")
        .select("id")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (searchError) {
        showSaveError("as metas", searchError);
        return;
      }

      const values = {
        daily_hours: daily,
        weekly_hours: weekly,
        updated_at: new Date().toISOString(),
      };

      if (existing) {
        const { error } = await supabase
          .from("study_goals")
          .update(values)
          .eq("id", existing.id)
          .eq("user_id", userId);

        if (error) showSaveError("as metas", error);
      } else {
        const { error } = await supabase
          .from("study_goals")
          .insert({
            user_id: userId,
            ...values,
          });

        if (error) showSaveError("as metas", error);
      }
    }

    saveGoals().catch((error) => showSaveError("as metas", error));
  }

  return (
    <StudyContext.Provider
      value={{
        userId,
        authReady,
        questionAttempts,
        questionAttemptsError,
        refreshQuestionAttempts,
        records,
        addRecord,
        deleteRecord,
        essays,
        addEssay,
        sessions,
        toggleSession,
        addSession,
        dailyGoal,
        weeklyGoal,
        setGoals,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const context = useContext(StudyContext);

  if (!context) {
    throw new Error("StudyProvider ausente");
  }

  return context;
}
