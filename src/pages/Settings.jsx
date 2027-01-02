import { useState } from "react";
import {
  usePlanner,
  configuracoesPadrao,
} from "../context/PlannerContext";

function Settings() {
  const {
    configuracoes,
    salvarConfiguracoes,
    carregando,
  } = usePlanner();

  // null = ainda não editou: mostra as configurações salvas.
  const [edicao, setEdicao] = useState(null);

  const formulario = edicao ?? configuracoes;

  const [salvando, setSalvando] =
    useState(false);

  const [mensagem, setMensagem] =
    useState("");

  function alterarCampo(event) {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setEdicao({
      ...formulario,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    });
  }

  function alterarNumero(event) {
    const {
      name,
      value,
    } = event.target;

    setEdicao({
      ...formulario,
      [name]: Number(value),
    });
  }

  async function salvar(event) {
    event.preventDefault();

    if (
      Number(formulario.horaInicio) >=
      Number(formulario.horaFim)
    ) {
      setMensagem(
        "❌ O horário inicial precisa ser menor que o horário final."
      );
      return;
    }

    setSalvando(true);
    setMensagem("");

    try {
      await salvarConfiguracoes(
        formulario
      );

      setEdicao(null);
      setMensagem(
        "✅ Configurações salvas!"
      );
    } catch {
      setMensagem(
        "❌ Erro ao salvar configurações."
      );
    } finally {
      setSalvando(false);
    }
  }

  function restaurarPadrao() {
    setEdicao({ ...configuracoesPadrao });
    setMensagem(
      "Valores padrão restaurados. Clique em salvar para aplicar."
    );
  }

  if (carregando) {
    return (
      <div className="page">
        <h2>
          Carregando configurações...
        </h2>
      </div>
    );
  }

  return (
    <div className="page settings-page">

      <div className="page-header">
        <h2>⚙️ Configurações</h2>

        <p>
          Personalize o funcionamento do
          seu Planner.
        </p>
      </div>

      <form
        className="settings-form"
        onSubmit={salvar}
      >

        {/* APARÊNCIA */}

        <section className="settings-section">

          <div className="settings-section-header">
            <div>
              <h3>🎨 Aparência</h3>

              <p>
                Personalize a aparência do
                Planner.
              </p>
            </div>
          </div>

          <div className="settings-grid">

            <label className="settings-field">
              <span>Tema</span>

              <select
                name="tema"
                value={formulario.tema}
                onChange={alterarCampo}
              >
                <option value="escuro">
                  🌙 Escuro
                </option>

                <option value="claro">
                  ☀️ Claro
                </option>

                <option value="automatico">
                  💻 Automático
                </option>
              </select>
            </label>

            <label className="settings-field">
              <span>
                Cor de destaque
              </span>

              <div className="color-swatches">
                {[
                  ["Teal", "#2DD4BF"],
                  ["Teal claro", "#5EEAD4"],
                  ["Roxo aurora", "#7C5CFF"],
                  ["Azul aurora", "#38BDF8"],
                  ["Índigo", "#818CF8"],
                  ["Menta", "#34D399"],
                ].map(([nome, cor]) => (
                  <button
                    key={cor}
                    type="button"
                    title={nome}
                    aria-label={`Cor de destaque: ${nome}`}
                    className={
                      formulario.corDestaque?.toLowerCase() ===
                      cor.toLowerCase()
                        ? "swatch ativa"
                        : "swatch"
                    }
                    style={{ background: cor }}
                    onClick={() =>
                      setEdicao({
                        ...formulario,
                        corDestaque: cor,
                      })
                    }
                  />
                ))}
              </div>
            </label>

          </div>

        </section>

        {/* CALENDÁRIO */}

        <section className="settings-section">

          <div className="settings-section-header">
            <div>
              <h3>📅 Calendário</h3>

              <p>
                Configure como seus horários
                aparecem.
              </p>
            </div>
          </div>

          <div className="settings-grid">

            <label className="settings-field">
              <span>
                Primeiro dia da semana
              </span>

              <select
                name="primeiroDiaSemana"
                value={
                  formulario.primeiroDiaSemana
                }
                onChange={alterarCampo}
              >
                <option value="segunda">
                  Segunda-feira
                </option>

                <option value="domingo">
                  Domingo
                </option>
              </select>
            </label>

            <label className="settings-field">
              <span>
                Formato de horário
              </span>

              <select
                name="formatoHora"
                value={
                  formulario.formatoHora
                }
                onChange={alterarCampo}
              >
                <option value="24h">
                  24 horas
                </option>

                <option value="12h">
                  12 horas
                </option>
              </select>
            </label>

          </div>

        </section>

        {/* GRADE DE HORÁRIOS */}

        <section className="settings-section">

          <div className="settings-section-header">
            <div>
              <h3>🕐 Grade de horários</h3>

              <p>
                Escolha o intervalo mostrado
                na página de horários.
              </p>
            </div>
          </div>

          <div className="settings-grid">

            <label className="settings-field">
              <span>
                Horário inicial
              </span>

              <select
                name="horaInicio"
                value={
                  formulario.horaInicio
                }
                onChange={alterarNumero}
              >
                {Array.from(
                  { length: 24 },
                  (_, hora) => (
                    <option
                      key={hora}
                      value={hora}
                    >
                      {String(hora).padStart(
                        2,
                        "0"
                      )}
                      :00
                    </option>
                  )
                )}
              </select>
            </label>

            <label className="settings-field">
              <span>
                Horário final
              </span>

              <select
                name="horaFim"
                value={
                  formulario.horaFim
                }
                onChange={alterarNumero}
              >
                {Array.from(
                  { length: 24 },
                  (_, hora) => (
                    <option
                      key={hora}
                      value={hora}
                    >
                      {String(hora).padStart(
                        2,
                        "0"
                      )}
                      :00
                    </option>
                  )
                )}
              </select>
            </label>

          </div>

        </section>

        {/* COMPACTO */}

        <section className="settings-section">

          <div className="settings-section-header">
            <div>
              <h3>📱 Interface</h3>

              <p>
                Ajuste a quantidade de
                informações exibidas.
              </p>
            </div>
          </div>

          <label className="settings-toggle">

            <div>
              <strong>
                Modo compacto
              </strong>

              <small>
                Diminui espaçamentos e deixa
                mais informações visíveis.
              </small>
            </div>

            <input
              type="checkbox"
              name="modoCompacto"
              checked={
                formulario.modoCompacto
              }
              onChange={alterarCampo}
            />

            <span className="toggle-slider" />

          </label>

        </section>

        {/* BOTÕES */}

        <div className="settings-actions">

          <button
            type="button"
            className="secondary-button"
            onClick={restaurarPadrao}
          >
            ↩️ Restaurar padrão
          </button>

          <button
            type="submit"
            disabled={salvando}
          >
            {salvando
              ? "Salvando..."
              : "💾 Salvar configurações"}
          </button>

        </div>

        {mensagem && (
          <p
            className="settings-message"
            role="status"
          >
            {mensagem}
          </p>
        )}

      </form>

    </div>
  );
}

export default Settings;