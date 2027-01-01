import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
} from "firebase/firestore";

import app from "./config";

const db = getFirestore(app);

// Dados iniciais de uma conta nova (documento users/{uid}).
export function dadosPadrao() {
  return {
    perfil: {
      nome: "",
      curso: "Sistemas de Informação",
      campus: "Crateús",
      semestre: "",
    },

    materias: [],
    tarefas: [],
    notas: [],
  };
}

// =========================
// SALVAR DADOS
// =========================

export async function salvarDados(uid, dados) {
  const referencia = doc(db, "users", uid);

  await setDoc(referencia, dados, {
    merge: true,
  });
}

// =========================
// OBSERVAR DADOS
// =========================

// onDados recebe os dados sempre que o documento muda (inclusive em
// outro aparelho). onErro é chamado se a leitura falhar — sem ele, a
// tela ficaria em "Carregando..." para sempre.
export function observarDados(uid, onDados, onErro) {
  const referencia = doc(db, "users", uid);

  return onSnapshot(
    referencia,
    (snapshot) => {
      onDados(
        snapshot.exists()
          ? snapshot.data()
          : dadosPadrao()
      );
    },
    (error) => {
      console.error(
        "Erro ao observar Firestore:",
        error
      );

      if (onErro) {
        onErro(error);
      }
    }
  );
}

export { db };
