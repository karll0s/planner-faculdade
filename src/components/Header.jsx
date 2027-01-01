import { useAuth } from "../context/AuthContext";
import { sair } from "../firebase/auth";
import { useNavigate } from "react-router-dom";

function Header() {
  const { usuario } = useAuth();

  const navigate = useNavigate();

  async function fazerLogout() {
    try {
      await sair();
      navigate("/login");
    } catch (error) {
      console.error(
        "Erro ao sair:",
        error
      );
    }
  }

  return (
    <header className="header">

      <div className="header-title">

        <h1>📚 UFC Planner</h1>

        <span>2.0</span>

      </div>


      {usuario && (

        <div className="header-user">

          <span className="user-email">
            {usuario.email}
          </span>

          <button
            type="button"
            onClick={fazerLogout}
            title="Sair"
            aria-label="Sair da conta"
          >
            <span aria-hidden="true">🚪</span>
            <span className="logout-text">
              Sair
            </span>
          </button>

        </div>

      )}

    </header>
  );
}

export default Header;