# 咖啡店經營小遊戲

可愛風、橫向畫面的咖啡店經營網頁遊戲。

- 遊戲：https://denice914.github.io/coffee-shop-game/
- 雙人連線測試頁：https://denice914.github.io/coffee-shop-game/p0.html

## 進度

| 階段 | 狀態 |
|---|---|
| P0 連線實測 | 測試頁已部署，兩支手機的實測延後 |
| P1 單人原型 | 一天的完整循環、3 種飲品、3 種甜點、暫代美術 |
| P2 以後 | 尚未開始 |

安卓 APK 目前不做，兩種手機都用網頁版加到主畫面。

## 本機執行

需要 Node.js 24 以上。

```
npm ci
npm run dev
```

手機開相機需要 HTTPS，連線測試頁請用部署後的網址。

## 部署

推到 `main` 後，GitHub Actions 會自動建置並發布到 GitHub Pages。
`vite.config.ts` 的 `base` 是 `/coffee-shop-game/`，repo 改名時要一起改。

## 程式位置

| 檔案 | 內容 |
|---|---|
| `src/game/sim.ts` | 遊戲規則，不碰畫面和網路；P2 由店長的手機執行 |
| `src/game/menu.ts` | 餐點、價格、製作時間 |
| `src/game/layout.ts` | 店內座標和走道 |
| `src/game/view.ts` | 畫面和點擊範圍 |
| `src/game/save.ts` | 單人存檔（手機的 localStorage） |
| `src/main.ts` | 遊戲畫面切換和主迴圈 |
| `src/p0.ts`、`src/test/` | 連線測試頁 |
| `src/net/`、`src/qr/` | WebRTC 直連、連線資訊壓縮、QR 碼 |

連線測試的紀錄只寫位址種類，不寫完整 IP。QR 碼本身含有真實位址，請勿公開截圖。
