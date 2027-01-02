import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { entrar, traduzirErroAuth } from "../firebase/auth";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { usuario, carregando: carregandoAuth } =
    useAuth();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);

  // Já logado? Não faz sentido ficar na tela de login.
  if (!carregandoAuth && usuario) {
    return <Navigate to="/" replace />;
  }

  async function fazerLogin(event) {
    event.preventDefault();

    setErro("");
    setEntrando(true);

    try {
      await entrar(email.trim(), senha);

      navigate("/", { replace: true });
    } catch (error) {
      console.error(error);

      setErro(traduzirErroAuth(error));
    } finally {
      setEntrando(false);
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

        <p>Entre na sua conta</p>

        <form onSubmit={fazerLogin}>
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
              placeholder="Sua senha"
              autoComplete="current-password"
              value={senha}
              onChange={(event) =>
                setSenha(event.target.value)
              }
              required
            />
          </label>

          {erro && (
            <p className="auth-error" role="alert">
              {erro}
            </p>
          )}

          <button type="submit" disabled={entrando}>
            {entrando ? "Entrando..." : "🔑 Entrar"}
          </button>
        </form>

        <p className="auth-switch">
          Ainda não tem conta?{" "}
          <Link to="/cadastro">Criar conta</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
