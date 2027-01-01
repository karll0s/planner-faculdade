import { initializeApp } from "firebase/app";

// Configuração pública do app web no Firebase. A apiKey de um app web
// não é um segredo: quem protege os dados são as regras do Firestore
// (veja firestore.rules) e os domínios autorizados no Firebase Auth.
const firebaseConfig = {
  apiKey: "AIzaSyD-7xLLbeKo15r9xGYlxPgybi91trjlTRo",
  authDomain: "meu-planner-universitario.firebaseapp.com",
  projectId: "meu-planner-universitario",
  storageBucket: "meu-planner-universitario.firebasestorage.app",
  messagingSenderId: "204277522243",
  appId: "1:204277522243:web:133c41e10a540b661dd9f6"
};

const app = initializeApp(firebaseConfig);

export default app;