
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBVIbrgdpqau1Ns5PKjHYTqpCCrfE4Rfyw",
  authDomain: "toolora-board-games.firebaseapp.com",
  databaseURL: "https://toolora-board-games-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "toolora-board-games",
  storageBucket: "toolora-board-games.firebasestorage.app",
  messagingSenderId: "1015504041279",
  appId: "1:5504041279:web:6d6200af10499abd384f8a",
  measurementId: "G-1XGFFY76T3"
};

const app = initializeApp(firebaseConfig);

export const db = getDatabase(app);
export const auth = getAuth(app);
export default app;
