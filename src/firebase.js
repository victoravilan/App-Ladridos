// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCB8lcrDm3BNUvOkMKfIxt2fTgNwoCVOAA",
  authDomain: "valor-agregado-d3e74.firebaseapp.com",
  projectId: "valor-agregado-d3e74",
  storageBucket: "valor-agregado-d3e74.firebasestorage.app",
  messagingSenderId: "984534597216",
  appId: "1:984534597216:web:f9cf8ad6b69086975f0d05",
  measurementId: "G-XEZ4F28ZE3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { db, auth, storage };
