import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// TODO: Replace with your actual Firebase config
// 1. Go to Firebase Console -> Project Settings -> General
// 2. Scroll down to "Your apps"
// 3. Click the Web icon (</>) to create a new web app
// 4. Register the app and copy the config object below
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "mangalamclothingstore-3cafa.firebaseapp.com",
  projectId: "mangalamclothingstore-3cafa",
  storageBucket: "mangalamclothingstore-3cafa.firebasestorage.app",
  messagingSenderId: "501546988630", 
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
