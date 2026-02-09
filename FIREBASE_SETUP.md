# Firebase 設定教學

## 步驟一：建立 Firebase 專案

1. 前往 [Firebase Console](https://console.firebase.google.com/)
2. 點擊「新增專案」
3. 輸入專案名稱，例如：`chimei-gm-schedule`
4. Google Analytics 可選擇關閉（不需要）
5. 點擊「建立專案」

---

## 步驟二：新增網頁應用程式

1. 在專案首頁，點擊「</> 網頁」圖示
2. 輸入應用程式暱稱，例如：`內科課表網站`
3. **不需勾選** Firebase Hosting
4. 點擊「註冊應用程式」
5. 複製顯示的設定程式碼

---

## 步驟三：設定 Realtime Database

1. 左側選單點擊「Build」→「Realtime Database」
2. 點擊「建立資料庫」
3. 選擇位置：建議選擇 `asia-southeast1` (新加坡)
4. 選擇「以測試模式啟動」（之後可修改規則）
5. 點擊「啟用」

---

## 步驟四：更新設定檔

開啟 `firebase-config.js`，將設定取代為您的實際設定：

```javascript
const firebaseConfig = {
    apiKey: "AIzaSy...",           // 從 Firebase 複製
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "your-project",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
};
```

---

## 步驟五：設定資料庫規則

1. 在 Realtime Database 頁面，點擊「規則」分頁
2. 將規則設定為：

```json
{
  "rules": {
    "announcements": {
      ".read": true,
      ".write": true
    }
  }
}
```

3. 點擊「發布」

> ⚠️ 上述規則允許任何人讀寫。建議部署後改為：
> ```json
> {
>   "rules": {
>     "announcements": {
>       ".read": true,
>       ".write": "auth != null"
>     }
>   }
> }
> ```
> 並設定 Firebase Authentication。

---

## 完成！

設定完成後：
1. 重新整理網頁
2. 以管理員登入（密碼：`chimei2025`）
3. 新增公告後會自動儲存到雲端
4. 所有使用者都能即時看到更新的公告
