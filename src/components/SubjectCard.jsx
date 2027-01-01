function SubjectCard({
  materia,
  onEdit,
  onDelete,
}) {
  const dias = {
    segunda: "Segunda",
    terca: "Terça",
    quarta: "Quarta",
    quinta: "Quinta",
    sexta: "Sexta",
    sabado: "Sábado",
  };

  const horarios =
    materia.horarios?.length > 0
      ? materia.horarios
      : materia.dia
        ? [
            {
              dia: materia.dia,
              inicio: materia.inicio,
              fim: materia.fim,
            },
          ]
        : [];

  return (
    <article
      className="subject-card"
      style={{
        "--subject-color":
          materia.cor || "#6366f1",
      }}
    >

      <div className="subject-card-top">

        <div className="subject-color-dot" />

        <div className="subject-card-title">

          <h3>{materia.nome}</h3>

          {materia.codigo && (
            <span>
              {materia.codigo}
            </span>
          )}

        </div>

      </div>

      <div className="subject-card-info">

        {materia.professor && (
          <span>
            👨‍🏫 {materia.professor}
          </span>
        )}

        {materia.sala && (
          <span>
            🏫 {materia.sala}
          </span>
        )}

      </div>

      <div className="subject-card-schedules">

        {horarios.map(
          (horario, index) => (
            <div
              className="subject-card-schedule"
              key={index}
            >
              <strong>
                {dias[horario.dia] ||
                  horario.dia}
              </strong>

              <span>
                {horario.inicio} –{" "}
                {horario.fim}
              </span>
            </div>
          )
        )}

      </div>

      <div className="subject-card-actions">

        <button
          type="button"
          onClick={() => onEdit(materia)}
          aria-label={`Editar ${materia.nome}`}
        >
          ✏️ Editar
        </button>

        <button
          type="button"
          onClick={() =>
            onDelete(materia.id)
          }
          aria-label={`Excluir ${materia.nome}`}
        >
          🗑️ Excluir
        </button>

      </div>

    </article>
  );
}

export default SubjectCard;