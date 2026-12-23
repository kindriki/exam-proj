import { createUserWithEmailAndPassword, signInWithEmailAndPassword,
         signOut } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase-config.js";

const form = document.querySelector("form");
const pass = form.elements.password;
const submit = form.querySelector('[type="submit"]');
const show = document.querySelector("#show");
const message = document.querySelector("#message");
const registering = form.id === "register-form";
submit.disabled = false;
if (!registering && location.search === "?created") {
  message.textContent = "Аккаунт создан. Войдите в систему.";
}

show.onclick = () => {
  const hidden = pass.type === "password";
  pass.type = hidden ? "text" : "password";
  show.textContent = hidden ? "Скрыть" : "Показать";
};

const errors = {
  "auth/email-already-in-use": "Этот email уже зарегистрирован",
  "auth/invalid-email": "Проверьте email",
  "auth/weak-password": "Слишком слабый пароль",
  "auth/invalid-credential": "Неверный email или пароль",
  "auth/wrong-password": "Неверный email или пароль",
  "auth/user-not-found": "Неверный email или пароль",
  "auth/operation-not-allowed": "Включите Email/Password в Firebase",
  "auth/network-request-failed": "Проверьте подключение к сети",
  "permission-denied": "Проверьте правила Firestore для users"
};

form.onsubmit = async event => {
  event.preventDefault();
  submit.disabled = true;
  message.textContent = "";
  const email = form.elements.email.value.trim();
  const password = pass.value;
  try {
    if (registering) {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", user.uid), { email: user.email, role: "user" });
      await signOut(auth);
      location.replace("./index.html?created");
      return;
    }
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    const profile = await getDoc(doc(db, "users", user.uid));
    if (profile.data()?.role === "admin") {
      location.replace("./admin.html");
      return;
    }
    await signOut(auth);
    message.textContent = "Нет доступа";
  } catch (error) {
    await signOut(auth).catch(console.error);
    message.textContent = errors[error.code] || "Ошибка Firebase " + error.code;
  } finally {
    submit.disabled = false;
  }
};