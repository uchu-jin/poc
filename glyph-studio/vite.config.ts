import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 外部へ通信する middleware は置かない（docs/rules/security.md）
export default defineConfig({
  plugins: [react()],
  // 依存の下準備で読むのはアプリの入口だけにする。指定しないと docs/adr/spikes/ の検証用 HTML まで読み、
  // そこで使う依存（検証用フォルダにしか入っていない）が見つからず下準備が止まる。すると最初の読み込みの途中で
  // 依存がまとめ直され、React が 2 つ混ざって画面が落ちる（新しく取ってきたフォルダの初回の起動で起きる）
  optimizeDeps: { entries: ['index.html'] },
});
