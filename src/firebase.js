import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDJ0088MWrT1SsHeuJPiLXfeyX8BILdtbc",
  authDomain: "arnold-gym-admin.firebaseapp.com",
  projectId: "arnold-gym-admin",
  storageBucket: "arnold-gym-admin.firebasestorage.app",
  messagingSenderId: "377358020386",
  appId: "1:377358020386:web:60425a2a49a2ceeb343f7b",
  measurementId: "G-9NFRZ9HHQ0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
const db = getFirestore(app);

export { db };
