import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  LayoutDashboard,
  CalendarDays,
  Clock3,
  CircleHelp,
  Target,
  FilePenLine,
  ChartNoAxesCombined,
  Shield,
  ArrowUpRight,
  Plus,
  ChevronRight,
  Check,
  CheckCheck,
  Menu,
  X,
  LogIn,
  BookOpen,
  Flame,
  Trophy,
  ArrowRight,
  Settings2,
  LockKeyhole,
  CircleCheck,
  CircleX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useStudy } from "./study-context";
import { subjects, summarize, formatHours } from "@/lib/study-data";
export type View =
  "dashboard" | "schedule" | "records" | "questions" | "goals" | "essays" | "performance" | "login";
const navigation = [
  { view: "dashboard", to: "/", label: "Visão geral", icon: LayoutDashboard },
  { view: "schedule", to: "/cronograma", label: "Cronograma", icon: CalendarDays },
  { view: "records", to: "/registros", label: "Registro de estudos", icon: Clock3 },
  { view: "questions", to: "/questoes", label: "Questões", icon: CircleHelp },
  { view: "goals", to: "/metas", label: "Minhas metas", icon: Target },
  { view: "essays", to: "/redacoes", label: "Redações", icon: FilePenLine },
  { view: "performance", to: "/desempenho", label: "Desempenho", icon: ChartNoAxesCombined },
] as const;
const titles: Record<View, string> = {
  dashboard: "Seu próximo passo começa aqui.",
  schedule: "Cronograma de estudos",
  records: "Registro de estudos",
  questions: "Seu banco de questões",
  goals: "Minhas metas",
  essays: "Redações",
  performance: "Sua evolução, em números",
  login: "Acesse sua conta",
};
const descriptions: Record<View, string> = {
  dashboard: "Cada hora de dedicação aproxima você da sua aprovação.",
  schedule: "Uma semana organizada. Um objetivo cada vez mais próximo.",
  records: "Todo esforço conta. Acompanhe sua dedicação diária.",
  questions: "Identifique seus acertos e transforme erros em aprendizado.",
  goals: "Pequenos compromissos hoje. Grandes conquistas amanhã.",
  essays: "Pratique sua escrita e acompanhe cada nova conquista.",
  performance: "Veja onde você avançou e onde pode ir além.",
  login: "Seu espaço de preparação para o concurso da PMPE.",
};
function Progress({ value, max, gold = false }: { value: number; max: number; gold?: boolean }) {
  return (
    <div className={`progress-track ${gold ? "gold-progress" : ""}`}>
      <progress
        value={Math.min(value, max)}
        max={max}
        aria-label={`${Math.round((value / max) * 100)}% da meta`}
      />
    </div>
  );
}
export function StudyApp({ view }: { view: View }) {
  const study = useStudy();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modal, setModal] = useState<"record" | "essay" | "goal" | "session" | null>(null);
  const [selectedEssay, setSelectedEssay] = useState<number | null>(null);
  const [filter, setFilter] = useState("Todas as disciplinas");
  const stats = summarize(study.records);
  const daily = summarize(study.records.filter((r) => r.date === "2026-12-01"));
  const weekly = summarize(
    study.records.filter((r) => r.date >= "2026-11-30" && r.date <= "2026-12-06"),
  );
  const streak = (() => {
    let n = 0;
    for (let d = 1; d >= -29; d--) {
      const date = new Date(Date.UTC(2026, 11, d)).toISOString().slice(0, 10);
      if (!study.records.some((r) => r.date === date)) break;
      n++;
    }
    return n;
  })();
  const currentEssay = study.essays.find((e) => e.id === selectedEssay);
  const action =
    view === "essays"
      ? "essay"
      : view === "goals"
        ? "goal"
        : view === "schedule"
          ? "session"
          : "record";
  const actionLabel = {
    essay: "Nova redação",
    goal: "Editar metas",
    session: "Adicionar estudo",
    record: "Registrar estudo",
  }[action];
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const str = (key: string) => String(data.get(key) ?? "");
    const num = (key: string) => Number(data.get(key));
    if (modal === "record")
      study.addRecord({
        date: str("date"),
        subject: str("subject"),
        minutes: num("minutes"),
        correct: num("correct"),
        incorrect: num("incorrect"),
      });
    if (modal === "essay")
      study.addEssay({
        theme: str("theme"),
        date: str("date"),
        score: num("score"),
        text: str("text"),
      });
    if (modal === "goal") study.setGoals(num("daily"), num("weekly"));
    if (modal === "session")
      study.addSession({
        day: num("day"),
        subject: str("subject"),
        time: `${str("start")} – ${str("end")}`,
      });
    setModal(null);
  }
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
          <Shield className="brand-shield" strokeWidth={1.4} />
          <div>
            <div className="brand-name">
              Central de
              <br />
              Estudos
            </div>
            <div className="brand-sub">PREPARAÇÃO PMPE</div>
          </div>
        </Link>
        <div className="nav-label">SUA PREPARAÇÃO</div>
        <nav className="side-nav" aria-label="Navegação principal">
          {navigation.map((item) => (
            <Link
              key={item.view}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`nav-link ${view === item.view ? "active" : ""}`}
            >
              <item.icon size={18} strokeWidth={1.7} />
              {item.label}
              {view === item.view && <ChevronRight size={14} className="ml-auto" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="focus-note">
            <div className="flex items-center gap-2 text-gold text-xs font-semibold">
              <Shield size={16} /> Uma missão. Sua aprovação.
            </div>
            <p>
              Disciplina para estudar.
              <br />
              Coragem para conquistar.
            </p>
          </div>
          <div className="profile">
            <div className="avatar">CE</div>
            <div className="flex-1">
              <div className="text-xs font-semibold">Estudante PMPE</div>
              <div className="text-[10px] text-sidebar-muted mt-1">Conta de demonstração</div>
            </div>
            <Button variant="ghost" size="icon" asChild title="Acessar conta">
              <Link to="/acesso">
                <LogIn size={17} />
              </Link>
            </Button>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X /> : <Menu />}
            </Button>
            <div className="topbar-label">
              Central de Estudos <span className="mx-2 text-border">/</span>{" "}
              <span className="text-foreground font-medium">
                {navigation.find((n) => n.view === view)?.label ?? "Acesso"}
              </span>
            </div>
            <span className="mobile-menu font-semibold text-xs">Central de Estudos | PMPE</span>
          </div>
          <div className="topbar-actions">
            <span className="demo-tag">Demonstração</span>
            <CalendarDays className="text-muted-foreground hidden sm:block" size={16} />
            <span className="text-xs text-muted-foreground hidden sm:block">
              Terça-feira, 01 dez 2026
            </span>
            <Link to="/acesso" title="Acessar conta" className="avatar">
              CE
            </Link>
          </div>
        </header>
        <main className="main-content">
          <div className="page-heading">
            <div>
              {view === "dashboard" && <div className="eyebrow">FOCO NA MISSÃO, ESTUDANTE</div>}
              <h1>{titles[view]}</h1>
              <p>{descriptions[view]}</p>
            </div>
            {view !== "login" && (
              <Button onClick={() => setModal(action)}>
                <Plus />
                {actionLabel}
              </Button>
            )}
          </div>
          {view === "dashboard" && (
            <div className="motivation">
              <Flame className="text-gold shrink-0" size={23} />
              <div>
                <strong className="text-[13px] font-semibold">
                  Constância é o que transforma dedicação em resultado.
                </strong>
                <p>Você está construindo seu futuro, um dia de estudo por vez. Continue firme!</p>
              </div>
              <span className="ml-auto text-gold hidden lg:block">
                <ArrowUpRight size={22} />
              </span>
            </div>
          )}
          {(view === "dashboard" || view === "performance" || view === "questions") && (
            <div className="stat-grid">
              {[
                {
                  label: "Horas estudadas",
                  value: formatHours(stats.hours),
                  icon: Clock3,
                  caption: "No período registrado",
                  theme: "",
                },
                {
                  label: "Questões resolvidas",
                  value: stats.questions.toString(),
                  icon: CircleHelp,
                  caption: `${stats.correct} corretas · ${stats.incorrect} incorretas`,
                  theme: "gold",
                },
                {
                  label: "Aproveitamento",
                  value: `${stats.accuracy}%`,
                  icon: Target,
                  caption: "Percentual de questões corretas",
                  theme: "green",
                },
                {
                  label: "Dias de constância",
                  value: `${streak} dias`,
                  icon: Flame,
                  caption: "Sequência atual de estudos",
                  theme: "gold",
                },
              ].map((s) => (
                <div key={s.label} className="panel stat-card">
                  <div className="stat-title">
                    <span>{s.label}</span>
                    <span className={`stat-icon ${s.theme}`}>
                      <s.icon size={17} />
                    </span>
                  </div>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-caption">
                    <ArrowUpRight size={13} className="text-success" />
                    {s.caption}
                  </div>
                </div>
              ))}
            </div>
          )}
          {view === "dashboard" && (
            <>
              <div className="dashboard-grid">
                <Evolution />
                <Goals daily={daily.hours} weekly={weekly.hours} onEdit={() => setModal("goal")} />
              </div>
              <div className="dashboard-grid">
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Seu cronograma de hoje</h2>
                      <p>Terça-feira, 01 de dezembro</p>
                    </div>
                    <Button variant="link" size="sm" asChild>
                      <Link to="/cronograma">
                        Ver semana <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                  <div className="panel-body pt-2">
                    {study.sessions
                      .filter((s) => s.day === 1)
                      .map((s, i) => (
                        <div className="schedule-item" key={s.id}>
                          <div
                            className={`schedule-marker ${i === 0 ? "" : i === 1 ? "gold" : "green"}`}
                          />
                          <div className="flex-1">
                            <h3>{s.subject}</h3>
                            <p>
                              <Clock3 size={11} />
                              {s.time}
                            </p>
                          </div>
                          <span className={`status ${s.done ? "done" : ""}`}>
                            {s.done ? "Concluído" : "Pendente"}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`${s.done ? "Desmarcar" : "Concluir"} ${s.subject}`}
                            onClick={() => study.toggleSession(s.id)}
                          >
                            <CircleCheck
                              className={s.done ? "text-success" : "text-muted-foreground"}
                            />
                          </Button>
                        </div>
                      ))}
                  </div>
                </section>
                <SubjectPerformance />
              </div>
              <RecordsTable compact />
            </>
          )}
          {view === "records" && (
            <>
              <div className="flex items-center gap-3 mb-5 text-muted-foreground text-xs">
                <BookOpen size={16} />
                {study.records.length} sessões registradas · {formatHours(stats.hours)} de dedicação
              </div>
              <RecordsTable />
            </>
          )}
          {view === "schedule" && (
            <>
              <div className="flex items-center justify-between mb-5 text-xs">
                <span className="font-semibold">30 de novembro – 06 de dezembro de 2026</span>
                <span className="text-muted-foreground">Semana 49</span>
              </div>
              <div className="week-grid">
                {["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"].map(
                  (day, i) => (
                    <section key={day} className="week-day">
                      <h2 className={`day-heading ${i === 1 ? "today" : ""}`}>
                        {day}
                        <span>{i === 0 ? "30 nov" : `0${i} dez`}</span>
                      </h2>
                      {study.sessions
                        .filter((s) => s.day === i)
                        .map((s) => (
                          <div className="panel week-session" key={s.id}>
                            <h3>{s.subject}</h3>
                            <p>{s.time}</p>
                            <Button
                              variant={s.done ? "secondary" : "outline"}
                              size="sm"
                              className="w-full text-[10px] px-1"
                              onClick={() => study.toggleSession(s.id)}
                            >
                              {s.done ? <CheckCheck /> : <Check />}
                              {s.done ? "Concluído" : "Concluir"}
                            </Button>
                          </div>
                        ))}
                      {!study.sessions.some((s) => s.day === i) && (
                        <div className="empty-day">Dia livre</div>
                      )}
                    </section>
                  ),
                )}
              </div>
            </>
          )}
          {view === "questions" && (
            <>
              <div className="dashboard-grid">
                <SubjectPerformance />
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Acertos e erros</h2>
                      <p>Todos os registros de questões</p>
                    </div>
                  </div>
                  <div className="panel-body">
                    <div className="flex justify-center my-3">
                      <svg
                        width="160"
                        height="160"
                        viewBox="0 0 160 160"
                        role="img"
                        aria-label={`${stats.accuracy}% de acertos`}
                      >
                        <circle
                          cx="80"
                          cy="80"
                          r="65"
                          fill="none"
                          stroke="var(--muted)"
                          strokeWidth="16"
                        />
                        <circle
                          cx="80"
                          cy="80"
                          r="65"
                          fill="none"
                          stroke="var(--success)"
                          strokeWidth="16"
                          strokeDasharray={`${(stats.accuracy / 100) * 408.4} 408.4`}
                          transform="rotate(-90 80 80)"
                          strokeLinecap="round"
                        />
                        <text
                          x="80"
                          y="80"
                          textAnchor="middle"
                          fill="var(--foreground)"
                          fontSize="29"
                          fontWeight="700"
                        >
                          {stats.accuracy}%
                        </text>
                        <text x="80" y="101" textAnchor="middle" className="chart-label">
                          de acertos
                        </text>
                      </svg>
                    </div>
                    <div className="flex justify-around text-xs">
                      <span className="flex items-center gap-2 text-success">
                        <CircleCheck size={15} />
                        {stats.correct} corretas
                      </span>
                      <span className="flex items-center gap-2 text-destructive">
                        <CircleX size={15} />
                        {stats.incorrect} incorretas
                      </span>
                    </div>
                  </div>
                </section>
              </div>
              <div className="mb-5 max-w-xs">
                <label className="field">
                  Disciplina
                  <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option>Todas as disciplinas</option>
                    {subjects.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
              <RecordsTable filter={filter} />
            </>
          )}
          {view === "goals" && (
            <div className="dashboard-grid">
              <Goals daily={daily.hours} weekly={weekly.hours} onEdit={() => setModal("goal")} />
              <section className="panel">
                <div className="panel-heading">
                  <h2>Seu compromisso com a aprovação</h2>
                  <Trophy size={20} className="text-gold" />
                </div>
                <div className="panel-body">
                  <div className="text-4xl font-display font-bold mb-3">
                    {streak} <span className="text-lg">dias consecutivos</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-6">
                    A cada novo registro, sua dedicação ganha forma. Mantenha o ritmo e ajuste suas
                    metas à sua rotina.
                  </p>
                  <div className="flex gap-3 mt-7">
                    {["Q", "S", "S", "D", "S", "T"].map((d, i) => (
                      <div key={i} className="flex-1 text-center">
                        <div className="bg-success-soft text-success rounded-md flex justify-center py-3">
                          <Check size={17} />
                        </div>
                        <span className="text-[10px] text-muted-foreground block mt-2">{d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}
          {view === "essays" && (
            <>
              <div className="motivation">
                <FilePenLine className="text-gold shrink-0" size={22} />
                <div>
                  <strong className="text-xs">Tema sugerido para sua próxima redação</strong>
                  <p>A importância dos direitos humanos na atuação policial</p>
                </div>
              </div>
              <div className="essay-grid">
                {study.essays.map((e) => (
                  <article key={e.id} className="panel essay-card">
                    <div className="flex items-center justify-between">
                      <span className="status">
                        {new Date(`${e.date}T12:00:00`).toLocaleDateString("pt-BR")}
                      </span>
                      <span className="text-success font-semibold text-sm">
                        Nota {e.score.toLocaleString("pt-BR")}{" "}
                        <span className="text-muted-foreground font-normal">/ 10</span>
                      </span>
                    </div>
                    <h2>{e.theme}</h2>
                    <p className="line-clamp-2">{e.text}</p>
                    <Button
                      variant="link"
                      className="p-0 mt-4"
                      onClick={() => setSelectedEssay(e.id)}
                    >
                      Ver redação <ArrowRight />
                    </Button>
                  </article>
                ))}
              </div>
            </>
          )}
          {view === "performance" && (
            <>
              <div className="dashboard-grid">
                <Evolution />
                <SubjectPerformance />
              </div>
              <RecordsTable />
            </>
          )}
          {view === "login" && (
            <div className="login-area">
              <section className="panel">
                <Shield className="text-gold mb-5" size={38} strokeWidth={1.4} />
                <h2>Bem-vindo de volta.</h2>
                <p>Entre para continuar sua preparação.</p>
                <form className="flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
                  <label className="field">
                    E-mail
                    <input type="email" placeholder="seuemail@exemplo.com" autoComplete="email" />
                  </label>
                  <label className="field">
                    Senha
                    <input
                      type="password"
                      placeholder="Sua senha"
                      autoComplete="current-password"
                    />
                  </label>
                  <Button disabled>
                    <LockKeyhole />
                    Entrar
                  </Button>
                </form>
                <div className="connection-note">
                  <strong>Acesso ainda não disponível</strong>
                  <br />
                  As contas independentes serão habilitadas após a conexão com o serviço existente.
                  Nenhum dado de acesso é enviado nesta etapa.
                </div>
                <Button variant="link" className="w-full mt-4" asChild>
                  <Link to="/">
                    Voltar ao painel de demonstração <ArrowRight />
                  </Link>
                </Button>
              </section>
            </div>
          )}
          <footer className="footer">
            <span>© 2026 Central de Estudos | PMPE</span>
            <span>Dados ilustrativos · Alterações temporárias nesta demonstração</span>
            <span className="flex items-center gap-1">
              <Shield size={11} /> Foco. Disciplina. Aprovação.
            </span>
          </footer>
        </main>
      </div>
      <Dialog
        open={modal !== null}
        onOpenChange={(open) => {
          if (!open) setModal(null);
        }}
      >
        <DialogContent>
          <DialogTitle>
            {modal
              ? {
                  record: "Registrar estudo",
                  essay: "Nova redação",
                  goal: "Editar metas",
                  session: "Adicionar estudo",
                }[modal]
              : ""}
          </DialogTitle>
          <DialogDescription>
            Os dados desta demonstração são temporários e não são enviados a nenhum serviço.
          </DialogDescription>
          <form onSubmit={save} className="form-grid">
            {(modal === "record" || modal === "session") && (
              <label className="field full">
                Disciplina
                <select name="subject" required>
                  {subjects.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            )}
            {(modal === "record" || modal === "essay") && (
              <label className="field">
                Data
                <input type="date" name="date" defaultValue="2026-12-01" required />
              </label>
            )}
            {modal === "record" && (
              <>
                <label className="field">
                  Tempo estudado (minutos)
                  <input
                    name="minutes"
                    type="number"
                    min="1"
                    max="1440"
                    required
                    placeholder="60"
                  />
                </label>
                <label className="field">
                  Questões corretas
                  <input name="correct" type="number" min="0" required defaultValue="0" />
                </label>
                <label className="field">
                  Questões incorretas
                  <input name="incorrect" type="number" min="0" required defaultValue="0" />
                </label>
              </>
            )}
            {modal === "essay" && (
              <>
                <label className="field">
                  Nota (0 a 10)
                  <input name="score" type="number" min="0" max="10" step="0.1" required />
                </label>
                <label className="field full">
                  Tema
                  <input name="theme" required maxLength={180} />
                </label>
                <label className="field full">
                  Texto da redação
                  <textarea name="text" required />
                </label>
              </>
            )}
            {modal === "goal" && (
              <>
                <label className="field">
                  Meta diária (horas)
                  <input
                    name="daily"
                    type="number"
                    min="0.5"
                    max="24"
                    step="0.5"
                    defaultValue={study.dailyGoal}
                    required
                  />
                </label>
                <label className="field">
                  Meta semanal (horas)
                  <input
                    name="weekly"
                    type="number"
                    min="0.5"
                    max="168"
                    step="0.5"
                    defaultValue={study.weeklyGoal}
                    required
                  />
                </label>
              </>
            )}
            {modal === "session" && (
              <>
                <label className="field full">
                  Dia da semana
                  <select name="day">
                    {["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"].map(
                      (d, i) => (
                        <option value={i} key={d}>
                          {d}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <label className="field">
                  Início
                  <input name="start" type="time" required />
                </label>
                <label className="field">
                  Fim
                  <input name="end" type="time" required />
                </label>
              </>
            )}
            <div className="field full flex-row justify-end mt-3">
              <Button type="button" variant="outline" onClick={() => setModal(null)}>
                Cancelar
              </Button>
              <Button type="submit">
                <Check />
                Salvar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={currentEssay !== undefined}
        onOpenChange={(open) => {
          if (!open) setSelectedEssay(null);
        }}
      >
        <DialogContent>
          <DialogTitle>{currentEssay?.theme}</DialogTitle>
          <DialogDescription>
            Nota: {currentEssay?.score.toLocaleString("pt-BR")} / 10
          </DialogDescription>
          <p className="text-sm leading-7 whitespace-pre-wrap max-h-96 overflow-auto">
            {currentEssay?.text}
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
function Goals({ daily, weekly, onEdit }: { daily: number; weekly: number; onEdit: () => void }) {
  const study = useStudy();
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Suas metas</h2>
          <p>Um passo de cada vez, sempre em frente.</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          title="Editar metas"
          aria-label="Editar metas"
          onClick={onEdit}
        >
          <Settings2 className="text-muted-foreground" />
        </Button>
      </div>
      <div className="panel-body">
        <div className="goal-row">
          <div className="goal-label">
            <span className="flex items-center gap-2">
              <Target size={15} className="text-info" />
              Meta diária
            </span>
            <strong className="text-xs">
              {formatHours(daily)}{" "}
              <span className="text-muted-foreground font-normal">/ {study.dailyGoal}h</span>
            </strong>
          </div>
          <Progress value={daily} max={study.dailyGoal} />
          <div className="goal-caption">
            <span>
              {daily >= study.dailyGoal
                ? "Meta concluída!"
                : `Faltam ${formatHours(study.dailyGoal - daily)} para sua meta`}
            </span>
            <span>{Math.round((daily / study.dailyGoal) * 100)}%</span>
          </div>
        </div>
        <div className="goal-row">
          <div className="goal-label">
            <span className="flex items-center gap-2">
              <CalendarDays size={15} className="text-gold" />
              Meta semanal
            </span>
            <strong className="text-xs">
              {formatHours(weekly)}{" "}
              <span className="text-muted-foreground font-normal">/ {study.weeklyGoal}h</span>
            </strong>
          </div>
          <Progress value={weekly} max={study.weeklyGoal} gold />
          <div className="goal-caption">
            <span>30 nov – 06 dez</span>
            <span>{Math.round((weekly / study.weeklyGoal) * 100)}%</span>
          </div>
        </div>
        <div className="goal-footer">
          <Trophy size={15} />
          Cada sessão é uma conquista. Continue!
        </div>
      </div>
    </section>
  );
}
function SubjectPerformance() {
  const { records } = useStudy();
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Desempenho por disciplina</h2>
          <p>Aproveitamento nas questões resolvidas</p>
        </div>
        <ChartNoAxesCombined size={18} className="text-muted-foreground" />
      </div>
      <div className="panel-body">
        {subjects.map((s, i) => {
          const stats = summarize(records.filter((r) => r.subject === s));
          return (
            <div key={s} className="subject-item">
              <div className="subject-label">
                <span>{s}</span>
                <strong className={i === 1 ? "text-gold" : ""}>{stats.accuracy}%</strong>
              </div>
              <Progress value={stats.accuracy} max={100} gold={i === 1} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
function Evolution() {
  const { records } = useStudy();
  const [period, setPeriod] = useState(7);
  const values = Array.from({ length: period }, (_, i) => {
    const date = new Date(Date.UTC(2026, 11, 2 - period + i));
    const key = date.toISOString().slice(0, 10);
    return {
      hours: summarize(records.filter((r) => r.date === key)).hours,
      label: `${date.getUTCDate().toString().padStart(2, "0")}/${(date.getUTCMonth() + 1).toString().padStart(2, "0")}`,
    };
  });
  const max = Math.max(4, Math.ceil(Math.max(...values.map((v) => v.hours))));
  const points = values.map(
    (v, i) => `${42 + (i / (period - 1)) * 498},${180 - (v.hours / max) * 154}`,
  );
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Evolução dos estudos</h2>
          <p>Sua dedicação ao longo dos dias</p>
        </div>
        <div className="segment">
          <Button
            variant="ghost"
            className={period === 7 ? "selected" : ""}
            onClick={() => setPeriod(7)}
          >
            7 dias
          </Button>
          <Button
            variant="ghost"
            className={period === 30 ? "selected" : ""}
            onClick={() => setPeriod(30)}
          >
            30 dias
          </Button>
        </div>
      </div>
      <div className="chart-wrap">
        <svg
          viewBox="0 0 565 220"
          role="img"
          aria-label={`Horas estudadas nos últimos ${period} dias`}
          preserveAspectRatio="xMidYMid meet"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <line
                x1="42"
                x2="545"
                y1={180 - i * 38.5}
                y2={180 - i * 38.5}
                className="chart-grid"
              />
              <text x="7" y={184 - i * 38.5} className="chart-label">
                {Math.round((max / 4) * i)}h
              </text>
            </g>
          ))}
          <polygon points={`42,180 ${points.join(" ")} 540,180`} className="chart-area" />
          <polyline points={points.join(" ")} className="chart-line" />
          {values.map((v, i) => (
            <g key={v.label}>
              {period === 7 && (
                <circle
                  cx={42 + (i / (period - 1)) * 498}
                  cy={180 - (v.hours / max) * 154}
                  r="4"
                  className="chart-point"
                  aria-label={`${v.label}: ${formatHours(v.hours)}`}
                />
              )}
              {(period === 7 || i % 5 === 0 || i === period - 1) && (
                <text
                  x={42 + (i / (period - 1)) * 498}
                  y="207"
                  textAnchor="middle"
                  className="chart-label"
                >
                  {v.label}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
      <div className="chart-legend">
        <span className="legend-dot" />
        Horas estudadas
      </div>
    </section>
  );
}
function RecordsTable({
  compact = false,
  filter = "Todas as disciplinas",
}: {
  compact?: boolean;
  filter?: string;
}) {
  const { records } = useStudy();
  const filtered = records.filter((r) => filter === "Todas as disciplinas" || r.subject === filter);
  const shown = compact ? filtered.slice(0, 3) : filtered;
  return (
    <section className="panel">
      {compact && (
        <div className="panel-heading mb-5">
          <div>
            <h2>Últimos registros</h2>
            <p>Seu esforço, registrado.</p>
          </div>
          <Button variant="link" size="sm" asChild>
            <Link to="/registros">
              Ver todos <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>DATA</th>
              <th>DISCIPLINA</th>
              <th>TEMPO</th>
              <th>QUESTÕES</th>
              <th>ACERTOS</th>
              <th>APROVEITAMENTO</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id}>
                <td className="text-muted-foreground">
                  {new Date(`${r.date}T12:00:00`).toLocaleDateString("pt-BR")}
                </td>
                <td className="font-medium">{r.subject}</td>
                <td>
                  <span className="flex items-center gap-2">
                    <Clock3 size={13} className="text-muted-foreground" />
                    {formatHours(r.minutes / 60)}
                  </span>
                </td>
                <td>{r.correct + r.incorrect}</td>
                <td>
                  <span className="text-success">{r.correct}</span>
                  <span className="text-muted-foreground"> / {r.correct + r.incorrect}</span>
                </td>
                <td>
                  <span className="status done">
                    {r.correct + r.incorrect
                      ? Math.round((r.correct / (r.correct + r.incorrect)) * 100)
                      : 0}
                    %
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <p className="p-6 text-muted-foreground text-sm">Nenhum registro nesta disciplina.</p>
        )}
      </div>
    </section>
  );
}
