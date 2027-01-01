import { useEffect, useState } from "react";
import {
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { sair } from "../firebase/auth";

// Destinos do dia a dia ficam a um toque do polegar; o restante
// (notas, perfil, configurações e sair) mora na folha "Mais".
const principais = [
  { to: "/", icon: "🏠", nome: "Início" },
  { to: "/horarios", icon: "📅", nome: "Horários" },
  { to: "/tarefas", icon: "📝", nome: "Tarefas" },
  { to: "/materias", icon: "📚", nome: "Matérias" },
];

const secundarios = [
  {
    to: "/notas",
    icon: "📊",
    nome: "Notas",
    descricao: "Avaliações e médias",
  },
  {
    to: "/perfil",
    icon: "👤",
    nome: "Perfil",
    descricao: "Nome, curso e semestre",
  },
  {
    to: "/configuracoes",
    icon: "⚙️",
    nome: "Configurações",
    descricao: "Tema, cores e horários",
  },
];

function MobileNav() {
  const [abertoEm, setAbertoEm] = useState(null);
  const { pathname } = useLocation();
  // A folha só está aberta na página em que foi aberta:
  // trocar de rota fecha sozinha, sem efeito colateral.
  const maisAberto = abertoEm === pathname;
  const setMaisAberto = (abrir) =>
    setAbertoEm(abrir ? pathname : null);
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const emSecundaria = secundarios.some(
    (item) => item.to === pathname
  );

  // Fecha a folha com a tecla Escape.
  useEffect(() => {
    if (!maisAberto) return undefined;

    function aoTeclar(event) {
      if (event.key === "Escape") {
        setAbertoEm(null);
      }
    }

    document.addEventListener("keydown", aoTeclar);
    return () =>
      document.removeEventListener("keydown", aoTeclar);
  }, [maisAberto]);

  async function fazerLogout() {
    try {
      await sair();
      navigate("/login");
    } catch (error) {
      console.error("Erro ao sair:", error);
    }
  }

  return (
    <>
      {maisAberto && (
        <button
          type="button"
          className="mobile-sheet-backdrop"
          aria-label="Fechar menu Mais"
          onClick={() => setMaisAberto(false)}
        />
      )}

      {maisAberto && (
        <div
          className="mobile-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Mais opções"
        >
          <div
            className="mobile-sheet-handle"
            aria-hidden="true"
          />

          {usuario?.email && (
            <p className="mobile-sheet-user">
              {usuario.email}
            </p>
          )}

          <nav aria-label="Mais destinos">
            {secundarios.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? "mobile-sheet-item active"
                    : "mobile-sheet-item"
                }
              >
                <span aria-hidden="true">{item.icon}</span>
                <span className="mobile-sheet-text">
                  <strong>{item.nome}</strong>
                  <small>{item.descricao}</small>
                </span>
                <span
                  className="mobile-sheet-chevron"
                  aria-hidden="true"
                >
                  ›
                </span>
              </NavLink>
            ))}

            <button
              type="button"
              className="mobile-sheet-item mobile-sheet-logout"
              onClick={fazerLogout}
            >
              <span aria-hidden="true">🚪</span>
              <span className="mobile-sheet-text">
                <strong>Sair</strong>
                <small>Encerrar a sessão neste aparelho</small>
              </span>
            </button>
          </nav>
        </div>
      )}

      <nav
        className="mobile-nav"
        aria-label="Navegação principal"
      >
        {principais.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              isActive
                ? "mobile-nav-item active"
                : "mobile-nav-item"
            }
          >
            <span
              className="mobile-nav-icon"
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span>{item.nome}</span>
          </NavLink>
        ))}

        <button
          type="button"
          className={
            emSecundaria || maisAberto
              ? "mobile-nav-item active"
              : "mobile-nav-item"
          }
          aria-expanded={maisAberto}
          aria-haspopup="dialog"
          onClick={() => setMaisAberto(!maisAberto)}
        >
          <span
            className="mobile-nav-icon"
            aria-hidden="true"
          >
            ☰
          </span>
          <span>Mais</span>
        </button>
      </nav>
    </>
  );
}

export default MobileNav;
