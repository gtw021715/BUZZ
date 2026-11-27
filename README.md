# 即時搶答

## 本機執行
需要 Node.js 18 以上。

```sh
npm install
npm start
```
開啟 http://localhost:3000。手機須使用可連到主機的區網 IP 或公開部署網址，不可掃描 localhost 網址。

## Render 部署
將本資料夾內容上傳 GitHub，建立 Render Web Service，Build Command 設為 `npm install`，Start Command 設為 `npm start`。使用單一服務實例。

主持人開啟首頁即自動建立房間及 QR Code，玩家掃碼後輸入名字加入。主持人按開始搶答，每輪每人一次，按下一輪清除紀錄。順序依伺服器收到訊息的先後排列，網路延遲可能影響結果。每房最多 50 名在線玩家。房間存在記憶體，主持人斷線或服務重啟會關閉房間；玩家斷線需重新加入。

主持人可在搶答紀錄旁個別解除鎖定，或解除所有玩家鎖定；保留歷史紀錄，停止搶答時仍須等待開始。
