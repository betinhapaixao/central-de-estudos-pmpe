
import { useEffect, useState, type FormEvent } from "react";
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
  LogOut,
  BookOpen,
  Flame,
  Trophy,
  ArrowRight,
  Settings2,
  LockKeyhole,
  CircleCheck,
  CircleX,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useStudy } from "./study-context";
import { InstallApp } from "@/components/pwa/install-app";
import { supabase } from "@/integrations/supabase/client";
import { subjects, scheduleSubjects, summarize, formatHours } from "@/lib/study-data";

export type View =
  | "dashboard"
  | "schedule"
  | "records"
  | "questions"
  | "goals"
  | "essays"
  | "performance"
  | "login";

type AuthUser = {
  id: string;
  email: string | null;
};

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

const weekDays = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
];

function dateToKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getStartOfWeek(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);

  const day = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - day);

  return result;
}

function formatShortDate(date: Date): string {
  return date
    .toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
    })
    .replace(".", "");
}

function formatWeekRange(start: Date, end: Date): string {
  return `${formatShortDate(start)} – ${formatShortDate(end)}`;
}

function formatLongDate(date: Date): string {
  const value = date.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });

  return value.charAt(0).toUpperCase() + value.slice(1);
}

function Progress({
  value,
  max,
  gold = false,
}: {
  value: number;
  max: number;
  gold?: boolean;
}) {
  const safeMax = max > 0 ? max : 1;
  const percentage = Math.min(100, Math.max(0, (value / safeMax) * 100));

  return (
    <div className={`progress-track ${gold ? "gold-progress" : ""}`}>
      <progress
        value={percentage}
        max={100}
        aria-label={`${Math.round(percentage)}% da meta`}
      />
    </div>
  );
}

