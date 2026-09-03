import { useEffect, useState } from "react";
import { usePlanner } from "../context/PlannerContext";

function Profile() {
  const {
    perfil,
    salvarPerfil,
    carregando,
  } = usePlanner();

  const [formulario, setFormulario] = useState({
    nome: "",
    curso: "",
    campus: "",
    semestre: "",
  });

  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  // Quando o perfil terminar de carregar,
  // coloca os dados no formulário.
  useEffect(() => {
    if (!carregando) {
      setFormulario({
        nome: perfil?.nome || "",
        curso: perfil?.curso || "",
        campus: perfil?.campus || "",
        semestre: perfil?.semestre || "",
      });
    }
  }, [perfil, carregando]);


  function alterarCampo(event) {
    const { name, value } = event.target;

    setFormulario((atual) => ({
      ...atual,
      [name]: value,
    }));
  }


  async function salvar(event) {
    event.preventDefault();

    setMensagem("");
    setSalvando(true);

    try {
      await salvarPerfil(formulario);

      setMensagem("✅ Perfil salvo com sucesso!");

    } catch (error) {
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
          <p className="profile-message">
            {mensagem}
          </p>
        )}

      </form>

    </div>
  );
}

export default Profile;