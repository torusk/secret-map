import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { nodePolyfills } from 'vite-plugin-node-polyfills' // ★★★ インポートを追加 ★★★

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    nodePolyfills(), // ★★★ ここにプラグインを追加 ★★★
  ],
  // ★★★ 以下の`optimizeDeps`設定を丸ごと追加 ★★★
  optimizeDeps: {
    esbuildOptions: {
      // Node.jsのグローバル変数をブラウザで使えるように定義する
      define: {
        global: 'globalThis'
      },
    }
  }
})