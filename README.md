# 咖啡店經營小遊戲：P0 連線測試

驗證兩支手機在同一個 Wi-Fi 下，只靠互掃 QR 碼能不能用 WebRTC 直連。目前沒有遊戲內容。

## 本機執行

需要 Node.js 24 以上。

```
npm ci
npm run dev
```

`npm run dev` 只適合在電腦上看畫面。手機開相機需要 HTTPS，請用部署後的網址測試。

## 部署

推到 `main` 後，GitHub Actions 會自動建置並發布到 GitHub Pages。
第一次要先到 repo 的 Settings → Pages，把 Source 設成 **GitHub Actions**。

`vite.config.ts` 的 `base` 是 `/coffee-shop-game/`，repo 改名時要一起改。

## 安卓 APK

目前不做。安卓和 iPhone 都開網頁版，再加到主畫面使用。

## 程式位置

| 檔案 | 內容 |
|---|---|
| `src/main.ts` | 畫面切換和整個流程 |
| `src/net/peer.ts` | RTCPeerConnection、DataChannel、ICE |
| `src/net/sdp-codec.ts` | 連線資訊壓縮（方法 A、B） |
| `src/net/protocol.ts` | 訊息格式和 `PROTOCOL_VERSION` |
| `src/qr/` | 產生和掃描 QR 碼 |
| `src/test/` | 延遲測試、紀錄區 |

畫面上的紀錄只寫位址種類，不寫完整 IP。QR 碼本身含有真實位址，請勿公開截圖。
