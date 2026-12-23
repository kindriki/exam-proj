import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID
};

if (Object.values(config).some(value => !value)) {
  document.querySelector("#message").textContent =
    "Заполни шесть полей Firebase в .env и перезапусти проект.";
  throw new Error("Firebase config incomplete");
}

const app = initializeApp(config);
export const auth = getAuth(app);
export const db = getFirestore(app);