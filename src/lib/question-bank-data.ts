import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type BankQuestion = Tables<"question_bank">;
export type QuestionAttempt = Tables<"question_attempts"> & {
  question_bank: Pick<BankQuestion, "subject" | "topic" | "statement"> | null;
};
export type AnswerResult = {
  is_correct: boolean;
  correct_option: string;
  explanation: string;
};

// Page through the API limit rather than silently truncating the bank or history.
export async function loadActiveQuestions(): Promise<BankQuestion[]> {
  const questions: BankQuestion[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await supabase.from("question_bank").select("*")
      .eq("is_active", true).order("id").range(offset, offset + 499);
    if (error) throw error;
    questions.push(...(data ?? []));
    if (!data || data.length < 500) return questions;
  }
}

export async function loadQuestionAttempts(userId: string): Promise<QuestionAttempt[]> {
  const attempts: QuestionAttempt[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await supabase.from("question_attempts")
      .select("*, question_bank(subject, topic, statement)").eq("user_id", userId)
      .order("answered_at", { ascending: false }).order("id").range(offset, offset + 499);
    if (error) throw error;
    attempts.push(...(data ?? []));
    if (!data || data.length < 500) return attempts;
  }
}

export async function submitQuestionAnswer(questionId: string, selectedOption: string): Promise<AnswerResult> {
  const { data, error } = await supabase.rpc("submit_question_answer", {
    p_question_id: questionId,
    p_selected_option: selectedOption,
  });
  if (error) throw error;
  const result = data?.[0];
  if (!result) throw new Error("A correção não foi retornada. Consulte o histórico antes de tentar novamente.");
  return result;
}

export function summarizeAttempts(attempts: QuestionAttempt[]) {
  const correct = attempts.filter((attempt) => attempt.is_correct).length;
  return {
    total: attempts.length,
    correct,
    incorrect: attempts.length - correct,
    accuracy: attempts.length ? Math.round(correct / attempts.length * 100) : 0,
  };
}