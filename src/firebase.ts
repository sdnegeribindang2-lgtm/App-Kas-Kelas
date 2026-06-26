import { initializeApp } from "firebase/app";
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  addDoc,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  Timestamp,
  deleteDoc
} from "firebase/firestore";
import { OperationType, FirestoreErrorInfo } from "./types";

const firebaseConfig = {
  apiKey           : "AIzaSyDCcO7vDRZPdRIkfIauHpDo5MWMhnDVaIU",
  authDomain       : "app-kas-kelas.firebaseapp.com",
  projectId        : "app-kas-kelas",
  storageBucket    : "app-kas-kelas.firebasestorage.app",
  messagingSenderId: "847827551676",
  appId            : "1:847827551676:web:08578d4ae680ffea9cd7b9",
  measurementId    : "G-XE91T4G8SG"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Test connection on boot
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase Connection: OK");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration or network connection.");
    }
  }
}

// Global firestore error handling per SKILL.md
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: sessionStorage.getItem('username') || 'anonymous',
      email: null
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export {
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  Timestamp,
  deleteDoc
};
