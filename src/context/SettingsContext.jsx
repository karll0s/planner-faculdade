import {
  createContext,
  useContext,
  useEffect,
} from "react";

import { usePlanner } from "./PlannerContext";

const SettingsContext = createContext();

export function SettingsProvider({ children }) {
  const { configuracoes } = usePlanner();

  useEffect(() => {
    const root = document.documentElement;
    const consultaTema = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    function aplicarTema() {
      let tema = configuracoes.tema;

      if (tema === "automatico") {
        tema = consultaTema.matches
          ? "escuro"
          : "claro";
      }

      root.dataset.tema = tema;
      // Faz controles nativos (calendário, scrollbar) acompanharem o tema.
      root.style.colorScheme =
        tema === "claro" ? "light" : "dark";
    }

    aplicarTema();

    // No tema automático, acompanha a troca de tema do sistema
    // sem precisar recarregar a página.
    if (configuracoes.tema === "automatico") {
      consultaTema.addEventListener(
        "change",
        aplicarTema
      );
    }

    root.style.setProperty(
      "--cor-destaque",
      configuracoes.corDestaque
    );

    root.classList.toggle(
      "modo-compacto",
      configuracoes.modoCompacto
    );

    return () => {
      consultaTema.removeEventListener(
        "change",
        aplicarTema
      );
    };
  }, [configuracoes]);

  return (
    <SettingsContext.Provider
      value={{ configuracoes }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
