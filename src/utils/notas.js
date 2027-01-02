// Cálculos de notas e médias do Planner.
//
// Lógica pura, sem React nem Firebase: recebe as notas como elas vêm do
// Firestore ({ materiaId, valor, peso }) e devolve números. Fica separada
// das páginas para poder ser testada (ver __tests__/notas.test.js) e para
// a Home e a página de Notas calcularem do mesmo jeito.

/**
 * Média ponderada de uma lista de notas.
 *
 * Sem notas, devolve null (a interface mostra "Sem notas" em vez de 0).
 * Valor ausente/inválido conta como 0 e peso ausente/inválido/zero conta
 * como 1 — é o comportamento que as páginas já tinham com dados antigos
 * ou incompletos do Firestore.
 */
export function mediaPonderada(notas) {
  if (!notas || notas.length === 0) {
    return null;
  }

  let soma = 0;
  let pesos = 0;

  notas.forEach((nota) => {
    const valor = Number(nota.valor) || 0;
    const peso = Number(nota.peso) || 1;

    soma += valor * peso;
    pesos += peso;
  });

  return pesos > 0 ? soma / pesos : null;
}

/** Notas de uma matéria (ids comparados como texto: Firestore x formulário). */
export function notasDaMateria(notas, materiaId) {
  return (notas ?? []).filter(
    (nota) => String(nota.materiaId) === String(materiaId),
  );
}

/** Média ponderada de uma matéria, ou null se ela ainda não tem notas. */
export function mediaDaMateria(notas, materiaId) {
  return mediaPonderada(notasDaMateria(notas, materiaId));
}

/**
 * Média geral: média simples das médias das matérias que têm notas.
 * Matérias sem notas (media null) ficam de fora; sem nenhuma, null.
 */
export function mediaGeral(materiasComMedia) {
  const comNotas = (materiasComMedia ?? []).filter(
    (materia) => materia.media !== null,
  );

  if (comNotas.length === 0) {
    return null;
  }

  const soma = comNotas.reduce(
    (total, materia) => total + materia.media,
    0,
  );

  return soma / comNotas.length;
}

/** Situação a partir da média: >= 7 aprovado, >= 4 recuperação, senão reprovado. */
export function situacaoDaMedia(media) {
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
