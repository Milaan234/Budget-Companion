//////////////////////////////////////////////////////////////////////////////////////////////
// Import the functions needed from the SDKs needed
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";


// Web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDzT9uIcIkuFNN2NtwpRQdt2TpCusa5eSs",
  authDomain: "budgetapp-2fd15.firebaseapp.com",
  projectId: "budgetapp-2fd15",
  storageBucket: "budgetapp-2fd15.firebasestorage.app",
  messagingSenderId: "297945789583",
  appId: "1:297945789583:web:c4214d2c01a23623cb6cfa"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
//////////////////////////////////////////////////////////////////////////////////////////////