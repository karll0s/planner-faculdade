import { useMemo, useState } from "react";
import { usePlanner } from "../context/PlannerContext";

const FORMULARIO_INICIAL = {
  nome: "",
  materiaId: "",
  valor: "",
  peso: "1",
};

function Grades() {
  const {
    materias,
    notas,
    adicionarNota,
    editarNota,
    removerNota,
    carregando,
  } = usePlanner();

  const [formulario, setFormulario] =
    useState(FORMULARIO_INICIAL);

  const [editandoId, setEditandoId] =
    useState(null);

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
      alert("Digite o nome da avaliação.");
      return;
    }

    if (!formulario.materiaId) {
      alert("Selecione uma matéria.");
      return;
    }

    if (formulario.valor === "") {
      alert("Digite o valor da nota.");
      return;
    }

    const valor = Number(formulario.valor);
    const peso = Number(formulario.peso);

    if (
      Number.isNaN(valor) ||
      valor < 0 ||
      valor > 10
    ) {
      alert("A nota deve estar entre 0 e 10.");
      return;
    }

    if (
      Number.isNaN(peso) ||
      peso <= 0
    ) {
      alert("O peso precisa ser maior que 0.");
      return;
    }

    const dados = {
      nome: formulario.nome.trim(),
      materiaId: formulario.materiaId,
      valor,
      peso,
    };

    if (editandoId !== null) {
      editarNota(editandoId, dados);
    } else {
      adicionarNota(dados);
    }

    limpar();
  }

  function editar(nota) {
    setEditandoId(nota.id);

    setFormulario({
      nome: nota.nome || "",
      materiaId: String(nota.materiaId ?? ""),
      valor: String(nota.valor ?? ""),
      peso: String(nota.peso ?? "1"),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function limpar() {
    setFormulario({ ...FORMULARIO_INICIAL });
    setEditandoId(null);
  }

  function excluir(nota) {
    if (
      !window.confirm(
        `Excluir a avaliação "${nota.nome}"?`
      )
    ) {
      return;
    }

    removerNota(nota.id);

    if (editandoId === nota.id) {
      limpar();
    }
  }

  function situacao(media) {
    if (media === null) {
      return "Sem notas";
    }

    if (media >= 7) {
      return "Aprovado";
    }

    if (media >= 4) {
      return "Recuperação";
    }

    return "Reprovado";
  }

  const materiasComNotas = useMemo(() => {
    function calcularMedia(materiaId) {
      const notasMateria = notas.filter(
        (nota) =>
          String(nota.materiaId) ===
          String(materiaId)
      );

      if (notasMateria.length === 0) {
        return null;
      }

      let soma = 0;
      let pesos = 0;

      notasMateria.forEach((nota) => {
        const valor = Number(nota.valor) || 0;
        const peso = Number(nota.peso) || 1;

        soma += valor * peso;
        pesos += peso;
      });

      return pesos > 0 ? soma / pesos : null;
    }

    return materias.map((materia) => ({
      ...materia,
      media: calcularMedia(materia.id),
      notasMateria: notas.filter(
        (nota) =>
          String(nota.materiaId) ===
          String(materia.id)
      ),
    }));
  }, [materias, notas]);

  const mediaGeral = useMemo(() => {
    const comNotas =
      materiasComNotas.filter(
        (materia) =>
          materia.media !== null
      );

    if (comNotas.length === 0) {
      return null;
    }

    const soma = comNotas.reduce(
      (total, materia) =>
        total + materia.media,
      0
    );

    return soma / comNotas.length;
  }, [materiasComNotas]);

  if (carregando) {
    return (
      <div className="page">
        <h2>Carregando notas...</h2>
      </div>
    );
  }

  return (
    <div className="page grades-page">

      <div className="page-header">
        <h2>📊 Notas</h2>

        <p>
          Acompanhe seu desempenho em cada matéria.
        </p>
      </div>

      {/* RESUMO */}

      <div className="grades-summary">

        <div>
          <span>📊 Média geral</span>

          <strong>
            {mediaGeral !== null
              ? mediaGeral.toFixed(2)
              : "--"}
          </strong>
        </div>

        <div>
          <span>📚 Matérias</span>
          <strong>
            {materias.length}
          </strong>
        </div>

        <div>
          <span>📝 Avaliações</span>
          <strong>
            {notas.length}
          </strong>
        </div>

        <div>
          <span>🎯 Aprovadas</span>

          <strong>
            {
              materiasComNotas.filter(
                (materia) =>
                  materia.media >= 7
              ).length
            }
          </strong>
        </div>

      </div>

      {/* FORMULÁRIO */}

      <form
        id="nova-nota"
        className="grade-form"
        onSubmit={salvar}
      >

        <div className="grade-form-header">
          <h3>
            {editandoId !== null
              ? "✏️ Editar avaliação"
              : "➕ Nova avaliação"}
          </h3>

          <p>
            Cadastre uma prova, trabalho ou atividade.
          </p>
        </div>

        <div className="grade-form-grid">

          <label>
            Avaliação

            <input
              type="text"
              name="nome"
              value={formulario.nome}
              onChange={alterarCampo}
              placeholder="Ex: Prova 1"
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
                Selecione...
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
            Nota

            <input
              type="number"
              name="valor"
              value={formulario.valor}
              onChange={alterarCampo}
              min="0"
              max="10"
              step="0.01"
              placeholder="0–10"
              inputMode="decimal"
              enterKeyHint="next"
            />
          </label>

          <label>
            Peso

            <input
              type="number"
              name="peso"
              value={formulario.peso}
              onChange={alterarCampo}
              min="0.01"
              step="0.01"
              inputMode="decimal"
              enterKeyHint="done"
            />
          </label>

        </div>

        <div className="grade-form-actions">
          <button
            type="submit"
            className="primary-button"
          >
            {editandoId !== null
              ? "💾 Salvar alterações"
              : "➕ Adicionar nota"}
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

      {/* MATÉRIAS */}

      <div className="grades-list">

        {materiasComNotas.length === 0 ? (

          <div className="grades-empty">
            <span>📚</span>

            <h3>
              Nenhuma matéria cadastrada
            </h3>

            <p>
              Cadastre matérias antes de adicionar notas.
            </p>
          </div>

        ) : (

          materiasComNotas.map(
            (materia) => (

              <section
                className="grade-subject"
                key={materia.id}
              >

                <div className="grade-subject-header">

                  <div>
                    <h3>
                      {materia.nome}
                    </h3>

                    {materia.codigo && (
                      <span>
                        {materia.codigo}
                      </span>
                    )}
                  </div>

                  <div className="grade-result">

                    <strong>
                      {materia.media !== null
                        ? materia.media.toFixed(2)
                        : "--"}
                    </strong>

                    <span
                      className={
                        materia.media === null
                          ? ""
                          : materia.media >= 7
                          ? "status-approved"
                          : materia.media >= 4
                          ? "status-recovery"
                          : "status-failed"
                      }
                    >
                      {situacao(
                        materia.media
                      )}
                    </span>

                  </div>

                </div>

                {materia.notasMateria.length ===
                0 ? (

                  <div className="no-grades">
                    Nenhuma avaliação cadastrada.
                  </div>

                ) : (

                  <div className="grades-table">

                    {materia.notasMateria.map(
                      (nota) => (

                        <div
                          className="grade-row"
                          key={nota.id}
                        >

                          <div>
                            <strong>
                              {nota.nome}
                            </strong>

                            <span>
                              Peso{" "}
                              {nota.peso}
                            </span>
                          </div>

                          <strong>
                            {Number(
                              nota.valor
                            ).toFixed(2)}
                          </strong>

                          <span className="grade-row-actions">
                            <button
                              type="button"
                              onClick={() =>
                                editar(nota)
                              }
                              title="Editar nota"
                              aria-label={`Editar ${nota.nome}`}
                            >
                              ✏️
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                excluir(nota)
                              }
                              title="Excluir nota"
                              aria-label={`Excluir ${nota.nome}`}
                            >
                              🗑️
                            </button>
                          </span>

                        </div>

                      )
                    )}

                  </div>

                )}

              </section>

            )
          )

        )}

      </div>

    </div>
  );
}

export default Grades;