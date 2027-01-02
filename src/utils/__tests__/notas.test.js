import { describe, expect, it } from "vitest";

import {
  mediaDaMateria,
  mediaGeral,
  mediaPonderada,
  notasDaMateria,
  situacaoDaMedia,
} from "../notas.js";

describe("mediaPonderada", () => {
  it("sem notas devolve null (não 0)", () => {
    expect(mediaPonderada([])).toBeNull();
    expect(mediaPonderada(null)).toBeNull();
    expect(mediaPonderada(undefined)).toBeNull();
  });

  it("uma nota só é a própria média", () => {
    expect(mediaPonderada([{ valor: 8, peso: 1 }])).toBe(8);
    expect(mediaPonderada([{ valor: 0, peso: 3 }])).toBe(0);
  });

  it("pesos iguais viram média simples", () => {
    const notas = [
      { valor: 6, peso: 1 },
      { valor: 8, peso: 1 },
      { valor: 10, peso: 1 },
    ];

    expect(mediaPonderada(notas)).toBe(8);
  });

  it("respeita os pesos", () => {
    // (10*1 + 4*3) / 4 = 5,5
    const notas = [
      { valor: 10, peso: 1 },
      { valor: 4, peso: 3 },
    ];

    expect(mediaPonderada(notas)).toBe(5.5);
  });

  it("aceita peso fracionado", () => {
    // (9*0,5 + 5*1,5) / 2 = 6
    const notas = [
      { valor: 9, peso: 0.5 },
      { valor: 5, peso: 1.5 },
    ];

    expect(mediaPonderada(notas)).toBe(6);
  });

  it("aceita valor e peso como texto (formulário/Firestore antigo)", () => {
    const notas = [
      { valor: "7.5", peso: "2" },
      { valor: "5", peso: "1" },
    ];

    expect(mediaPonderada(notas)).toBeCloseTo(20 / 3);
  });

  it("peso ausente, zero ou inválido conta como 1", () => {
    const notas = [
      { valor: 10 },
      { valor: 4, peso: 0 },
      { valor: 4, peso: "abc" },
    ];

    expect(mediaPonderada(notas)).toBe(6);
  });

  it("valor ausente ou inválido conta como 0", () => {
    const notas = [{ peso: 1 }, { valor: "abc", peso: 1 }, { valor: 9, peso: 1 }];

    expect(mediaPonderada(notas)).toBe(3);
  });

  it("soma de pesos não positiva devolve null", () => {
    // Peso negativo não entra pela interface (validação exige > 0), mas
    // um dado antigo/editado à mão não pode gerar média absurda.
    expect(mediaPonderada([{ valor: 8, peso: -2 }])).toBeNull();
  });
});

describe("notasDaMateria / mediaDaMateria", () => {
  const notas = [
    { materiaId: "a", valor: 8, peso: 1 },
    { materiaId: "b", valor: 2, peso: 1 },
    { materiaId: "a", valor: 6, peso: 1 },
  ];

  it("filtra só as notas da matéria", () => {
    expect(notasDaMateria(notas, "a")).toHaveLength(2);
    expect(mediaDaMateria(notas, "a")).toBe(7);
    expect(mediaDaMateria(notas, "b")).toBe(2);
  });

  it("compara ids como texto (número x string)", () => {
    const comIdNumerico = [{ materiaId: 42, valor: 9, peso: 1 }];

    expect(mediaDaMateria(comIdNumerico, "42")).toBe(9);
    expect(mediaDaMateria(notas, "inexistente")).toBeNull();
  });

  it("lista de notas vazia/ausente devolve null", () => {
    expect(mediaDaMateria([], "a")).toBeNull();
    expect(mediaDaMateria(undefined, "a")).toBeNull();
    expect(notasDaMateria(undefined, "a")).toEqual([]);
  });
});

describe("mediaGeral", () => {
  it("sem matérias com notas devolve null", () => {
    expect(mediaGeral([])).toBeNull();
    expect(mediaGeral([{ media: null }, { media: null }])).toBeNull();
    expect(mediaGeral(undefined)).toBeNull();
  });

  it("é a média simples das médias, ignorando quem não tem notas", () => {
    const materias = [{ media: 8 }, { media: null }, { media: 6 }];

    expect(mediaGeral(materias)).toBe(7);
  });

  it("média 0 conta (matéria com notas zeradas não é 'sem notas')", () => {
    expect(mediaGeral([{ media: 0 }, { media: 10 }])).toBe(5);
  });
});

describe("situacaoDaMedia", () => {
  it("null é 'Sem notas'", () => {
    expect(situacaoDaMedia(null)).toBe("Sem notas");
  });

  it("7 ou mais aprova, incluindo o limite exato", () => {
    expect(situacaoDaMedia(7)).toBe("Aprovado");
    expect(situacaoDaMedia(10)).toBe("Aprovado");
  });

  it("de 4 até menos de 7 é recuperação, incluindo o limite exato", () => {
    expect(situacaoDaMedia(4)).toBe("Recuperação");
    expect(situacaoDaMedia(6.99)).toBe("Recuperação");
  });

  it("abaixo de 4 reprova, incluindo 0", () => {
    expect(situacaoDaMedia(3.99)).toBe("Reprovado");
    expect(situacaoDaMedia(0)).toBe("Reprovado");
  });
});
