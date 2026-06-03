import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDJ0088MWrT1SsHeuJPiLXfeyX8BILdtbc",
  authDomain: "arnold-gym-admin.firebaseapp.com",
  projectId: "arnold-gym-admin",
  storageBucket: "arnold-gym-admin.firebasestorage.app",
  messagingSenderId: "377358020386",
  appId: "1:377358020386:web:60425a2a49a2ceeb343f7b",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function fullWipe() {
  console.log("Starting FULL WIPE of Attendance & Revenue...");

  // 1. Wipe Attendance
  const attSnap = await getDocs(collection(db, "attendance"));
  for (const d of attSnap.docs) {
    await deleteDoc(d.ref);
    console.log(`Erased Attendance Log: ${d.id}`);
  }

  // 2. Wipe Revenue (Payments)
  const paySnap = await getDocs(collection(db, "payments"));
  for (const d of paySnap.docs) {
    await deleteDoc(d.ref);
    console.log(`Erased Revenue Record: ${d.id}`);
  }

  console.log("Full Wipe Complete. Attendance & Revenue reset to 0.");
  process.exit(0);
}

fullWipe().catch(err => {
  console.error(err);
  process.exit(1);
});
