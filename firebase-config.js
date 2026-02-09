/* ===========================================
   Firebase 設定檔 - chimeiGM 專案
   =========================================== */

// Firebase 設定
const firebaseConfig = {
  apiKey: "AIzaSyBUtooO3opMQhyGx2WQW7wqe_NIgosKF-0",
  authDomain: "chimeigm.firebaseapp.com",
  databaseURL: "https://chimeigm-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "chimeigm",
  storageBucket: "chimeigm.firebasestorage.app",
  messagingSenderId: "523284313793",
  appId: "1:523284313793:web:b576bb24e4b881c0b54640",
  measurementId: "G-P26J4T96ZR"
};

// 初始化 Firebase
let app, database;

try {
  app = firebase.initializeApp(firebaseConfig);
  database = firebase.database();
  console.log('✅ Firebase 已成功連接');
} catch (error) {
  console.error('❌ Firebase 連接失敗:', error.message);
}
