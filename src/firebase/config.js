import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyAtAzl6iglabaFm393IKPML6bXhG7N8_mI",
  authDomain: "planner-ufc.firebaseapp.com",
  projectId: "planner-ufc",
  storageBucket: "planner-ufc.firebasestorage.app",
  messagingSenderId: "606248036433",
  appId: "1:606248036433:web:028a950911d71648aab070",
};

const app = initializeApp(firebaseConfig);

console.log("🔥 Firebase conectado!");

export default app;