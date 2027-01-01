import { useState } from "react";
import { usePlanner } from "../context/PlannerContext";

function Profile() {
  const {
    perfil,
    salvarPerfil,
    carregando,
  } = usePlanner();

  // null = ainda não editou: mostra o perfil carregado.
  // Ao digitar, guarda a edição separada.
  const [edicao, setEdicao] = useState(null);

  const formulario = edicao ?? {
    nome: perfil?.nome || "",
    curso: perfil?.curso || "",
    campus: perfil?.campus || "",
    semestre: perfil?.semestre || "",
  };

  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");


  function alterarCampo(event) {
    const { name, value } = event.target;

    setEdicao({
      ...formulario,
      [name]: value,
    });
  }


  async function salvar(event) {
    event.preventDefault();

    setMensagem("");
    setSalvando(true);

    try {
      await salvarPerfil({
        nome: formulario.nome.trim(),
        curso: formulario.curso.trim(),
        campus: formulario.campus.trim(),
        semestre: formulario.semestre.trim(),
      });

      setEdicao(null);
      setMensagem("✅ Perfil salvo com sucesso!");

    } catch {
      setMensagem(
        "❌ Não foi possível salvar o perfil."
      );

    } finally {
      setSalvando(false);
    }
  }


  if (carregando) {
    return (
      <div className="page">
        <h2>Carregando perfil...</h2>
      </div>
    );
  }


  return (
    <div className="page">

      <div className="page-header">
        <h2>👤 Meu perfil</h2>

        <p>
          Informações do aluno
        </p>
      </div>


      <form
        className="profile-form"
        onSubmit={salvar}
      >

        <label>
          Nome

          <input
            type="text"
            name="nome"
            value={formulario.nome}
            onChange={alterarCampo}
            placeholder="Seu nome"
            autoComplete="name"
            enterKeyHint="next"
          />
        </label>


        <label>
          Curso

          <input
            type="text"
            name="curso"
            value={formulario.curso}
            onChange={alterarCampo}
            placeholder="Ex: Sistemas de Informação"
            autoComplete="off"
            enterKeyHint="next"
          />
        </label>


        <label>
          Campus

          <input
            type="text"
            name="campus"
            value={formulario.campus}
            onChange={alterarCampo}
            placeholder="Ex: Crateús"
            autoComplete="address-level2"
            enterKeyHint="next"
          />
        </label>


        <label>
          Semestre

          <input
            type="text"
            name="semestre"
            value={formulario.semestre}
            onChange={alterarCampo}
            placeholder="Ex: 2º semestre"
            autoComplete="off"
            enterKeyHint="done"
          />
        </label>


        <button
          type="submit"
          disabled={salvando}
        >
          {salvando
            ? "Salvando..."
            : "💾 Salvar perfil"}
        </button>


        {mensagem && (
          <p
            className="profile-message"
            role="status"
          >
            {mensagem}
          </p>
        )}

      </form>

    </div>
  );
}

export default Profile;