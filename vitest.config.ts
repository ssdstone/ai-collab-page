import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

// Windows 兼容：使用 import.meta.url 替代 __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "node",
    globals: true,
  },
  resolve: {
    // resolve() 内部使用 path.join，在 Windows 自动处理反斜杠
    alias: { "@": resolve(__dirname, ".") },
  },
});
