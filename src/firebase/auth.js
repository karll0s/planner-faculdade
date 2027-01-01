import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import app from "./config";

const auth = getAuth(app);

export function cadastrar(email, senha) {
  return createUserWithEmailAndPassword(
    auth,
    email,
    senha
  );
}

export function entrar(email, senha) {
  return signInWithEmailAndPassword(
    auth,
    email,
    senha
  );
}

export function sair() {
  return signOut(auth);
}

// Traduz os códigos de erro do Firebase Auth para mensagens claras.
export function traduzirErroAuth(error) {
  switch (error?.code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "E-mail ou senha inválidos.";

    case "auth/invalid-email":
      return "Digite um e-mail válido.";

    case "auth/email-already-in-use":
      return "Este e-mail já está cadastrado.";

    case "auth/weak-password":
      return "A senha precisa ter pelo menos 6 caracteres.";

    case "auth/too-many-requests":
      return "Muitas tentativas. Aguarde um pouco e tente de novo.";

    case "auth/network-request-failed":
      return "Sem conexão. Verifique sua internet e tente de novo.";

    case "auth/unauthorized-domain":
      return "Este endereço ainda não foi autorizado no Firebase (Authentication → Configurações → Domínios autorizados).";

    default:
      return "Algo deu errado. Tente novamente.";
  }
}

export { auth };
