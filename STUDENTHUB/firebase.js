


// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCzmlLx7bwTSRipoExuRlZ40kAn4bF4rew",
  authDomain: "student-system-managemen-2d3e3.firebaseapp.com",
  projectId: "student-system-managemen-2d3e3",
  storageBucket: "student-system-managemen-2d3e3.firebasestorage.app",
  messagingSenderId: "17854578138",
  appId: "1:17854578138:web:f829710141a0e2022814e3",
  measurementId: "G-MYQJ46MNGB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
