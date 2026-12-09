import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import {
  onAuthStateChanged,
  signInAnonymously,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { auth, db } from "./firebase-config.js";

const liliesCollection = collection(db, "lilies");
const privateWishesCollection = collection(db, "privateWishes");

function requireString(value, maxLength) {
  const text = String(value ?? "").trim();
  if (text.length > maxLength) throw new Error(`Field exceeds ${maxLength} characters.`);
  return text;
}

function normalizeWishInput(input) {
  const name = requireString(input.name, 100);
  const message = requireString(input.message, 2000);
  const dedicationUrl = requireString(input.dedicationUrl, 2048);
  const color = requireString(input.color, 30);
  if (!message && !dedicationUrl) throw new Error("A message or dedication link is required.");
  return { name, message, dedicationUrl, color };
}

export async function ensureAnonymousVisitor() {
  if (auth.currentUser) return auth.currentUser;
  return new Promise((resolve, reject) => {
    let unsubscribe;
    unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe?.();
      if (user) {
        resolve(user);
        return;
      }
      try {
        const result = await signInAnonymously(auth);
        resolve(result.user);
      } catch (error) {
        reject(error);
      }
    }, reject);
  });
}

export async function saveWish(input, isPrivate) {
  const wish = normalizeWishInput(input);
  await ensureAnonymousVisitor();
  const lilyRef = doc(liliesCollection);

  if (isPrivate) {
    const batch = writeBatch(db);
    batch.set(lilyRef, {
      isPrivate: true,
      color: wish.color,
      createdAt: serverTimestamp(),
      name: "",
      message: "",
      dedicationUrl: "",
    });
    batch.set(doc(privateWishesCollection, lilyRef.id), {
      name: wish.name,
      message: wish.message,
      dedicationUrl: wish.dedicationUrl,
    });
    await batch.commit();
    return {
      id: lilyRef.id,
      isPrivate: true,
      private: true,
      color: wish.color,
      name: "",
      message: "",
      dedicationUrl: "",
    };
  }

  await setDoc(lilyRef, {
    isPrivate: false,
    color: wish.color,
    createdAt: serverTimestamp(),
    name: wish.name,
    message: wish.message,
    dedicationUrl: wish.dedicationUrl,
  });
  return {
    id: lilyRef.id,
    isPrivate: false,
    private: false,
    color: wish.color,
    name: wish.name,
    message: wish.message,
    dedicationUrl: wish.dedicationUrl,
  };
}

function snapshotWish(snapshot) {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    isPrivate: data.isPrivate === true,
    private: data.isPrivate === true,
    color: data.color || "pink",
    name: data.isPrivate ? "" : data.name || "",
    message: data.isPrivate ? "" : data.message || "",
    dedicationUrl: data.isPrivate ? "" : data.dedicationUrl || "",
    createdAt: data.createdAt || null,
  };
}

export function subscribeToLilies(onChange, onError) {
  return onSnapshot(query(liliesCollection), (snapshot) => {
    onChange(snapshot.docs.map(snapshotWish));
  }, onError);
}

export function subscribeToAdminData(onChange, onError) {
  let lilies = [];
  let privateWishes = new Map();
  let liliesReady = false;
  let privateReady = false;

  const emit = () => {
    if (!liliesReady) return;
    onChange(lilies.map((lily) => {
      if (!lily.isPrivate) return lily;
      const privateWish = privateWishes.get(lily.id) || {};
      return {
        ...lily,
        name: privateWish.name || "",
        message: privateWish.message || "",
        dedicationUrl: privateWish.dedicationUrl || "",
      };
    }));
  };

  const stopLilies = onSnapshot(query(liliesCollection), (snapshot) => {
    lilies = snapshot.docs.map(snapshotWish);
    liliesReady = true;
    emit();
  }, onError);

  const stopPrivate = onSnapshot(query(privateWishesCollection), (snapshot) => {
    privateWishes = new Map(snapshot.docs.map((entry) => [entry.id, entry.data()]));
    privateReady = true;
    emit();
  }, (error) => {
    privateReady = true;
    onError?.(error, { collection: "privateWishes", nonBlocking: true });
    emit();
  });

  return () => {
    stopLilies();
    stopPrivate();
  };
}

export async function deleteWish(lily) {
  if (lily.isPrivate) {
    const batch = writeBatch(db);
    batch.delete(doc(db, "lilies", lily.id));
    batch.delete(doc(db, "privateWishes", lily.id));
    await batch.commit();
    return;
  }
  await deleteDoc(doc(db, "lilies", lily.id));
}
