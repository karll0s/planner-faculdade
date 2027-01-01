import { useMemo, useState } from "react";
import { usePlanner } from "../context/PlannerContext";
import SubjectCard from "../components/SubjectCard";

const DIAS = [
  { id: "segunda", nome: "Segunda" },
  { id: "terca", nome: "Terça" },
  { id: "quarta", nome: "Quarta" },
  { id: "quinta", nome: "Quinta" },
  { id: "sexta", nome: "Sexta" },
  { id: "sabado", nome: "Sábado" },
];

const CORES = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
];

const HORARIO_VAZIO = {
  dia: "segunda",
  inicio: "18:00",
  fim: "20:00",
};

const FORMULARIO_INICIAL = {
  nome: "",
  codigo: "",
  professor: "",
  sala: "",
  cor: "#6366f1",
  horarios: [
    {
      ...HORARIO_VAZIO,
    },
  ],
};

function Subjects() {
  const {
    materias,
    adicionarMateria,
    editarMateria,
    removerMateria,
    carregando,
  } = usePlanner();

  const [formulario, setFormulario] =
    useState(FORMULARIO_INICIAL);

  const [editandoId, setEditandoId] =
    useState(null);

  const [busca, setBusca] = useState("");

  const materiasFiltradas = useMemo(() => {
    const termo = busca
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (!termo) return materias;

    return materias.filter((materia) =>
      [materia.nome, materia.codigo, materia.professor]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .includes(termo)
    );
  }, [materias, busca]);

  function alterarCampo(event) {
    const { name, value } = event.target;

    setFormulario((atual) => ({
      ...atual,
      [name]: value,
    }));
  }

  function alterarHorario(index, campo, valor) {
    setFormulario((atual) => {
      const horarios = [...atual.horarios];

      horarios[index] = {
        ...horarios[index],
        [campo]: valor,
      };

      return {
        ...atual,
        horarios,
      };
    });
  }

  function adicionarHorario() {
    setFormulario((atual) => ({
      ...atual,
      horarios: [
        ...atual.horarios,
        {
          ...HORARIO_VAZIO,
        },
      ],
    }));
  }

  function removerHorario(index) {
    if (formulario.horarios.length === 1) {
      return;
    }

    setFormulario((atual) => ({
      ...atual,
      horarios: atual.horarios.filter(
        (_, i) => i !== index
      ),
    }));
  }

  function limparFormulario() {
    setFormulario({
      ...FORMULARIO_INICIAL,
      horarios: [
        {
          ...HORARIO_VAZIO,
        },
      ],
    });

    setEditandoId(null);
  }

  function salvar(event) {
    event.preventDefault();

    if (!formulario.nome.trim()) {
      alert("Digite o nome da matéria.");
      return;
    }

    for (const horario of formulario.horarios) {
      if (horario.inicio >= horario.fim) {
        alert(
          "O horário de início precisa ser antes do fim."
        );
        return;
      }
    }

    const dados = {
      ...formulario,
      nome: formulario.nome.trim(),
      codigo: formulario.codigo.trim(),
      professor: formulario.professor.trim(),
      sala: formulario.sala.trim(),
    };

    if (editandoId !== null) {
      editarMateria(editandoId, dados);
    } else {
      adicionarMateria(dados);
    }

    limparFormulario();
  }

  function editar(materia) {
    setEditandoId(materia.id);

    setFormulario({
      nome: materia.nome || "",
      codigo: materia.codigo || "",
      professor: materia.professor || "",
      sala: materia.sala || "",
      cor: materia.cor || "#6366f1",

      horarios:
        materia.horarios?.length > 0
          ? materia.horarios
          : [
              {
                dia: materia.dia || "segunda",
                inicio:
                  materia.inicio || "18:00",
                fim:
                  materia.fim || "20:00",
              },
            ],
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function excluir(id) {
    const confirmar = window.confirm(
      "Excluir esta matéria? As notas dela também serão apagadas e as tarefas ficarão sem matéria."
    );

    if (!confirmar) return;

    removerMateria(id);

    if (editandoId === id) {
      limparFormulario();
    }
  }

  if (carregando) {
    return (
      <div className="page">
        <h2>Carregando matérias...</h2>
      </div>
    );
  }

  return (
    <div className="page subjects-page">

      <div className="page-header">
        <h2>📚 Matérias</h2>

        <p>
          Organize suas disciplinas e horários.
        </p>
      </div>

      {/* FORMULÁRIO */}

      <form
        id="nova-materia"
        className="subject-form"
        onSubmit={salvar}
      >

        <div className="subject-form-header">
          <div>
            <h3>
              {editandoId !== null
                ? "✏️ Editar matéria"
                : "➕ Nova matéria"}
            </h3>

            <p>
              Preencha as informações da disciplina.
            </p>
          </div>
        </div>

        <div className="form-grid">

          <label>
            Nome da matéria

            <input
              type="text"
              name="nome"
              value={formulario.nome}
              onChange={alterarCampo}
              placeholder="Ex: Programação Orientada a Objetos"
              autoComplete="off"
              enterKeyHint="next"
            />
          </label>

          <label>
            Código

            <input
              type="text"
              name="codigo"
              value={formulario.codigo}
              onChange={alterarCampo}
              placeholder="Ex: TI001"
              autoComplete="off"
              autoCapitalize="characters"
              enterKeyHint="next"
            />
          </label>

          <label>
            Professor

            <input
              type="text"
              name="professor"
              value={formulario.professor}
              onChange={alterarCampo}
              placeholder="Nome do professor"
              autoComplete="off"
              enterKeyHint="next"
            />
          </label>

          <label>
            Sala

            <input
              type="text"
              name="sala"
              value={formulario.sala}
              onChange={alterarCampo}
              placeholder="Ex: Sala 12"
              autoComplete="off"
              enterKeyHint="done"
            />
          </label>

        </div>

        {/* HORÁRIOS */}

        <div className="subject-schedules">

          <div className="schedule-form-title">
            <div>
              <h4>⏰ Horários</h4>
              <p>
                Uma matéria pode ter várias aulas.
              </p>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={adicionarHorario}
            >
              + Adicionar horário
            </button>
          </div>

          <div className="schedule-form-list">

            {formulario.horarios.map(
              (horario, index) => (

                <div
                  className="schedule-form-row"
                  key={index}
                >

                  <select
                    aria-label="Dia da aula"
                    value={horario.dia}
                    onChange={(event) =>
                      alterarHorario(
                        index,
                        "dia",
                        event.target.value
                      )
                    }
                  >

                    {DIAS.map((dia) => (
                      <option
                        key={dia.id}
                        value={dia.id}
                      >
                        {dia.nome}
                      </option>
                    ))}

                  </select>

                  <input
                    type="time"
                    aria-label="Horário de início"
                    value={horario.inicio}
                    onChange={(event) =>
                      alterarHorario(
                        index,
                        "inicio",
                        event.target.value
                      )
                    }
                  />

                  <span>até</span>

                  <input
                    type="time"
                    aria-label="Horário de fim"
                    value={horario.fim}
                    onChange={(event) =>
                      alterarHorario(
                        index,
                        "fim",
                        event.target.value
                      )
                    }
                  />

                  {formulario.horarios.length >
                    1 && (
                    <button
                      type="button"
                      className="remove-schedule"
                      onClick={() =>
                        removerHorario(index)
                      }
                      title="Remover horário"
                      aria-label="Remover este horário"
                    >
                      ×
                    </button>
                  )}

                </div>
              )
            )}

          </div>
        </div>

        {/* COR */}

        <div className="subject-color">

          <div>
            <strong>🎨 Cor da matéria</strong>
            <span>
              Escolha uma cor para identificar a disciplina.
            </span>
          </div>

          <div className="color-options">

            {CORES.map((cor) => (
              <button
                type="button"
                key={cor}
                className={`color-option ${
                  formulario.cor === cor
                    ? "selected"
                    : ""
                }`}
                style={{
                  backgroundColor: cor,
                }}
                onClick={() =>
                  setFormulario((atual) => ({
                    ...atual,
                    cor,
                  }))
                }
                aria-label={`Escolher cor ${cor}`}
              />
            ))}

          </div>

        </div>

        {/* BOTÕES */}

        <div className="subject-form-actions">

          <button
            type="submit"
            className="primary-button"
          >
            {editandoId !== null
              ? "💾 Salvar alterações"
              : "➕ Adicionar matéria"}
          </button>

          {editandoId !== null && (
            <button
              type="button"
              className="secondary-button"
              onClick={limparFormulario}
            >
              Cancelar
            </button>
          )}

        </div>

      </form>

      {/* LISTA */}

      <div className="subjects-list">

        <div className="subjects-list-header">
          <div>
            <h3>Suas matérias</h3>
            <p>
              {materias.length}{" "}
              {materias.length === 1
                ? "matéria cadastrada"
                : "matérias cadastradas"}
            </p>
          </div>
        </div>

        {materias.length > 0 && (
          <label className="search-field">
            <span className="sr-only">
              Buscar matéria
            </span>
            <input
              type="search"
              value={busca}
              onChange={(event) =>
                setBusca(event.target.value)
              }
              placeholder="🔎 Buscar por nome, código ou professor..."
            />
          </label>
        )}

        {materias.length === 0 ? (

          <div className="subjects-empty">
            <span>📚</span>

            <h3>
              Nenhuma matéria ainda
            </h3>

            <p>
              Cadastre sua primeira matéria acima.
            </p>
          </div>

        ) : (

          <div className="subjects-cards">

            {materiasFiltradas.map((materia) => (

              <SubjectCard
                key={materia.id}
                materia={materia}
                onEdit={editar}
                onDelete={excluir}
              />

            ))}

          </div>

        )}

        {materias.length > 0 &&
          materiasFiltradas.length === 0 && (
            <div className="subjects-empty">
              <span>🔎</span>
              <h3>Nenhuma matéria encontrada</h3>
              <p>
                Tente outro termo de busca.
              </p>
            </div>
          )}

      </div>

    </div>
  );
}

export default Subjects;