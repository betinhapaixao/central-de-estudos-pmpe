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
             <th>EXCLUIR TESTE 123</th>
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

                  <td>
                    <span className="font-medium">
                      {record.subject}
                    </span>
                  </td>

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
                      {" "}/ {total}
                    </span>
                  </td>

                  <td>
                    <span className="status done">
                      {accuracy}%
                    </span>
                  </td>

                  <td>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive font-semibold"
                      aria-label={`Excluir registro de ${record.subject}`}
                      title="Excluir registro"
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