export function StudyApp({ view }: { view: View }) {
  const study = useStudy();

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [mobileOpen, setMobileOpen] = useState(false);
  const [modal, setModal] = useState<
    "record" | "essay" | "goal" | "session" | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [selectedEssay, setSelectedEssay] = useState<number | null>(null);
  const [filter, setFilter] = useState("Todas as disciplinas");

  // Verifica se existe uma sessão autenticada no Supabase.
  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      setCurrentUser(
        session?.user
          ? {
              id: session.user.id,
              email: session.user.email ?? null,
            }
          : null,
      );

      setAuthReady(true);
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;

        if (error) {
          console.error("Erro ao verificar a sessão:", error);
        }

        setCurrentUser(
          data.session?.user
            ? {
                id: data.session.user.id,
                email: data.session.user.email ?? null,
              }
            : null,
        );

        setAuthReady(true);
      })
      .catch((error) => {
        if (!active) return;

        console.error("Erro ao carregar a sessão:", error);
        setAuthReady(true);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Impede que usuários sem login acessem as páginas internas.
  useEffect(() => {
    if (!authReady) return;

    if (view === "login" && currentUser) {
      window.location.replace("/");
      return;
    }

    if (view !== "login" && !currentUser) {
      window.location.replace("/acesso");
    }
  }, [authReady, currentUser, view]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");

    if (!loginEmail.trim() || !loginPassword) {
      setLoginError("Informe seu e-mail e sua senha.");
      return;
    }

    setLoginLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (error) {
        setLoginError(
          "Não foi possível entrar. Confira seu e-mail e sua senha.",
        );
        return;
      }

      window.location.href = "/";
    } catch (error) {
      console.error("Erro no login:", error);
      setLoginError("Não foi possível conectar. Tente novamente.");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Erro ao sair:", error);
      window.alert("Não foi possível sair da conta. Tente novamente.");
      return;
    }

    window.location.href = "/acesso";
  }

  const today = new Date();
  const todayKey = dateToKey(today);
  const todayDayIndex = (today.getDay() + 6) % 7;

  const weekStart = getStartOfWeek(today);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const weekDates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    return date;
  });

  const stats = summarize(study.records);

  const daily = summarize(
    study.records.filter((record) => record.date === todayKey),
  );

  const weekly = summarize(
    study.records.filter(
      (record) =>
        record.date >= dateToKey(weekStart) &&
        record.date <= dateToKey(weekEnd),
    ),
  );

  // Calcula a sequência de dias com estudos registrados.
  const streak = (() => {
    const dates = new Set(study.records.map((record) => record.date));
    const cursor = new Date();

    cursor.setHours(0, 0, 0, 0);

    if (!dates.has(dateToKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }

    let count = 0;

    while (count < 365 && dates.has(dateToKey(cursor))) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return count;
  })();

  const currentEssay = study.essays.find(
    (essay) => essay.id === selectedEssay,
  );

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

  // Salva os dados nos métodos conectados ao Supabase.
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);

    try {
      const data = new FormData(event.currentTarget);
      const str = (key: string) => String(data.get(key) ?? "");
      const num = (key: string) => Number(data.get(key));

      if (modal === "record") {
        await study.addRecord({
          date: str("date"),
          subject: str("subject"),
          minutes: num("minutes"),
          correct: num("correct"),
          incorrect: num("incorrect"),
        });
      }

      if (modal === "essay") {
        await study.addEssay({
          theme: str("theme"),
          date: str("date"),
          score: num("score"),
          text: str("text"),
        });
      }

      if (modal === "goal") {
        study.setGoals(num("daily"), num("weekly"));
      }

      if (modal === "session") {
        await study.addSession({
          day: num("day"),
          subject: str("subject"),
          time: `${str("start")} – ${str("end")}`,
        });
      }

      setModal(null);
    } catch (error) {
      console.error("Erro ao salvar:", error);
      window.alert("Não foi possível salvar. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  // Evita mostrar a demonstração antes de verificar o acesso.
  if (
    !authReady ||
    (view === "login" && currentUser) ||
    (view !== "login" && !currentUser)
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="text-gold mx-auto mb-3" size={36} />
          <p className="text-sm text-muted-foreground">
            Verificando seu acesso...
          </p>
        </div>
      </div>
    );
  }

  const avatarText = currentUser?.email
    ? currentUser.email.slice(0, 2).toUpperCase()
    : "CE";

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <Link
          to="/"
          className="brand"
          onClick={() => setMobileOpen(false)}
        >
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
              {view === item.view && (
                <ChevronRight size={14} className="ml-auto" />
              )}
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
            <div className="avatar">{avatarText}</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold truncate">
                Estudante PMPE
              </div>
              <div className="text-[10px] text-sidebar-muted mt-1 truncate">
                {currentUser?.email ?? "Acesso à conta"}
              </div>
            </div>

            {currentUser ? (
              <Button
                variant="ghost"
                size="icon"
                title="Sair da conta"
                aria-label="Sair da conta"
                onClick={handleLogout}
              >
                <LogOut size={17} />
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                asChild
                title="Acessar conta"
              >
                <Link to="/acesso">
                  <LogIn size={17} />
                </Link>
              </Button>
            )}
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
                {navigation.find((item) => item.view === view)?.label ??
                  "Acesso"}
              </span>
            </div>

            <span className="mobile-menu font-semibold text-xs">
              Central de Estudos | PMPE
            </span>
          </div>

          <div className="topbar-actions">
            <InstallApp />
            {currentUser && (
              <>
                <span className="demo-tag">Conta conectada</span>
                <CalendarDays
                  className="text-muted-foreground hidden sm:block"
                  size={16}
                />
                <span className="text-xs text-muted-foreground hidden sm:block">
                  {formatLongDate(today)}
                </span>
                <span className="avatar" title={currentUser.email ?? "Conta"}>
                  {avatarText}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Sair da conta"
                  aria-label="Sair da conta"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                </Button>
              </>
            )}
          </div>
        </header>

        <main className="main-content">
          <div className="page-heading">
           
<div>
  {view === "dashboard" && (
    <div className="eyebrow">Sonhar, estudar, pertencer</div>
  )}
  <h1>{titles[view]}</h1>
  <p>{descriptions[view]}</p>

  {view === "dashboard" &&
    currentUser?.id === "aaeade01-e6e5-4812-bec1-d84000c94068" && (
      <div className="personal-message">
        Acredito em você !! Você Consegue 🤍
      </div>
    )}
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
                <p>
                  Você está construindo seu futuro, um dia de estudo por vez.
                  Continue firme!
                </p>
              </div>
              <span className="ml-auto text-gold hidden lg:block">
                <ArrowUpRight size={22} />
              </span>
            </div>
          )}

          {(view === "dashboard" ||
            view === "performance" ||
            view === "questions") && (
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
              ].map((item) => (
                <div key={item.label} className="panel stat-card">
                  <div className="stat-title">
                    <span>{item.label}</span>
                    <span className={`stat-icon ${item.theme}`}>
                      <item.icon size={17} />
                    </span>
                  </div>
                  <div className="stat-value">{item.value}</div>
                  <div className="stat-caption">
                    <ArrowUpRight size={13} className="text-success" />
                    {item.caption}
                  </div>
                </div>
              ))}
            </div>
          )}

          {view === "dashboard" && (
            <>
              <div className="dashboard-grid">
                <Evolution />
                <Goals
                  daily={daily.hours}
                  weekly={weekly.hours}
                  onEdit={() => setModal("goal")}
                />
              </div>

              <div className="dashboard-grid">
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Seu cronograma de hoje</h2>
                      <p>{formatLongDate(today)}</p>
                    </div>
                    <Button variant="link" size="sm" asChild>
                      <Link to="/cronograma">
                        Ver semana <ArrowRight />
                      </Link>
                    </Button>
                  </div>

                  <div className="panel-body pt-2">
                    {study.sessions
                      .filter((session) => session.day === todayDayIndex)
                      .map((session, index) => (
                        <div className="schedule-item" key={session.id}>
                          <div
                            className={`schedule-marker ${
                              index === 0
                                ? ""
                                : index === 1
                                  ? "gold"
                                  : "green"
                            }`}
                          />
                          <div className="flex-1">
                            <h3>{session.subject}</h3>
                            <p>
                              <Clock3 size={11} />
                              {session.time}
                            </p>
                          </div>
                          <span className={`status ${session.done ? "done" : ""}`}>
                            {session.done ? "Concluído" : "Pendente"}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`${
                              session.done ? "Desmarcar" : "Concluir"
                            } ${session.subject}`}
                            onClick={() => study.toggleSession(session.id)}
                          >
                            <CircleCheck
                              className={
                                session.done
                                  ? "text-success"
                                  : "text-muted-foreground"
                              }
                            />
                          </Button>
                        </div>
                      ))}

                    {!study.sessions.some(
                      (session) => session.day === todayDayIndex,
                    ) && (
                      <p className="text-sm text-muted-foreground py-5">
                        Nenhum estudo programado para hoje.
                      </p>
                    )}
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
                {study.records.length} sessões registradas ·{" "}
                {formatHours(stats.hours)} de dedicação
              </div>
              <RecordsTable />
            </>
          )}

          {view === "schedule" && (
            <>
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-semibold">
                  {formatWeekRange(weekStart, weekEnd)}
                </span>
                <span className="text-muted-foreground">Semana atual</span>
              </div>

              <p className="text-xs text-muted-foreground mb-5">
                Os horários cadastrados ficam salvos na sua conta. Os horários e a conclusão das sessões ficam salvos na sua conta.
              </p>

              <div className="week-grid">
                {weekDays.map((day, index) => (
                  <section key={day} className="week-day">
                    <h2
                      className={`day-heading ${
                        index === todayDayIndex ? "today" : ""
                      }`}
                    >
                      {day}
                      <span>{weekDates[index] && formatShortDate(weekDates[index])}</span>
                    </h2>

                    {study.sessions
                      .filter((session) => session.day === index)
                      .map((session) => (
                        <div className="panel week-session" key={session.id}>
                          <h3>{session.subject}</h3>
                          <p>{session.time}</p>
                          <Button
                            variant={session.done ? "secondary" : "outline"}
                            size="sm"
                            className="w-full text-[10px] px-1"
                            onClick={() => study.toggleSession(session.id)}
                          >
                            {session.done ? <CheckCheck /> : <Check />}
                            {session.done ? "Concluído" : "Concluir"}
                          </Button>
                        </div>
                      ))}

                    {!study.sessions.some(
                      (session) => session.day === index,
                    ) && <div className="empty-day">Dia livre</div>}
                  </section>
                ))}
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
                          strokeDasharray={`${
                            (stats.accuracy / 100) * 408.4
                          } 408.4`}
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
                        <text
                          x="80"
                          y="101"
                          textAnchor="middle"
                          className="chart-label"
                        >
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
                  <select
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                  >
                    <option>Todas as disciplinas</option>
                    {subjects.map((subject) => (
                      <option key={subject}>{subject}</option>
                    ))}
                  </select>
                </label>
              </div>

              <RecordsTable filter={filter} />
            </>
          )}

          {view === "goals" && (
            <div className="dashboard-grid">
              <Goals
                daily={daily.hours}
                weekly={weekly.hours}
                onEdit={() => setModal("goal")}
              />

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
                    A cada novo registro, sua dedicação ganha forma. Mantenha
                    o ritmo e ajuste suas metas à sua rotina.
                  </p>

                  <div className="flex gap-3 mt-7">
                    {["S", "T", "Q", "Q", "S", "S"].map((day, index) => (
                      <div key={index} className="flex-1 text-center">
                        <div className="bg-success-soft text-success rounded-md flex justify-center py-3">
                          <Check size={17} />
                        </div>
                        <span className="text-[10px] text-muted-foreground block mt-2">
                          {day}
                        </span>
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
                  <strong className="text-xs">
                    Tema sugerido para sua próxima redação
                  </strong>
                  <p>
                    A importância dos direitos humanos na atuação policial
                  </p>
                </div>
              </div>

              <div className="essay-grid">
                {study.essays.map((essay) => (
                  <article key={essay.id} className="panel essay-card">
                    <div className="flex items-center justify-between">
                      <span className="status">
                        {essay.date
                          ? new Date(
                              `${essay.date}T12:00:00`,
                            ).toLocaleDateString("pt-BR")
                          : "Sem data"}
                      </span>

                      <span className="text-success font-semibold text-sm">
                        Nota {essay.score.toLocaleString("pt-BR")}{" "}
                        <span className="text-muted-foreground font-normal">
                          / 10
                        </span>
                      </span>
                    </div>

                    <h2>{essay.theme}</h2>
                    <p className="line-clamp-2">{essay.text}</p>

                    <Button
                      variant="link"
                      className="p-0 mt-4"
                      onClick={() => setSelectedEssay(essay.id)}
                    >
                      Ver redação <ArrowRight />
                    </Button>
                  </article>
                ))}

                {study.essays.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    Você ainda não cadastrou nenhuma redação.
                  </p>
                )}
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

                <form
                  className="flex flex-col gap-5"
                  onSubmit={handleLogin}
                >
                  <label className="field">
                    E-mail
                    <input
                      type="email"
                      placeholder="seuemail@exemplo.com"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(event) =>
                        setLoginEmail(event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className="field">
                    Senha
                    <input
                      type="password"
                      placeholder="Sua senha"
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(event) =>
                        setLoginPassword(event.target.value)
                      }
                      required
                    />
                  </label>

                  <Button type="submit" disabled={loginLoading}>
                    <LockKeyhole />
                    {loginLoading ? "Entrando..." : "Entrar"}
                  </Button>
                </form>

                {loginError && (
                  <p
                    className="text-sm text-destructive mt-4"
                    role="alert"
                  >
                    {loginError}
                  </p>
                )}

                <div className="connection-note mt-5">
                  <strong>Acesso individual</strong>
                  <br />
                  Utilize o e-mail e a senha cadastrados para sua própria
                  conta. Seus dados de estudo ficam separados dos demais
                  usuários.
                </div>
              </section>
            </div>
          )}

          <footer className="footer">
            <span>© 2026 Central de Estudos | PMPE</span>
            <span>Seus dados são associados à sua conta.</span>
            <span className="flex items-center gap-1">
              <Shield size={11} /> Foco. Disciplina. Aprovação.
            </span>
          </footer>
        </main>
      </div>

      <Dialog
        open={modal !== null}
        onOpenChange={(open) => {
          if (!open && !saving) setModal(null);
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
            Seus registros são associados à sua conta e armazenados no banco
            de dados.
          </DialogDescription>

        
<form onSubmit={save} className="form-grid">
  {(modal === "record" || modal === "session") && (
    <label className="field full">
      Disciplina
      <select name="subject" required>
        {(modal === "session" ? scheduleSubjects : subjects).map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </label>
  )}

  {(modal === "record" || modal === "essay") && (
    <label className="field">
      Data
      <input
        type="date"
        name="date"
        defaultValue={todayKey}
        required
      />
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
        <input
          name="correct"
          type="number"
          min="0"
          required
          defaultValue="0"
        />
      </label>

      <label className="field">
        Questões incorretas
        <input
          name="incorrect"
          type="number"
          min="0"
          required
          defaultValue="0"
        />
      </label>
    </>
  )}

  {modal === "essay" && (
    <>
      <label className="field">
        Nota (0 a 10)
        <input
          name="score"
          type="number"
          min="0"
          max="10"
          step="0.1"
          required
        />
      </label>

     
<label className="field full">
  Tema da redação
  <select key="essay-theme-select" name="theme" required defaultValue="">
    <option value="" disabled>
      Selecione um tema
    </option>
    <option>O papel da Polícia Militar na segurança pública</option>
    <option>Os desafios da segurança pública no Brasil</option>
    <option>A importância dos direitos humanos na atividade policial</option>
    <option>O combate à violência contra a mulher</option>
    <option>O enfrentamento ao racismo no Brasil</option>
    <option>A violência urbana e seus impactos sociais</option>
    <option>O combate ao tráfico de drogas</option>
    <option>A influência das drogas na criminalidade</option>
    <option>O papel da família na prevenção da violência</option>
    <option>A importância da educação na redução da criminalidade</option>
    <option>O combate à violência contra crianças e adolescentes</option>
    <option>Os desafios do sistema prisional brasileiro</option>
    <option>A ressocialização de pessoas privadas de liberdade</option>
    <option>O papel da tecnologia no combate ao crime</option>
    <option>Os riscos da disseminação de notícias falsas</option>
    <option>Os impactos das redes sociais na sociedade</option>
    <option>A importância da ética no serviço público</option>
    <option>A corrupção e seus impactos na sociedade</option>
    <option>A valorização dos profissionais de segurança pública</option>
    <option>A saúde mental dos profissionais de segurança pública</option>
    <option>A importância do preparo físico e psicológico na atividade policial</option>
    <option>O uso responsável da força na atividade policial</option>
    <option>A violência doméstica e seus desafios de enfrentamento</option>
    <option>O feminicídio como problema social</option>
    <option>A proteção dos idosos na sociedade brasileira</option>
    <option>O combate à intolerância religiosa</option>
    <option>A inclusão social das pessoas com deficiência</option>
    <option>Os desafios da mobilidade urbana no Brasil</option>
    <option>A preservação do meio ambiente e a segurança pública</option>
    <option>O combate aos crimes ambientais</option>
    <option>A importância da cidadania e da participação social</option>
    <option>Desigualdade social e criminalidade no Brasil</option>
    <option>O papel do Estado na garantia dos direitos fundamentais</option>
    <option>A importância da disciplina na formação policial</option>
    <option>A atuação policial em situações de crise</option>
    <option>O combate à violência nas escolas</option>
    <option>Os desafios da proteção de crianças no ambiente digital</option>
    <option>O impacto da inteligência artificial na segurança pública</option>
    <option>A importância da investigação e da prevenção criminal</option>
    <option>O policiamento comunitário como estratégia de segurança</option>
    <option>A segurança pública e os desafios das grandes cidades</option>
    <option>O combate ao crime organizado no Brasil</option>
    <option>A importância da educação no trânsito</option>
    <option>A violência no trânsito e suas consequências</option>
    <option>O papel da juventude na transformação social</option>
    <option>Os desafios do combate à exploração sexual infantil</option>
    <option>A importância da transparência na administração pública</option>
    <option>A atuação das forças de segurança em situações de calamidade</option>
    <option>O combate à discriminação e à intolerância</option>
    <option>Os desafios da segurança pública em Pernambuco</option>
  </select>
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
          {weekDays.map((day, index) => (
            <option value={index} key={day}>
              {day}
            </option>
          ))}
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
    <Button
      type="button"
      variant="outline"
      onClick={() => setModal(null)}
      disabled={saving}
    >
      Cancelar
    </Button>

    <Button type="submit" disabled={saving}>
      <Check />
      {saving ? "Salvando..." : "Salvar"}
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

function Goals({
  daily,
  weekly,
  onEdit,
}: {
  daily: number;
  weekly: number;
  onEdit: () => void;
}) {
  const study = useStudy();

  const weekStart = getStartOfWeek(new Date());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const dailyPercentage =
    study.dailyGoal > 0
      ? Math.min(100, Math.round((daily / study.dailyGoal) * 100))
      : 0;

  const weeklyPercentage =
    study.weeklyGoal > 0
      ? Math.min(100, Math.round((weekly / study.weeklyGoal) * 100))
      : 0;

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
              <span className="text-muted-foreground font-normal">
                / {study.dailyGoal}h
              </span>
            </strong>
          </div>

          <Progress value={daily} max={study.dailyGoal} />

          <div className="goal-caption">
            <span>
              {daily >= study.dailyGoal
                ? "Meta concluída!"
                : `Faltam ${formatHours(
                    Math.max(0, study.dailyGoal - daily),
                  )} para sua meta`}
            </span>
            <span>{dailyPercentage}%</span>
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
              <span className="text-muted-foreground font-normal">
                / {study.weeklyGoal}h
              </span>
            </strong>
          </div>

          <Progress value={weekly} max={study.weeklyGoal} gold />

          <div className="goal-caption">
            <span>{formatWeekRange(weekStart, weekEnd)}</span>
            <span>{weeklyPercentage}%</span>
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
        <ChartNoAxesCombined
          size={18}
          className="text-muted-foreground"
        />
      </div>

      <div className="panel-body">
        {subjects.map((subject, index) => {
          const stats = summarize(
            records.filter((record) => record.subject === subject),
          );

          return (
            <div key={subject} className="subject-item">
              <div className="subject-label">
                <span>{subject}</span>
                <strong className={index === 1 ? "text-gold" : ""}>
                  {stats.accuracy}%
                </strong>
              </div>
              <Progress
                value={stats.accuracy}
                max={100}
                gold={index === 1}
              />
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

  const values = Array.from({ length: period }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - period + 1 + index);

    const key = dateToKey(date);

    return {
      hours: summarize(
        records.filter((record) => record.date === key),
      ).hours,
      label: `${String(date.getDate()).padStart(2, "0")}/${String(
        date.getMonth() + 1,
      ).padStart(2, "0")}`,
    };
  });

  const max = Math.max(
    4,
    Math.ceil(Math.max(...values.map((value) => value.hours))),
  );

  const points = values.map(
    (value, index) =>
      `${42 + (index / (period - 1)) * 498},${
        180 - (value.hours / max) * 154
      }`,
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
          {[0, 1, 2, 3, 4].map((index) => (
            <g key={index}>
              <line
                x1="42"
                x2="545"
                y1={180 - index * 38.5}
                y2={180 - index * 38.5}
                className="chart-grid"
              />
              <text x="7" y={184 - index * 38.5} className="chart-label">
                {Math.round((max / 4) * index)}h
              </text>
            </g>
          ))}

          <polygon
            points={`42,180 ${points.join(" ")} 540,180`}
            className="chart-area"
          />

          <polyline
            points={points.join(" ")}
            className="chart-line"
          />

          {values.map((value, index) => (
            <g key={value.label}>
              {period === 7 && (
                <circle
                  cx={42 + (index / (period - 1)) * 498}
                  cy={180 - (value.hours / max) * 154}
                  r="4"
                  className="chart-point"
                  aria-label={`${value.label}: ${formatHours(value.hours)}`}
                />
              )}

              {(period === 7 || index % 5 === 0 || index === period - 1) && (
                <text
                  x={42 + (index / (period - 1)) * 498}
                  y="207"
                  textAnchor="middle"
                  className="chart-label"
                >
                  {value.label}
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
  const study = useStudy();
  const { records } = study;

  const filtered = records.filter(
    (record) =>
      filter === "Todas as disciplinas" ||
      record.subject === filter,
  );

  const shown = compact ? filtered.slice(0, 3) : filtered;

  async function handleDelete(recordId: number) {
    const confirmed = window.confirm(
      "Tem certeza de que deseja excluir este registro? Essa ação não poderá ser desfeita.",
    );

    if (!confirmed) return;

    try {
      await study.deleteRecord(recordId);
    } catch (error) {
      console.error("Erro ao excluir registro:", error);
      window.alert("Não foi possível excluir o registro. Tente novamente.");
    }
  }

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
              <th>AÇÕES</th>
            </tr>
          </thead>

          <tbody>
            {shown.map((record) => {
              const total = record.correct + record.incorrect;
              const accuracy = total
                ? Math.round((record.correct / total) * 100)
                : 0;

              return (
                <tr key={record.id}>
                  <td className="text-muted-foreground">
                    {new Date(
                      `${record.date}T12:00:00`,
                    ).toLocaleDateString("pt-BR")}
                  </td>

                  <td className="font-medium">{record.subject}</td>

                  <td>
                    <span className="flex items-center gap-2">
                      <Clock3
                        size={13}
                        className="text-muted-foreground"
                      />
                      {formatHours(record.minutes / 60)}
                    </span>
                  </td>

                  <td>{total}</td>

                  <td>
                    <span className="text-success">
                      {record.correct}
                    </span>
                    <span className="text-muted-foreground">
                      {" "}
                      / {total}
                    </span>
                  </td>

                  <td>
                    <span className="status done">{accuracy}%</span>
                  </td>

                  <td>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive font-semibold"
                      onClick={() => handleDelete(record.id)}
                    >
                      <Trash2 size={16} />
                      <span>Excluir</span>
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {shown.length === 0 && (
          <p className="p-6 text-muted-foreground text-sm">
            Nenhum registro nesta disciplina.
          </p>
        )}
      </div>
    </section>
  );
}
