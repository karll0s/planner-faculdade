import { initializeApp } from "firebase/app";

// Configuração pública do app web no Firebase. A apiKey de um app web
// não é um segredo: quem protege os dados são as regras do Firestore
// (veja firestore.rules) e os domínios autorizados no Firebase Auth.
const firebaseConfig = {
  apiKey: "AIzaSyAtAzl6iglabaFm393IKPML6bXhG7N8_mI",
  authDomain: "planner-ufc.firebaseapp.com",
  projectId: "planner-ufc",
  storageBucket: "planner-ufc.firebasestorage.app",
  messagingSenderId: "606248036433",
  appId: "1:606248036433:web:028a950911d71648aab070",
};

const app = initializeApp(firebaseConfig);

export default app;