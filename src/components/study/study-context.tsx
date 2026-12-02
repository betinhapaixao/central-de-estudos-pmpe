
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
