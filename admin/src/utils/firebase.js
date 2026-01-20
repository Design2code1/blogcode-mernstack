import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_APIKEY,
  authDomain: "blog-app-9a1b1.firebaseapp.com",
  projectId: "blog-app-9a1b1",
  storageBucket: "blog-app-9a1b1.firebasestorage.app",
  messagingSenderId: "519918511315",
  appId: "1:519918511315:web:a50523de3327049d4f2026",
  measurementId: "G-8G5HNED9R4"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);