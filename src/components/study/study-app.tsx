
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
