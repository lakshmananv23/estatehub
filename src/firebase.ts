import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAVaY6kU_XaVPHKQ9Hh3YMnJcuDqCHgNQo",
  authDomain: "estatehub-96c88.firebaseapp.com",
  projectId: "estatehub-96c88",
  storageBucket: "estatehub-96c88.firebasestorage.app",
  messagingSenderId: "509613623892",
  appId: "1:509613623892:web:9a1fc3165d58e860f77bc1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-estatehub-c47cc3ea-f70c-4881-9fa1-4c3569dedc21");
export const storage = getStorage(app);
