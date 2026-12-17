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
const show = (id, text) => {
  const el = byId(id);
  if (el) el.textContent = text;
};

const registerForm = byId("registerForm");
const loginForm = byId("loginForm");
const logoutBtn = byId("logoutBtn");
const sellForm = byId("sellForm");

if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      show("message", "Creating account...");
      await setPersistence(auth, browserLocalPersistence);
      const username = byId("username").value.trim();
      const email = byId("email").value.trim();
      const password = byId("password").value;
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await set(ref(db, "users/" + result.user.uid), { username, email });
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

if (location.pathname.endsWith("dashboard.html")) {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      location.replace("login.html");
      return;
    }
    try {
      const snap = await get(ref(db, "users/" + user.uid));
      show("welcomeMessage", "Welcome, " +
        (snap.exists() ? snap.val().username : user.email) + "!");
    } catch {
      show("welcomeMessage", "Welcome, " + user.email + "!");
    }
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    location.replace("login.html");
  });
}

if (sellForm) {
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      location.replace("login.html");
      return;
    }

    sellForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        show("sellMessage", "Submitting listing...");
        const imageUrl = byId("productImage").value.trim();
        if (!imageUrl.startsWith("https://")) {
          throw new Error("Please use a secure https image URL.");
        }

        const productRef = push(ref(db, "pendingProducts"));
        await set(productRef, {
          name: byId("productName").value.trim(),
          price: Number(byId("productPrice").value),
          category: byId("productCategory").value.trim(),
          imageUrl,
          description: byId("productDescription").value.trim(),
          sellerUid: user.uid,
          sellerEmail: user.email || "",
          status: "pending",
          createdAt: Date.now()
        });

        sellForm.reset();
        show("sellMessage", "Submitted! Your listing is waiting for admin approval.");
      } catch (error) {
        show("sellMessage", "Could not submit: " + error.message);
      }
    }, { once: true });
  });
}

const productsBox = byId("products");
if (productsBox) {
  onValue(ref(db, "publicProducts"), (snapshot) => {
    productsBox.replaceChildren();

    if (!snapshot.exists()) {
      productsBox.textContent = "No approved products yet. Check back soon.";
      return;
    }

    snapshot.forEach((item) => {
      const product = item.val();
      const card = document.createElement("article");
      card.className = "product-card";

      const img = document.createElement("img");
      img.src = product.imageUrl;
      img.alt = product.name || "Product image";
      img.loading = "lazy";
      img.onerror = () => { img.style.display = "none"; };

      const name = document.createElement("h3");
      name.textContent = product.name || "Product";

      const price = document.createElement("p");
      price.className = "product-price";
      price.textContent = "₦" + Number(product.price || 0).toLocaleString("en-NG");

      const category = document.createElement("p");
      category.textContent = "Category: " + (product.category || "General");

      const description = document.createElement("p");
      description.textContent = product.description || "";

      card.append(img, name, price, category, description);
      productsBox.append(card);
    });
  }, (error) => {
    productsBox.textContent = "Could not load products: " + error.message;
  });
}
