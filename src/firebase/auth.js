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

export { auth };