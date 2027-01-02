import { describe, expect, it } from "vitest";
import {
  extrairBuildDasNotas,
  extrairVersaoDaRelease,
  temAtualizacao,
} from "../updateCheck.js";

describe("extrairBuildDasNotas", () => {
  it("extrai o build da linha 'build: N'", () => {
    expect(extrairBuildDasNotas("APK novo\nbuild: 42\n")).toBe(42);
  });
  it("aceita espaços e caixa alta", () => {
    expect(extrairBuildDasNotas("BUILD:   7  ")).toBe(7);
  });
  it("retorna null sem a linha ou com entrada inválida", () => {
    expect(extrairBuildDasNotas("sem build aqui")).toBeNull();
    expect(extrairBuildDasNotas(null)).toBeNull();
    expect(extrairBuildDasNotas(42)).toBeNull();
  });
});

describe("extrairVersaoDaRelease", () => {
  it("extrai a versão do título", () => {
    expect(extrairVersaoDaRelease({ name: "Planner v1.2.3", body: "" })).toBe("1.2.3");
  });
  it("cai para o corpo se o título não tiver versão", () => {
    expect(extrairVersaoDaRelease({ name: "android", body: "versão v0.9.1\nbuild: 3" })).toBe("0.9.1");
  });
  it("retorna null sem versão", () => {
    expect(extrairVersaoDaRelease({ name: "android", body: "build: 3" })).toBeNull();
    expect(extrairVersaoDaRelease(null)).toBeNull();
  });
});

describe("temAtualizacao", () => {
  it("só avisa se o publicado for estritamente maior", () => {
    expect(temAtualizacao(5, 6)).toBe(true);
    expect(temAtualizacao(6, 6)).toBe(false);
    expect(temAtualizacao(7, 6)).toBe(false);
  });
  it("valores inválidos não avisam", () => {
    expect(temAtualizacao(NaN, 6)).toBe(false);
    expect(temAtualizacao(5, null)).toBe(false);
    expect(temAtualizacao(5.5, 6)).toBe(false);
  });
});
