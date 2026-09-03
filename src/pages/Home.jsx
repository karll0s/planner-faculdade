import { useMemo } from "react";
import { usePlanner } from "../context/PlannerContext";

function Home() {
  const {
    perfil,
    materias,
    tarefas,
    notas,
    carregando,
  } = usePlanner();

  const tarefasPendentes = tarefas.filter(
    (tarefa) => !tarefa.concluida
  );

  const tarefasConcluidas = tarefas.filter(
    (tarefa) => tarefa.concluida
  );

  // Calcula média de cada matéria
  const mediasMaterias = useMemo(() => {
    return materias.map((materia) => {
      const notasMateria = notas.filter(
        (nota) =>
          String(nota.materiaId) === String(materia.id)
      );

      if (notasMateria.length === 0) {
        return {
          ...materia,
          media: null,
        };
      }

      let somaPesos = 0;
      let somaNotas = 0;

      notasMateria.forEach((nota) => {
        const valor = Number(nota.valor) || 0;
        const peso = Number(nota.peso) || 1;

        somaNotas += valor * peso;
        somaPesos += peso;
      });

      const media =
        somaPesos > 0
          ? somaNotas / somaPesos
          : 0;

      return {
        ...materia,
        media,
      };
    });
  }, [materias, notas]);

  const mediaGeral = useMemo(() => {
    const materiasComNota = mediasMaterias.filter(
      (materia) => materia.media !== null
    );

    if (materiasComNota.length === 0) {
      return null;
    }

    const soma = materiasComNota.reduce(
      (total, materia) => total + materia.media,
      0
    );

    return soma / materiasComNota.length;
  }, [mediasMaterias]);

  const proximasTarefas = useMemo(() => {
    return [...tarefasPendentes]
      .sort((a, b) => {
        if (!a.data) return 1;
        if (!b.data) return -1;

        return (
          new Date(a.data) -
          new Date(b.data)
        );
      })
      .slice(0, 5);
  }, [tarefasPendentes]);

  function getSituacao(media) {
    if (media === null) return "Sem notas";
    if (media >= 7) return "Aprovado";
    if (media >= 4) return "Recuperação";
    return "Reprovado";
  }

  function formatarData(data) {
    if (!data) return "Sem data";

    return new Date(data + "T00:00:00")
      .toLocaleDateString("pt-BR");
  }

  if (carregando) {
    return (
      <div className="page">
        <h2>Carregando...</h2>
      </div>
    );
  }

  return (
    <div className="page dashboard">

      {/* CABEÇALHO */}
      <div className="dashboard-header">
        <div>
          <h2>
            Olá, {perfil?.nome || "estudante"} 👋
          </h2>

          <p>
            Aqui está um resumo da sua vida acadêmica.
          </p>
        </div>
      </div>

      {/* CARDS */}
      <div className="dashboard-stats">

        <div className="dashboard-card">
          <span className="dashboard-card-icon">
            📚
          </span>

          <div>
            <span>Matérias</span>
            <strong>{materias.length}</strong>
          </div>
        </div>

        <div className="dashboard-card">
          <span className="dashboard-card-icon">
            📝
          </span>

          <div>
            <span>Tarefas pendentes</span>
            <strong>{tarefasPendentes.length}</strong>
          </div>
        </div>

        <div className="dashboard-card">
          <span className="dashboard-card-icon">
            ✅
          </span>

          <div>
            <span>Concluídas</span>
            <strong>{tarefasConcluidas.length}</strong>
          </div>
        </div>

        <div className="dashboard-card">
          <span className="dashboard-card-icon">
            📊
          </span>

          <div>
            <span>Média geral</span>

            <strong>
              {mediaGeral !== null
                ? mediaGeral.toFixed(2)
                : "--"}
            </strong>
          </div>
        </div>

      </div>

      {/* CONTEÚDO */}
      <div className="dashboard-grid">

        {/* PRÓXIMAS TAREFAS */}
        <section className="dashboard-section">

          <div className="section-title">
            <div>
              <h3>📝 Próximas tarefas</h3>
              <p>O que você precisa fazer</p>
            </div>
          </div>

          {proximasTarefas.length === 0 ? (
            <div className="empty-state">
              <span>🎉</span>
              <p>
                Nenhuma tarefa pendente!
              </p>
            </div>
          ) : (
            <div className="dashboard-task-list">

              {proximasTarefas.map((tarefa) => {

                const materia = materias.find(
                  (m) =>
                    String(m.id) ===
                    String(tarefa.materiaId)
                );

                return (
                  <div
                    className="dashboard-task"
                    key={tarefa.id}
                  >
                    <div>
                      <strong>
                        {tarefa.nome}
                      </strong>

                      <span>
                        {materia?.nome ||
                          "Sem matéria"}
                      </span>
                    </div>

                    <time>
                      {formatarData(tarefa.data)}
                    </time>
                  </div>
                );
              })}

            </div>
          )}

        </section>

        {/* MATÉRIAS */}
        <section className="dashboard-section">

          <div className="section-title">
            <div>
              <h3>📚 Suas matérias</h3>
              <p>Desempenho atual</p>
            </div>
          </div>

          {mediasMaterias.length === 0 ? (
            <div className="empty-state">
              <span>📚</span>
              <p>
                Você ainda não cadastrou matérias.
              </p>
            </div>
          ) : (
            <div className="dashboard-subject-list">

              {mediasMaterias.map((materia) => {

                const situacao = getSituacao(
                  materia.media
                );

                return (
                  <div
                    className="dashboard-subject"
                    key={materia.id}
                  >

                    <div>
                      <strong>
                        {materia.nome}
                      </strong>

                      <span>
                        {situacao}
                      </span>
                    </div>

                    <strong className="subject-average">
                      {materia.media !== null
                        ? materia.media.toFixed(2)
                        : "--"}
                    </strong>

                  </div>
                );
              })}

            </div>
          )}

        </section>

      </div>
    </div>
  );
}

export default Home;