import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  define: { "process.env.APP_VERSION": JSON.stringify(process.env.APP_VERSION ?? "dev") },
  server: { proxy: { "/api": "http://127.0.0.1:3220" } },
  // 后台打成一个文件，发布包里就不用带 node_modules
  ssr: isSsrBuild ? { noExternal: true } : {},
  build: isSsrBuild
    ? { rollupOptions: { output: { entryFileNames: "[name].mjs" } } }
    : { outDir: "dist/web" },
}));
