// user/firebase-user.js
// Firebase init + user helper functions (uses Firestore for predictions, Realtime DB for coins)

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-analytics.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";
import { getDatabase, ref, set, get, child } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-database.js";
import { getFirestore, collection, query, orderBy, onSnapshot, getDocs } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCwUFo1k8jqgE2FLSILhV1I9rf1M7x5S_4",
  authDomain: "make-money-7aea2.firebaseapp.com",
  databaseURL: "https://make-money-7aea2-default-rtdb.firebaseio.com",
  projectId: "make-money-7aea2",
  storageBucket: "make-money-7aea2.firebasestorage.app",
  messagingSenderId: "584084915395",
  appId: "1:584084915395:web:a5cb8ef3410a1312048e76",
  measurementId: "G-ZQJ3M74ERQ"
};

const app = initializeApp(firebaseConfig);
try { getAnalytics(app); } catch(e) {}

export const auth = getAuth(app);
export const rtdb = getDatabase(app);
export const firestore = getFirestore(app);

// Create user and set default coins
export async function createUser(email, password){
  const uc = await createUserWithEmailAndPassword(auth, email, password);
  const uid = uc.user.uid;
  await set(ref(rtdb, `users/${uid}/coins`), 999999);
  // after create, user is signed in by Firebase automatically
  // redirect to app page
  window.location.href = '../user/app.html';
  return uc.user;
}

export async function signInUser(email, password){
  const uc = await signInWithEmailAndPassword(auth, email, password);
  window.location.href = '../user/app.html';
  return uc.user;
}

export async function signOutUser(){
  await signOut(auth);
  return;
}

// read coins
export async function getUserCoins(uid){
  try{
    const dbRef = ref(rtdb);
    const snap = await get(child(dbRef, `users/${uid}/coins`));
    if (snap.exists()) return snap.val();
    return null;
  } catch(e){
    console.error(e);
    return null;
  }
}

// listen to predictions (real-time)
export function onPredictionsChange(callback){
  const predsCol = collection(firestore, 'predictions');
  const q = query(predsCol, orderBy('date','desc'));
  // returns unsubscribe function
  return onSnapshot(q, (snap) => {
    const results = [];
    snap.forEach(doc => {
      results.push({ id: doc.id, ...doc.data() });
    });
    callback(results);
  });
}

// fetch once (used on load)
export async function fetchPredictionsOnce(){
  const predsCol = collection(firestore, 'predictions');
  const q = query(predsCol, orderBy('date','desc'));
  const snap = await getDocs(q);
  const results = [];
  snap.forEach(doc => results.push({ id: doc.id, ...doc.data() }));
  return results;
}

// helper to wait until auth state known
export function onAuthReady(cb){
  const unsub = onAuthStateChanged(auth, (user) => {
    cb(user);
    unsub();
  });
}