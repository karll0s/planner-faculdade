import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import {
  cadastrar,
  traduzirErroAuth,
} from "../firebase/auth";
import { salvarDados } from "../firebase/firestore";
import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const { usuario, carregando: carregandoAuth } =
    useAuth();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] =
    useState("");

  const [curso, setCurso] = useState(
    "Sistemas de Informação"
  );

  const [campus, setCampus] = useState("Crateús");

  const [semestre, setSemestre] = useState("");

  const [erro, setErro] = useState("");
  const [carregando, setCarregando] =
    useState(false);

  if (!carregandoAuth && usuario) {
    return <Navigate to="/" replace />;
  }

  async function fazerCadastro(event) {
    event.preventDefault();

    setErro("");

    if (senha !== confirmarSenha) {
      setErro("As senhas não são iguais.");
      return;
    }

    if (senha.length < 6) {
      setErro(
        "A senha precisa ter pelo menos 6 caracteres."
      );
      return;
    }

    setCarregando(true);

    try {
      const resultado = await cadastrar(
        email.trim(),
        senha
      );

      await salvarDados(resultado.user.uid, {
        perfil: {
          nome: nome.trim(),
          curso: curso.trim(),
          campus: campus.trim(),
          semestre: semestre.trim(),
        },

        materias: [],
        tarefas: [],
        notas: [],
      });

      navigate("/", { replace: true });
    } catch (error) {
      console.error(error);

      setErro(traduzirErroAuth(error));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>
          <img
            className="auth-logo"
            src={`${import.meta.env.BASE_URL}icon-192.png`}
            alt=""
          />
          Planner Universitário
        </h1>

        <p>Crie sua conta</p>

        <form onSubmit={fazerCadastro}>
          <label className="auth-field">
            Nome
            <input
              type="text"
              placeholder="Seu nome"
              autoComplete="name"
              value={nome}
              onChange={(event) =>
                setNome(event.target.value)
              }
              required
            />
          </label>

          <label className="auth-field">
            E-mail
            <input
              type="email"
              placeholder="Seu e-mail"
              autoComplete="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
            />
          </label>

          <label className="auth-field">
            Senha
            <input
              type="password"
              placeholder="Senha (mínimo 6 caracteres)"
              autoComplete="new-password"
              value={senha}
              onChange={(event) =>
                setSenha(event.target.value)
              }
              required
            />
          </label>

          <label className="auth-field">
            Confirmar senha
            <input
              type="password"
              placeholder="Confirme sua senha"
              autoComplete="new-password"
              value={confirmarSenha}
              onChange={(event) =>
                setConfirmarSenha(
                  event.target.value
                )
              }
              required
            />
          </label>

          <label className="auth-field">
            Curso
            <input
              type="text"
              placeholder="Curso"
              value={curso}
              onChange={(event) =>
                setCurso(event.target.value)
              }
              required
            />
          </label>

          <label className="auth-field">
            Campus
            <input
              type="text"
              placeholder="Campus"
              value={campus}
              onChange={(event) =>
                setCampus(event.target.value)
              }
              required
            />
          </label>

          <label className="auth-field">
            Semestre
            <input
              type="text"
              placeholder="Semestre (ex: 2º)"
              value={semestre}
              onChange={(event) =>
                setSemestre(event.target.value)
              }
              required
            />
          </label>

          {erro && (
            <p className="auth-error" role="alert">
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

        <p className="auth-switch">
          Já tem conta?{" "}
          <Link to="/login">Entrar</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
