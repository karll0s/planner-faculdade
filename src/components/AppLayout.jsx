import { Outlet } from "react-router-dom";

import Header from "./Header";
import Sidebar from "./Sidebar";
import { usePlanner } from "../context/PlannerContext";

function AppLayout() {
  const { erro } = usePlanner();

  return (
    <div className="app">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <Header />

      <div className="app-layout">
        <Sidebar />

        <main className="main-content" id="conteudo">
          {erro && (
            <div className="app-error" role="alert">
              ⚠️ {erro}
            </div>
          )}

          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
