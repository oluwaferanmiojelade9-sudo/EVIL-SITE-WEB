import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  ref,
  set,
  get
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");
const logoutBtn = document.getElementById("logoutBtn");

function showMessage(text) {
  if (message) message.textContent = text;
}

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      showMessage("Creating account...");

      await setPersistence(auth, browserLocalPersistence);

      const result = await createUserWithEmailAndPassword(
        auth, email, password
      );

      await set(ref(db, "users/" + result.user.uid), {
        username,
        email
      });

      window.location.replace("dashboard.html");

    } catch (error) {
      showMessage("Registration error: " + error.message);
    }
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      showMessage("Signing in...");

      await setPersistence(auth, browserLocalPersistence);

      await signInWithEmailAndPassword(auth, email, password);

      showMessage("Login successful. Opening dashboard...");

      window.location.replace("dashboard.html");

    } catch (error) {
      showMessage("Login error: " + error.message);
    }
  });
}

if (window.location.pathname.endsWith("dashboard.html")) {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      window.location.replace("login.html");
      return;
    }

    const welcome = document.getElementById("welcomeMessage");

    try {
      const snapshot = await get(ref(db, "users/" + user.uid));

      const username = snapshot.exists()
        ? snapshot.val().username
        : user.email;

      if (welcome) {
        welcome.textContent = "Welcome, " + username + "!";
      }
    } catch (error) {
      if (welcome) {
        welcome.textContent = "Welcome, " + user.email;
      }
    }
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.replace("login.html");
  });
}
