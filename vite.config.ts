import { defineConfig } from 'vite';

// 網頁版放在 GitHub Pages 的子路徑；包成 APK 時用 `vite build --mode capacitor`，改成相對路徑。
export default defineConfig(({ mode }) => ({
  base: mode === 'capacitor' ? './' : '/coffee-shop-game/',
  // index.html 是遊戲，p0.html 是連線測試頁。
  build: { rolldownOptions: { input: ['index.html', 'p0.html'] } },
  define: {
    __BUILD_ID__: JSON.stringify(
      `${(process.env.GITHUB_SHA ?? 'local').slice(0, 7)} ${new Date().toISOString().slice(0, 16)}Z`,
    ),
  },
}));
