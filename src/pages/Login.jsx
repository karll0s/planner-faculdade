import { useState } from "react";
import { entrar } from "../firebase/auth";

function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");

  async function fazerLogin(event) {
    event.preventDefault();

    setErro("");

    try {
      await entrar(email, senha);

      console.log("Login realizado!");
    } catch (error) {
      console.error(error);

      setErro(
        "E-mail ou senha inválidos."
      );
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <h1>📚 UFC Planner</h1>

        <p>
          Entre na sua conta
        </p>

        <form onSubmit={fazerLogin}>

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
            placeholder="Sua senha"
            value={senha}
            onChange={(event) =>
              setSenha(event.target.value)
            }
            required
          />

          {erro && (
            <p className="auth-error">
              {erro}
            </p>
          )}

          <button type="submit">
            🔑 Entrar
          </button>

        </form>

      </div>
    </div>
  );
}

export default Login;