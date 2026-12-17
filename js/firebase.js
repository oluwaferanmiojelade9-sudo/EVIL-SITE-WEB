import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCFMVriZQOzHVSN6NAisx-uZAAR_qXO_mE",
  authDomain: "evil-site.firebaseapp.com",
  databaseURL: "https://evil-site-default-rtdb.firebaseio.com/",
  projectId: "evil-site",
  storageBucket: "evil-site.firebasestorage.app",
  messagingSenderId: "40034867370",
  appId: "1:40034867370:web:7c50f7bc71bce3857358d3",
  measurementId: "G-Z45EHZWN44"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);
