import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
} from "firebase/firestore";

import app from "./config";

const db = getFirestore(app);


// =========================
// CARREGAR DADOS
// =========================

export async function carregarDados(uid) {
  const referencia = doc(db, "users", uid);

  const resultado = await getDoc(referencia);

  if (resultado.exists()) {
    return resultado.data();
  }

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

  await setDoc(
    referencia,
    dados,
    {
      merge: true,
    }
  );
}


// =========================
// OBSERVAR DADOS
// =========================

export function observarDados(uid, callback) {
  const referencia = doc(db, "users", uid);

  return onSnapshot(
    referencia,
    (snapshot) => {

      if (snapshot.exists()) {

        callback(snapshot.data());

      } else {

        callback({
          perfil: {
            nome: "",
            curso: "Sistemas de Informação",
            campus: "Crateús",
            semestre: "",
          },

          materias: [],
          tarefas: [],
          notas: [],
        });

      }

    },
    (error) => {

      console.error(
        "❌ Erro ao observar Firestore:",
        error
      );

    }
  );
}


export { db };