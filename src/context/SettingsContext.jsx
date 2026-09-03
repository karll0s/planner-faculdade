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

  let tema = configuracoes.tema;

  if (tema === "automatico") {
    const prefereEscuro =
      window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;

    tema = prefereEscuro
      ? "escuro"
      : "claro";
  }

  root.dataset.tema = tema;

  root.style.setProperty(
    "--cor-destaque",
    configuracoes.corDestaque
  );

  root.classList.toggle(
    "modo-compacto",
    configuracoes.modoCompacto
  );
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