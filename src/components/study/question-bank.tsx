import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Check, ChevronLeft, ChevronRight, History, BookOpen, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStudy } from "./study-context";
import { loadActiveQuestions, submitQuestionAnswer, summarizeAttempts, type AnswerResult } from "@/lib/question-bank-data";

const options = ["A", "B", "C", "D", "E"] as const;
const optionKeys = ["option_a", "option_b", "option_c", "option_d", "option_e"] as const;

export function QuestionBank() {
  const { userId, authReady, questionAttempts, questionAttemptsError, refreshQuestionAttempts } = useStudy();
  const [subject, setSubject] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [page, setPage] = useState(0);
  const [historyPage, setHistoryPage] = useState(0);
  const [history, setHistory] = useState(false);
  const [selected, setSelected] = useState("");
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [answerError, setAnswerError] = useState("");
  const bank = useQuery({
    queryKey: ["question-bank", userId],
    queryFn: loadActiveQuestions,
    enabled: authReady && Boolean(userId),
    gcTime: 0,
    retry: 1,
  });
  const questions = bank.data ?? [];
  const subjects = [...new Set(questions.map((question) => question.subject))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const difficulties = [...new Set(questions.map((question) => question.difficulty))].sort();
  const filtered = questions.filter((question) => (!subject || question.subject === subject) && (!difficulty || question.difficulty === difficulty));
  const question = filtered[page];
  const stats = summarizeAttempts(questionAttempts);

  function resetAnswer() {
    setSelected("");
    setResult(null);
    setAnswerError("");
  }

  async function answer() {
    if (!question || !selected || saving || result) return;
    setSaving(true);
    setAnswerError("");
    try {
      const correction = await submitQuestionAnswer(question.id, selected);
      setResult(correction);
      // A failed refresh must not allow a second submission of a saved answer.
      await refreshQuestionAttempts().catch(() => {});
    } catch (error) {
      setAnswerError(error instanceof Error ? error.message : "Não foi possível corrigir a resposta. Verifique sua conexão e tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  if (!authReady) return <p role="status">Verificando sua conta…</p>;
  if (!userId) return <div className="py-8"><p className="mb-4 text-muted-foreground">Entre na sua conta para acessar as questões e seu histórico.</p><Button asChild><Link to="/acesso">Acessar minha conta</Link></Button></div>;

  return (
    <div className="space-y-6 min-w-0">
      <div className="stat-grid">
        {[
          ["Questões respondidas", stats.total],
          ["Acertos", stats.correct],
          ["Erros", stats.incorrect],
          ["Aproveitamento", `${stats.accuracy}%`],
        ].map(([label, value]) => <div className="panel stat-card" key={label}><p className="stat-title">{label}</p><p className="stat-value">{value}</p></div>)}
      </div>
      {questionAttemptsError && <div role="alert" className="flex flex-wrap items-center gap-3 text-destructive"><p>{questionAttemptsError}</p><Button variant="outline" onClick={() => void refreshQuestionAttempts().catch(() => {})}><RotateCw size={16} />Atualizar histórico</Button></div>}
      <div className="flex flex-wrap gap-2 border-b border-border pb-4" role="group" aria-label="Visualização de questões">
        <Button variant={!history ? "default" : "outline"} aria-pressed={!history} onClick={() => setHistory(false)}><BookOpen size={16} />Banco de questões</Button>
        <Button variant={history ? "default" : "outline"} aria-pressed={history} onClick={() => setHistory(true)}><History size={16} />Histórico</Button>
      </div>
      {history ? (
        <section aria-label="Histórico de questões respondidas">
          <h2 className="font-semibold text-lg mb-4">Questões respondidas</h2>
          {!questionAttempts.length && <p className="text-muted-foreground">Nenhuma resposta registrada.</p>}
          <ol className="divide-y divide-border">
            {questionAttempts.slice(historyPage * 10, historyPage * 10 + 10).map((attempt) => <li key={attempt.id} className="py-4 space-y-2 break-words">
              <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground"><span>{attempt.question_bank?.subject ?? "Questão indisponível"} · {attempt.question_bank?.topic}</span><time>{new Date(attempt.answered_at).toLocaleString("pt-BR")}</time></div>
              <p className="whitespace-pre-wrap">{attempt.question_bank?.statement ?? "O enunciado não está disponível."}</p>
              <p className={attempt.is_correct ? "text-success" : "text-destructive"}>{attempt.is_correct ? "Acerto" : "Erro"} · Alternativa {attempt.selected_option}</p>
            </li>)}
          </ol>
          {questionAttempts.length > 10 && <div className="flex items-center justify-between gap-3 mt-4"><Button variant="outline" aria-label="Página anterior do histórico" disabled={historyPage === 0} onClick={() => setHistoryPage((value) => value - 1)}><ChevronLeft /></Button><span className="text-xs">Página {historyPage + 1} de {Math.ceil(questionAttempts.length / 10)}</span><Button variant="outline" aria-label="Próxima página do histórico" disabled={(historyPage + 1) * 10 >= questionAttempts.length} onClick={() => setHistoryPage((value) => value + 1)}><ChevronRight /></Button></div>}
        </section>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">Disciplina<select disabled={saving} value={subject} onChange={(event) => { setSubject(event.target.value); setPage(0); resetAnswer(); }}><option value="">Todas as disciplinas</option>{subjects.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
            <label className="field">Dificuldade<select disabled={saving} value={difficulty} onChange={(event) => { setDifficulty(event.target.value); setPage(0); resetAnswer(); }}><option value="">Todas as dificuldades</option>{difficulties.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          </div>
          {bank.isPending && <p role="status">Carregando questões…</p>}
          {bank.isError && <div role="alert" className="space-y-3"><p className="text-destructive">Não foi possível carregar o banco de questões. Confira sua conexão e o acesso da sua conta.</p><Button variant="outline" onClick={() => void bank.refetch()}><RotateCw size={16} />Tentar novamente</Button></div>}
          {bank.isSuccess && !question && <p className="text-muted-foreground">Nenhuma questão encontrada para estes filtros.</p>}
          {question && <section aria-label="Questão atual" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground"><span>{filtered.length} questões · Questão {page + 1}</span><span>{question.board}{question.exam_year ? ` · ${question.exam_year}` : ""}</span></div>
            <div><h2 className="font-semibold text-lg break-words">{question.subject}</h2><p className="text-sm text-muted-foreground mt-1 break-words">{question.topic} · {question.difficulty}</p></div>
            <p className="whitespace-pre-wrap break-words leading-relaxed">{question.statement}</p>
            <fieldset disabled={saving || Boolean(result)} className="space-y-3"><legend className="sr-only">Alternativas</legend>
              {options.map((option, index) => {
                const key = optionKeys[index];
                if (!key) return null;
                const correct = result?.correct_option.toUpperCase() === option;
                const incorrect = Boolean(result) && selected === option && !correct;
                return <label key={option} className={`flex items-start gap-3 border rounded-md p-4 cursor-pointer ${correct ? "border-success bg-success-soft" : incorrect ? "border-destructive" : selected === option ? "border-primary bg-secondary" : "border-border bg-card"}`}>
                  <input className="mt-1 shrink-0 accent-primary" type="radio" name={`answer-${question.id}`} value={option} checked={selected === option} onChange={() => setSelected(option)} />
                  <span className="font-semibold shrink-0">{option}.</span><span className="whitespace-pre-wrap break-words min-w-0">{question[key]}</span>{correct && <Check className="text-success shrink-0 ml-auto" size={18} />}
                </label>;
              })}
            </fieldset>
            {answerError && <p role="alert" className="text-destructive break-words">{answerError}</p>}
            {!result && <Button disabled={!selected || saving} onClick={() => void answer()}><Check size={16} />{saving ? "Corrigindo…" : "Responder"}</Button>}
            {result && <div role="status" className="border-l-4 border-gold pl-4 space-y-2"><h3 className={`font-semibold ${result.is_correct ? "text-success" : "text-destructive"}`}>{result.is_correct ? "Resposta correta!" : "Resposta incorreta."} Alternativa correta: {result.correct_option.toUpperCase()}</h3><p className="whitespace-pre-wrap break-words leading-relaxed">{result.explanation}</p></div>}
            <div className="flex justify-between gap-3 pt-4 border-t border-border"><Button variant="outline" disabled={page === 0 || saving} onClick={() => { setPage((value) => value - 1); resetAnswer(); }}><ChevronLeft size={16} />Anterior</Button><Button variant="outline" disabled={page + 1 >= filtered.length || saving} onClick={() => { setPage((value) => value + 1); resetAnswer(); }}>Próxima<ChevronRight size={16} /></Button></div>
          </section>}
        </>
      )}
    </div>
  );
}