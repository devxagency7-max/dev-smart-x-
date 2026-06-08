import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, getDoc } from "firebase/firestore";

const app = initializeApp({
  apiKey: "AIzaSyDCjnTqWGJHPoCXlUDUFozqVR5htmuxTBw",
  authDomain: "devsmartx-e5fb6.firebaseapp.com",
  projectId: "devsmartx-e5fb6",
  storageBucket: "devsmartx-e5fb6.firebasestorage.app",
  messagingSenderId: "716155488623",
  appId: "1:716155488623:web:f359a14ec4dad69568409a",
});
const db = getFirestore(app);

const proj = await getDoc(doc(db, "projects", "lexai-contract"));
console.log("PROJECT lexai-contract:", JSON.stringify(proj.data(), null, 2));

const clients = await getDocs(collection(db, "clients"));
console.log("\nCLIENTS:");
clients.forEach(d => console.log(d.id, JSON.stringify(d.data())));
