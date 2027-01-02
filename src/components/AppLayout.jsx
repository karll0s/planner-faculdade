import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Header from "./Header";
import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";
import UpdateBanner from "./UpdateBanner";
import { usePlanner } from "../context/PlannerContext";

function AppLayout() {
  const { erro } = usePlanner();
  const { pathname, hash } = useLocation();

  // Cada página começa do topo: no celular, trocar de aba e cair
  // no meio da rolagem anterior confunde mais do que ajuda.
  useEffect(() => {
    if (hash) {
      // A página interna é lazy: espera ela montar para achar a âncora.
      const alvo = document.querySelector(hash);
      if (alvo) {
        alvo.scrollIntoView({ block: "start" });
        return;
      }
      const timer = setTimeout(() => {
        document
          .querySelector(hash)
          ?.scrollIntoView({ block: "start" });
      }, 350);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0 });
    return undefined;
  }, [pathname, hash]);

  return (
    <div className="app">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <Header />

      <div className="app-layout">
        <Sidebar />

        <main className="main-content" id="conteudo">
          <UpdateBanner />

          {erro && (
            <div className="app-error" role="alert">
              ⚠️ {erro}
            </div>
          )}

          <Outlet />
        </main>
      </div>

      <MobileNav />
    </div>
  );
}

export default AppLayout;
