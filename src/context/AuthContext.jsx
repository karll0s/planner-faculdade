import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/auth";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const cancelar = onAuthStateChanged(
      auth,
      (usuarioAtual) => {
        setUsuario(usuarioAtual);
        setCarregando(false);
      },
      (error) => {
        // Sem este callback, um erro do Auth deixaria o app
        // preso na tela de "Carregando...".
        console.error("Erro de autenticação:", error);
        setUsuario(null);
        setCarregando(false);
      }
    );

    return cancelar;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        carregando,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
