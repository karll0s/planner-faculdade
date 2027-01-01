import { useMemo, useState } from "react";
import { usePlanner } from "../context/PlannerContext";

const FORMULARIO_INICIAL = {
  nome: "",
  descricao: "",
  materiaId: "",
  data: "",
  prioridade: "media",
};

function Tasks() {
  const {
    tarefas,
    materias,
    adicionarTarefa,
    alternarTarefa,
    removerTarefa,
    editarTarefa,
    carregando,
  } = usePlanner();

  const [formulario, setFormulario] =
    useState(FORMULARIO_INICIAL);

  const [filtro, setFiltro] =
    useState("todas");

  const [prioridadeFiltro, setPrioridadeFiltro] =
    useState("todas");

  const [editandoId, setEditandoId] =
    useState(null);

  const [busca, setBusca] = useState("");

  function alterarCampo(event) {
    const { name, value } = event.target;

    setFormulario((atual) => ({
      ...atual,
      [name]: value,
    }));
  }

  function salvar(event) {
  event.preventDefault();

  if (!formulario.nome.trim()) {
    alert("Digite o nome da tarefa.");
    return;
  }

  const dados = {
    ...formulario,
    nome: formulario.nome.trim(),
    descricao: formulario.descricao.trim(),
  };

  if (editandoId !== null) {
    editarTarefa(editandoId, dados);
  } else {
    adicionarTarefa(dados);
  }

  limpar();
}

  function editar(tarefa) {
    setEditandoId(tarefa.id);

    setFormulario({
      nome: tarefa.nome || "",
      descricao: tarefa.descricao || "",
      materiaId: tarefa.materiaId || "",
      data: tarefa.data || "",
      prioridade:
        tarefa.prioridade || "media",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function limpar() {
    setFormulario({
      ...FORMULARIO_INICIAL,
    });

    setEditandoId(null);
  }

  function excluir(id) {
    if (
      !window.confirm(
        "Excluir esta tarefa?"
      )
    ) {
      return;
    }

    removerTarefa(id);
  }

  function estaAtrasada(tarefa) {
    if (tarefa.concluida) return false;
    if (!tarefa.data) return false;

    // Data local (toISOString usa UTC e marcava a tarefa de hoje
    // como atrasada no fim da noite no Brasil).
    const agora = new Date();
    const hoje = [
      agora.getFullYear(),
      String(agora.getMonth() + 1).padStart(2, "0"),
      String(agora.getDate()).padStart(2, "0"),
    ].join("-");

    return tarefa.data < hoje;
  }

  const tarefasFiltradas = useMemo(() => {
    const termo = busca
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    return tarefas
      .filter((tarefa) => {
        if (termo) {
          const materia = materias.find(
            (item) =>
              String(item.id) ===
              String(tarefa.materiaId)
          );

          const texto = [
            tarefa.nome,
            tarefa.descricao,
            materia?.nome,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

          if (!texto.includes(termo)) {
            return false;
          }
        }

        if (
          filtro === "pendentes" &&
          tarefa.concluida
        ) {
          return false;
        }

        if (
          filtro === "concluidas" &&
          !tarefa.concluida
        ) {
          return false;
        }

        if (
          filtro === "atrasadas" &&
          !estaAtrasada(tarefa)
        ) {
          return false;
        }

        if (
          prioridadeFiltro !== "todas" &&
          tarefa.prioridade !==
            prioridadeFiltro
        ) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {

        if (
          a.concluida !== b.concluida
        ) {
          return a.concluida ? 1 : -1;
        }

        if (!a.data) return 1;
        if (!b.data) return -1;

        return (
          new Date(a.data) -
          new Date(b.data)
        );
      });
  }, [
    tarefas,
    materias,
    filtro,
    prioridadeFiltro,
    busca,
  ]);

  function formatarData(data) {
    if (!data) return "Sem prazo";

    return new Date(
      `${data}T00:00:00`
    ).toLocaleDateString("pt-BR");
  }

  function nomeMateria(id) {
    const materia = materias.find(
      (item) =>
        String(item.id) ===
        String(id)
    );

    return materia?.nome || "Sem matéria";
  }

  function prioridadeTexto(prioridade) {
    if (prioridade === "alta")
      return "Alta";

    if (prioridade === "baixa")
      return "Baixa";

    return "Média";
  }

  if (carregando) {
    return (
      <div className="page">
        <h2>Carregando tarefas...</h2>
      </div>
    );
  }

  const pendentes = tarefas.filter(
    (tarefa) => !tarefa.concluida
  ).length;

  const concluidas = tarefas.filter(
    (tarefa) => tarefa.concluida
  ).length;

  const atrasadas = tarefas.filter(
    (tarefa) => estaAtrasada(tarefa)
  ).length;

  return (
    <div className="page tasks-page">

      <div className="page-header">
        <h2>📝 Tarefas</h2>

        <p>
          Organize trabalhos, provas e atividades.
        </p>
      </div>

      {/* CONTADORES */}

      <div className="task-stats">

        <div>
          <span>📝 Pendentes</span>
          <strong>{pendentes}</strong>
        </div>

        <div>
          <span>✅ Concluídas</span>
          <strong>{concluidas}</strong>
        </div>

        <div>
          <span>🚨 Atrasadas</span>
          <strong>{atrasadas}</strong>
        </div>

        <div>
          <span>📚 Total</span>
          <strong>{tarefas.length}</strong>
        </div>

      </div>

      {/* FORMULÁRIO */}

      <form
        id="nova-tarefa"
        className="task-form"
        onSubmit={salvar}
      >

        <div className="task-form-header">
          <h3>
            {editandoId !== null
              ? "✏️ Editar tarefa"
              : "➕ Nova tarefa"}
          </h3>

          <p>
            Adicione tudo que precisa fazer.
          </p>
        </div>

        <div className="task-form-grid">

          <label>
            Título

            <input
              type="text"
              name="nome"
              value={formulario.nome}
              onChange={alterarCampo}
              placeholder="Ex: Trabalho de POO"
              autoComplete="off"
              enterKeyHint="next"
            />
          </label>

          <label>
            Matéria

            <select
              name="materiaId"
              value={formulario.materiaId}
              onChange={alterarCampo}
            >
              <option value="">
                Sem matéria
              </option>

              {materias.map(
                (materia) => (
                  <option
                    key={materia.id}
                    value={materia.id}
                  >
                    {materia.nome}
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Prazo

            <input
              type="date"
              name="data"
              value={formulario.data}
              onChange={alterarCampo}
            />
          </label>

          <label>
            Prioridade

            <select
              name="prioridade"
              value={formulario.prioridade}
              onChange={alterarCampo}
            >
              <option value="baixa">
                🟢 Baixa
              </option>

              <option value="media">
                🟡 Média
              </option>

              <option value="alta">
                🔴 Alta
              </option>
            </select>
          </label>

        </div>

        <label className="task-description">
          Descrição

          <textarea
            name="descricao"
            value={formulario.descricao}
            onChange={alterarCampo}
            placeholder="Detalhes da tarefa..."
            enterKeyHint="done"
            rows="4"
          />
        </label>

        <div className="task-form-actions">

          <button
            type="submit"
            className="primary-button"
          >
            {editandoId !== null
              ? "💾 Salvar alterações"
              : "➕ Adicionar tarefa"}
          </button>

          {editandoId !== null && (
            <button
              type="button"
              className="secondary-button"
              onClick={limpar}
            >
              Cancelar
            </button>
          )}

        </div>

      </form>

      {/* FILTROS */}

      <div className="task-filters">
        <label className="search-field">
          <span className="sr-only">
            Buscar tarefa
          </span>
          <input
            type="search"
            value={busca}
            onChange={(event) =>
              setBusca(event.target.value)
            }
            placeholder="🔎 Buscar por título, descrição ou matéria..."
            autoComplete="off"
            enterKeyHint="search"
          />
        </label>

        <div className="task-filter-group">

          <button
            type="button"
            aria-pressed={filtro === "todas"}
            className={
              filtro === "todas"
                ? "active"
                : ""
            }
            onClick={() =>
              setFiltro("todas")
            }
          >
            Todas
          </button>

          <button
            type="button"
            aria-pressed={filtro === "pendentes"}
            className={
              filtro === "pendentes"
                ? "active"
                : ""
            }
            onClick={() =>
              setFiltro("pendentes")
            }
          >
            Pendentes
          </button>

          <button
            type="button"
            aria-pressed={filtro === "concluidas"}
            className={
              filtro === "concluidas"
                ? "active"
                : ""
            }
            onClick={() =>
              setFiltro("concluidas")
            }
          >
            Concluídas
          </button>

          <button
            type="button"
            aria-pressed={filtro === "atrasadas"}
            className={
              filtro === "atrasadas"
                ? "active"
                : ""
            }
            onClick={() =>
              setFiltro("atrasadas")
            }
          >
            Atrasadas
          </button>

        </div>

        <select
          aria-label="Filtrar por prioridade"
          value={prioridadeFiltro}
          onChange={(event) =>
            setPrioridadeFiltro(
              event.target.value
            )
          }
        >
          <option value="todas">
            Todas as prioridades
          </option>

          <option value="alta">
            🔴 Alta
          </option>

          <option value="media">
            🟡 Média
          </option>

          <option value="baixa">
            🟢 Baixa
          </option>
        </select>

      </div>

      {/* LISTA */}

      <div className="tasks-list">

        {tarefasFiltradas.length === 0 ? (

          <div className="tasks-empty">

            <span>🎉</span>

            <h3>
              Nenhuma tarefa encontrada
            </h3>

            <p>
              Tente mudar os filtros ou
              adicionar uma nova tarefa.
            </p>

          </div>

        ) : (

          tarefasFiltradas.map(
            (tarefa) => {

              const atrasada =
                estaAtrasada(tarefa);

              return (
                <article
                  className={`task-item ${
                    tarefa.concluida
                      ? "completed"
                      : ""
                  } ${
                    atrasada
                      ? "overdue"
                      : ""
                  }`}
                  key={tarefa.id}
                >

                  <button
                    type="button"
                    aria-pressed={tarefa.concluida}
                    aria-label={
                      tarefa.concluida
                        ? `Marcar ${tarefa.nome} como pendente`
                        : `Concluir ${tarefa.nome}`
                    }
                    className="task-checkbox"
                    onClick={() =>
                      alternarTarefa(
                        tarefa.id
                      )
                    }
                    title={
                      tarefa.concluida
                        ? "Marcar como pendente"
                        : "Concluir tarefa"
                    }
                  >
                    {tarefa.concluida
                      ? "✓"
                      : ""}
                  </button>

                  <div className="task-content">

                    <div className="task-title-row">

                      <h3>
                        {tarefa.nome}
                      </h3>

                      <span
                        className={`priority priority-${tarefa.prioridade}`}
                      >
                        {prioridadeTexto(
                          tarefa.prioridade
                        )}
                      </span>

                      {atrasada && (
                        <span className="overdue-badge">
                          Atrasada
                        </span>
                      )}

                    </div>

                    <div className="task-meta">

                      <span>
                        📚{" "}
                        {nomeMateria(
                          tarefa.materiaId
                        )}
                      </span>

                      <span>
                        📅{" "}
                        {formatarData(
                          tarefa.data
                        )}
                      </span>

                    </div>

                    {tarefa.descricao && (
                      <p>
                        {tarefa.descricao}
                      </p>
                    )}

                  </div>

                  <div className="task-actions">

                    <button
                      type="button"
                      onClick={() =>
                        editar(tarefa)
                      }
                      title="Editar"
                      aria-label={`Editar ${tarefa.nome}`}
                    >
                      ✏️
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        excluir(tarefa.id)
                      }
                      title="Excluir"
                      aria-label={`Excluir ${tarefa.nome}`}
                    >
                      🗑️
                    </button>

                  </div>

                </article>
              );
            }
          )

        )}

      </div>

    </div>
  );
}

export default Tasks;