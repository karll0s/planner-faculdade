import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { usePlanner } from "../context/PlannerContext";

const DIAS = [
  {
    id: "domingo",
    nome: "Domingo",
    curto: "Dom",
  },
  {
    id: "segunda",
    nome: "Segunda",
    curto: "Seg",
  },
  {
    id: "terca",
    nome: "Terça",
    curto: "Ter",
  },
  {
    id: "quarta",
    nome: "Quarta",
    curto: "Qua",
  },
  {
    id: "quinta",
    nome: "Quinta",
    curto: "Qui",
  },
  {
    id: "sexta",
    nome: "Sexta",
    curto: "Sex",
  },
  {
    id: "sabado",
    nome: "Sábado",
    curto: "Sáb",
  },
];

function formatarHora(hora, formato) {
  if (formato === "24h") {
    return `${String(hora).padStart(2, "0")}:00`;
  }

  if (hora === 0) return "12 AM";
  if (hora < 12) return `${hora} AM`;
  if (hora === 12) return "12 PM";

  return `${hora - 12} PM`;
}

function minutosDoHorario(horario) {
  if (!horario) return 0;

  const [hora, minuto] = horario
    .split(":")
    .map(Number);

  return hora * 60 + minuto;
}

function Schedule() {
  const {
    materias,
    configuracoes,
    carregando,
  } = usePlanner();

  const horaInicio =
    Number(configuracoes?.horaInicio ?? 7);

  const horaFim =
    Number(configuracoes?.horaFim ?? 23);

  const formatoHora =
    configuracoes?.formatoHora ?? "24h";

  const primeiroDia =
    configuracoes?.primeiroDiaSemana ??
    "segunda";

  const diaHojeId =
    DIAS[new Date().getDay()].id;

  // No celular a grade vira lista por dia; começa no dia de hoje.
  const [diaSelecionado, setDiaSelecionado] =
    useState(diaHojeId);

  /*
   * Organiza os dias de acordo com
   * a configuração escolhida.
   */

  const diasOrdenados = useMemo(() => {
    if (primeiroDia === "domingo") {
      return DIAS;
    }

    return [
      DIAS[1],
      DIAS[2],
      DIAS[3],
      DIAS[4],
      DIAS[5],
      DIAS[6],
      DIAS[0],
    ];
  }, [primeiroDia]);

  /*
   * Transforma as matérias em aulas.
   * Também mantém compatibilidade com
   * o formato antigo.
   */

  const aulas = useMemo(() => {
    const resultado = [];

    materias.forEach((materia) => {
      if (
        Array.isArray(materia.horarios) &&
        materia.horarios.length > 0
      ) {
        materia.horarios.forEach(
          (horario, index) => {
            resultado.push({
              id: `${materia.id}-${index}`,
              materia,
              dia:
                horario.dia ||
                horario.diaSemana,
              inicio: horario.inicio,
              fim: horario.fim,
            });
          }
        );

        return;
      }

      if (
        materia.dia &&
        materia.inicio &&
        materia.fim
      ) {
        resultado.push({
          id: materia.id,
          materia,
          dia: materia.dia,
          inicio: materia.inicio,
          fim: materia.fim,
        });
      }
    });

    return resultado;
  }, [materias]);

  const aulasDoDia = useMemo(
    () =>
      aulas
        .filter((aula) => aula.dia === diaSelecionado)
        .sort((a, b) =>
          String(a.inicio).localeCompare(String(b.inicio))
        ),
    [aulas, diaSelecionado]
  );

  /*
   * Horários exibidos na lateral.
   */

  const horas = useMemo(() => {
    const resultado = [];

    for (
      let hora = horaInicio;
      hora <= horaFim;
      hora++
    ) {
      resultado.push(hora);
    }

    return resultado;
  }, [horaInicio, horaFim]);

  /*
   * Impede configurações inválidas.
   */

  const configuracaoValida =
    horaInicio < horaFim;

  if (carregando) {
    return (
      <div className="page">
        <h2>
          Carregando horários...
        </h2>
      </div>
    );
  }

  return (
    <div className="page schedule-page">

      <div className="page-header">
        <h2>📅 Horários</h2>

        <p>
          Sua semana organizada em um só
          lugar.
        </p>
      </div>

      {!configuracaoValida && (
        <div className="schedule-warning">
          ⚠️ O horário inicial precisa ser
          menor que o horário final.
          <br />
          Ajuste isso em
          <strong> Configurações</strong>.
        </div>
      )}

      {configuracaoValida && (
        <>
          {/* VISÃO POR DIA (celular) */}
          <div className="schedule-mobile">
            <div
              className="day-picker"
              role="tablist"
              aria-label="Dia da semana"
            >
              {diasOrdenados.map((dia) => (
                <button
                  key={dia.id}
                  type="button"
                  role="tab"
                  aria-selected={dia.id === diaSelecionado}
                  className={
                    dia.id === diaSelecionado
                      ? "day-chip active"
                      : "day-chip"
                  }
                  onClick={() => setDiaSelecionado(dia.id)}
                >
                  <span>{dia.curto}</span>
                  {dia.id === diaHojeId && (
                    <small>hoje</small>
                  )}
                </button>
              ))}
            </div>

            {aulasDoDia.length === 0 ? (
              <div className="empty-state">
                <span>🌴</span>
                <p>
                  Nenhuma aula{" "}
                  {diaSelecionado === diaHojeId
                    ? "hoje"
                    : "neste dia"}
                  .
                </p>
                <Link
                  className="dashboard-link"
                  to="/materias#nova-materia"
                >
                  Cadastrar matéria
                </Link>
              </div>
            ) : (
              <ol className="day-class-list">
                {aulasDoDia.map((aula) => (
                  <li
                    key={aula.id}
                    className="day-class"
                    style={{
                      "--subject-color":
                        aula.materia.cor || "#8b5cf6",
                    }}
                  >
                    <div className="day-class-time">
                      <strong>{aula.inicio}</strong>
                      <span>{aula.fim}</span>
                    </div>
                    <div className="day-class-info">
                      <strong>{aula.materia.nome}</strong>
                      <span>
                        {[
                          aula.materia.codigo,
                          aula.materia.sala
                            ? `📍 ${aula.materia.sala}`
                            : null,
                          aula.materia.professor,
                        ]
                          .filter(Boolean)
                          .join(" · ") ||
                          "Sem sala cadastrada"}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="schedule-wrapper">

            <div
              className="schedule-grid"
              style={{
                "--quantidade-dias":
                  diasOrdenados.length,
                "--quantidade-horas":
                  horas.length,
              }}
            >

              {/* CANTO VAZIO */}

              <div className="schedule-corner" />

              {/* CABEÇALHO DOS DIAS */}

              {diasOrdenados.map(
                (dia) => (
                  <div
                    key={dia.id}
                    className={`schedule-day-header${
                      dia.id === diaHojeId
                        ? " today"
                        : ""
                    }`}
                    aria-current={
                      dia.id === diaHojeId
                        ? "date"
                        : undefined
                    }
                  >
                    <span className="day-full">
                      {dia.nome}
                    </span>

                    <span className="day-short">
                      {dia.curto}
                    </span>
                  </div>
                )
              )}

              {/* HORAS + COLUNAS */}

              {horas.map((hora) => (
                <div
                  key={hora}
                  className="schedule-row"
                >

                  <div className="schedule-hour">
                    {formatarHora(
                      hora,
                      formatoHora
                    )}
                  </div>

                  {diasOrdenados.map(
                    (dia) => (
                      <div
                        key={`${dia.id}-${hora}`}
                        className={`schedule-cell${
                          dia.id === diaHojeId
                            ? " today"
                            : ""
                        }`}
                      />
                    )
                  )}

                </div>
              ))}

              {/* AULAS */}

              <div className="schedule-classes">

                {aulas.map((aula) => {
                  const diaIndex =
                    diasOrdenados.findIndex(
                      (dia) =>
                        dia.id === aula.dia
                    );

                  if (
                    diaIndex === -1 ||
                    !aula.inicio ||
                    !aula.fim
                  ) {
                    return null;
                  }

                  const inicio =
                    minutosDoHorario(
                      aula.inicio
                    );

                  const fim =
                    minutosDoHorario(
                      aula.fim
                    );

                  const inicioGrade =
                    horaInicio * 60;

                  const fimGrade =
                    horaFim * 60;

                  /*
                   * Não mostra aula totalmente
                   * fora do intervalo configurado.
                   */

                  if (
                    fim <= inicioGrade ||
                    inicio >= fimGrade
                  ) {
                    return null;
                  }

                  const inicioVisivel =
                    Math.max(
                      inicio,
                      inicioGrade
                    );

                  const fimVisivel =
                    Math.min(
                      fim,
                      fimGrade
                    );

                  const minutosDesdeInicio =
                    inicioVisivel -
                    inicioGrade;

                  const duracao =
                    fimVisivel -
                    inicioVisivel;

                  const top =
                    (minutosDesdeInicio /
                      60) *
                    60;

                  const altura =
                    (duracao / 60) * 60;

                  return (
                    <div
                      key={aula.id}
                      className="schedule-class"
                      style={{
                        left: `calc(110px + ${diaIndex} * ((100% - 110px) / ${diasOrdenados.length}))`,
                        width: `calc((100% - 110px) / ${diasOrdenados.length})`,
                        top: `${top}px`,
                        height: `${Math.max(
                          altura - 4,
                          30
                        )}px`,
                        "--subject-color":
                          aula.materia
                            .cor ||
                          "#8b5cf6",
                      }}
                    >

                      <strong>
                        {aula.materia.nome}
                      </strong>

                      {aula.materia.codigo && (
                        <small>
                          {
                            aula.materia
                              .codigo
                          }
                        </small>
                      )}

                      <span>
                        {aula.inicio} –{" "}
                        {aula.fim}
                      </span>

                      {aula.materia
                        .sala && (
                        <small>
                          📍{" "}
                          {
                            aula.materia
                              .sala
                          }
                        </small>
                      )}

                    </div>
                  );
                })}

              </div>

            </div>

          </div>

          {/* LEGENDA */}

          {materias.length > 0 && (
            <div className="schedule-legend">

              <h3>
                📚 Matérias
              </h3>

              <div className="schedule-legend-list">

                {materias.map(
                  (materia) => (
                    <div
                      key={materia.id}
                      className="schedule-legend-item"
                    >
                      <span
                        className="legend-color"
                        style={{
                          background:
                            materia.cor ||
                            "#8b5cf6",
                        }}
                      />

                      <span>
                        {materia.nome}
                      </span>
                    </div>
                  )
                )}

              </div>

            </div>
          )}

          {materias.length === 0 && (
            <div className="empty-state">
              <h3>
                📚 Nenhuma matéria
              </h3>

              <p>
                Cadastre suas matérias para
                começar a montar seu horário.
              </p>
              <Link
                className="dashboard-link"
                to="/materias#nova-materia"
              >
                Cadastrar matéria
              </Link>
            </div>
          )}
        </>
      )}

    </div>
  );
}

export default Schedule;