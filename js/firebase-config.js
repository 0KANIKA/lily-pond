import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBqcy85zMZwvBMz7xq10HG4fuWzKUebBqY",
  authDomain: "kanika-lily-pond.firebaseapp.com",
  projectId: "kanika-lily-pond",
  storageBucket: "kanika-lily-pond.firebasestorage.app",
  messagingSenderId: "227898869358",
  appId: "1:227898869358:web:3dbbf703ac1be26b8e087f",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export { app, auth, db, googleProvider };
