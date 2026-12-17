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
  ref, set, get, push, onValue
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

const byId = (id) => document.getElementById(id);

const show = (id, message) => {
  const element = byId(id);
  if (element) element.textContent = message;
};

const registerForm = byId("registerForm");
const loginForm = byId("loginForm");
const logoutBtn = byId("logoutBtn");
const sellForm = byId("sellForm");

let signedInUser = null;
let authReady = false;

onAuthStateChanged(auth, (user) => {
  signedInUser = user;
  authReady = true;

  if (location.pathname.endsWith("dashboard.html")) {
    if (!user) {
      location.replace("login.html");
      return;
    }

    get(ref(db, "users/" + user.uid))
      .then((snapshot) => {
        const username = snapshot.exists()
          ? snapshot.val().username
          : user.email;

        show("welcomeMessage", "Welcome, " + username + "!");
      })
      .catch(() => {
        show("welcomeMessage", "Welcome, " + user.email + "!");
      });
  }

  if (sellForm && !user) {
    location.replace("login.html");
  }
});

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      show("message", "Creating account...");

      await setPersistence(auth, browserLocalPersistence);

      const username = byId("username").value.trim();
      const email = byId("email").value.trim();
      const password = byId("password").value;

      const result = await createUserWithEmailAndPassword(
        auth, email, password
      );

      await set(ref(db, "users/" + result.user.uid), {
        username,
        email
      });

      location.replace("dashboard.html");
    } catch (error) {
      show("message", "Registration error: " + error.message);
    }
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      show("message", "Signing in...");

      await setPersistence(auth, browserLocalPersistence);

      await signInWithEmailAndPassword(
        auth,
        byId("email").value.trim(),
        byId("password").value
      );

      location.replace("dashboard.html");
    } catch (error) {
      show("message", "Login error: " + error.message);
    }
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    location.replace("login.html");
  });
}

// SELL PRODUCT: only product name and price are required.
if (sellForm) {
  sellForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      if (!authReady) {
        show("sellMessage", "Please wait. Checking your account...");
        return;
      }

      if (!signedInUser) {
        location.replace("login.html");
        return;
      }

      const name = byId("productName").value.trim();
      const price = Number(byId("productPrice").value);

      if (!name) {
        throw new Error("Enter the product name.");
      }

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error("Enter a valid price.");
      }

      show("sellMessage", "Submitting your product...");

      const productRef = push(ref(db, "pendingProducts"));

      await set(productRef, {
        name,
        price,
        sellerUid: signedInUser.uid,
        sellerEmail: signedInUser.email || "",
        status: "pending",
        createdAt: Date.now()
      });

      sellForm.reset();

      show(
        "sellMessage",
        "Product submitted successfully. It is waiting for administrator approval."
      );
    } catch (error) {
      show("sellMessage", "Could not submit: " + error.message);
    }
  });
}

// DISPLAY APPROVED PRODUCTS: name and price only.
const productsBox = byId("products");

if (productsBox) {
  onValue(
    ref(db, "publicProducts"),
    (snapshot) => {
      productsBox.replaceChildren();

      if (!snapshot.exists()) {
        productsBox.textContent = "No approved products yet.";
        return;
      }

      snapshot.forEach((item) => {
        const product = item.val();

        const card = document.createElement("article");
        card.className = "product-card";

        const name = document.createElement("h3");
        name.textContent = product.name || "Product";

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent =
          "₦" + Number(product.price || 0).toLocaleString("en-NG");

        card.append(name, price);
        productsBox.append(card);
      });
    },
    (error) => {
      productsBox.textContent =
        "Could not load products: " + error.message;
    }
  );
}
