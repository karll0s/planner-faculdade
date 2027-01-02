import { useAuth } from "../context/AuthContext";
import { sair } from "../firebase/auth";
import { Link, useNavigate } from "react-router-dom";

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

      <Link
        className="header-title"
        to="/"
        aria-label="Planner Universitário — ir para o início"
      >
        <span className="header-logo" aria-hidden="true">
          <img
            src={`${import.meta.env.BASE_URL}icon-192.png`}
            alt=""
          />
        </span>
        <span className="header-name">
          Planner Universitário
        </span>
      </Link>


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