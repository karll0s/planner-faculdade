import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { cadastrar } from "../firebase/auth";
import { salvarDados } from "../firebase/firestore";

function Register() {
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [curso, setCurso] = useState(
    "Sistemas de Informação"
  );

  const [campus, setCampus] = useState(
    "Crateús"
  );

  const [semestre, setSemestre] = useState("");

  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);


  async function fazerCadastro(event) {
    event.preventDefault();

    setErro("");
    setCarregando(true);


    // =========================
    // VALIDAÇÕES
    // =========================

    if (senha !== confirmarSenha) {
      setErro("As senhas não são iguais.");
      setCarregando(false);
      return;
    }

    if (senha.length < 6) {
      setErro(
        "A senha precisa ter pelo menos 6 caracteres."
      );

      setCarregando(false);
      return;
    }


    try {

      // =========================
      // CRIAR CONTA
      // =========================

      const resultado =
        await cadastrar(email, senha);

      const usuario = resultado.user;


      // =========================
      // CRIAR PERFIL
      // =========================

      await salvarDados(usuario.uid, {

        perfil: {
          nome,
          curso,
          campus,
          semestre,
        },

        materias: [],
        tarefas: [],
        notas: [],

      });


      console.log(
        "✅ Conta e perfil criados!"
      );


      // =========================
      // IR PARA O PLANNER
      // =========================

      navigate("/");

    } catch (error) {

      console.error(error);


      if (
        error.code ===
        "auth/email-already-in-use"
      ) {

        setErro(
          "Este e-mail já está cadastrado."
        );

      } else if (
        error.code ===
        "auth/invalid-email"
      ) {

        setErro(
          "Digite um e-mail válido."
        );

      } else if (
        error.code ===
        "auth/weak-password"
      ) {

        setErro(
          "A senha é muito fraca."
        );

      } else {

        setErro(
          "Não foi possível criar a conta."
        );

      }

    } finally {

      setCarregando(false);

    }
  }


  return (
    <div className="auth-page">

      <div className="auth-card">

        <h1>📚 UFC Planner</h1>

        <p>
          Crie sua conta
        </p>


        <form onSubmit={fazerCadastro}>


          <input
            type="text"
            placeholder="Seu nome"
            value={nome}
            onChange={(event) =>
              setNome(event.target.value)
            }
            required
          />


          <input
            type="email"
            placeholder="Seu e-mail"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            required
          />


          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(event) =>
              setSenha(event.target.value)
            }
            required
          />


          <input
            type="password"
            placeholder="Confirme sua senha"
            value={confirmarSenha}
            onChange={(event) =>
              setConfirmarSenha(
                event.target.value
              )
            }
            required
          />


          <input
            type="text"
            placeholder="Curso"
            value={curso}
            onChange={(event) =>
              setCurso(event.target.value)
            }
            required
          />


          <input
            type="text"
            placeholder="Campus"
            value={campus}
            onChange={(event) =>
              setCampus(event.target.value)
            }
            required
          />


          <input
            type="text"
            placeholder="Semestre (ex: 2º)"
            value={semestre}
            onChange={(event) =>
              setSemestre(event.target.value)
            }
            required
          />


          {erro && (
            <p className="auth-error">
              {erro}
            </p>
          )}


          <button
            type="submit"
            disabled={carregando}
          >
            {carregando
              ? "Criando conta..."
              : "➕ Criar conta"}
          </button>

        </form>

      </div>

    </div>
  );
}

export default Register;