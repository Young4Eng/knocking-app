import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 👇 아까 파이어베이스 화면에서 복사한 본인의 firebaseConfig 내용을 아래에 덮어쓰세요!
const firebaseConfig = {
  apiKey: "AIzaSyDsXqR5n3GAhO5LxONWoFcprd3GFEzNr-o",
  authDomain: "knocking-app-8b830.firebaseapp.com",
  projectId: "knocking-app-8b830",
  storageBucket: "knocking-app-8b830.firebasestorage.app",
  messagingSenderId: "824663849888",
  appId: "1:824663849888:web:dce5db00495d7aea8582c5"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);