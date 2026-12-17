import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  ref,
  set
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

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
      showMessage("Creating your account...");

      const result = await createUserWithEmailAndPassword(
        auth, email, password
      );

      await set(ref(db, "users/" + result.user.uid), {
        username: username,
        email: email
      });

      showMessage("Account created successfully!");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 1200);

    } catch (error) {
      showMessage(error.message);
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

      await signInWithEmailAndPassword(auth, email, password);

      showMessage("Login successful!");

      setTimeout(() => {
        window.location.href = "index.html";
      }, 1000);

    } catch (error) {
      showMessage(error.message);
    }
  });
}
