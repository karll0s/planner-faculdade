import {
  NavLink,
} from "react-router-dom";

const itens = [
  {
    to: "/",
    icon: "🏠",
    nome: "Início",
  },
  {
    to: "/horarios",
    icon: "📅",
    nome: "Horários",
  },
  {
    to: "/materias",
    icon: "📚",
    nome: "Matérias",
  },
  {
    to: "/tarefas",
    icon: "📝",
    nome: "Tarefas",
  },
  {
    to: "/notas",
    icon: "📊",
    nome: "Notas",
  },
  {
    to: "/perfil",
    icon: "👤",
    nome: "Perfil",
  },
  {
    to: "/configuracoes",
    icon: "⚙️",
    nome: "Config.",
  },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <nav aria-label="Navegação principal">
        {itens.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              isActive
                ? "nav-item active"
                : "nav-item"
            }
          >
            <span
              className="nav-icon"
              aria-hidden="true"
            >
              {item.icon}
            </span>

            <span className="nav-label">
              {item.nome}
            </span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;