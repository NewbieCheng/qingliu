import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";

// 本地开发服务：前端跑在 5173，/api 与 /health 反向代理到清流 Go。
// 默认连本机 8787；连生产验证时设环境变量 QL_API_TARGET=https://qingliu.bujiaban.top
// （PowerShell: $env:QL_API_TARGET="https://qingliu.bujiaban.top"; pnpm dev）。
// 联调本机工作台时：清流 .env 的 WORKBENCH_BASE_URL=http://127.0.0.1:8080。
const target = process.env.QL_API_TARGET || "http://127.0.0.1:8787";

function localProxy() {
  return {
    target,
    changeOrigin: true,
    secure: false,
    // 后端对非 GET 请求校验 Origin == PUBLIC_ORIGIN（server/main.go:179）：
    // 本地 5173 的源必然不匹配，代理时改写为目标源，登录/验证码 POST 才不被 403。
    headers: { Origin: target.replace(/\/$/, "") },
    // 生产下发 Secure Cookie 后经本地 http 转发会失效，开发代理里去掉 Secure（仅 dev）。
    configure: (proxy) => {
      proxy.on("proxyRes", (proxyRes) => {
        const cookies = proxyRes.headers["set-cookie"];
        if (cookies) {
          proxyRes.headers["set-cookie"] = cookies.map((c) => c.replace(/;\s*Secure/i, ""));
        }
      });
    },
  };
}

// 构建版本号：每次 build 变化，前端用它决定是否作废旧缓存。
const buildID = String(Date.now());

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        // 第三方库单独分片：业务代码迭代时浏览器可复用 vendor 缓存，减少重复下载
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("framer-motion") || id.includes("/motion/")) return "vendor-motion";
          if (id.includes("@radix-ui")) return "vendor-radix";
          if (id.includes("lucide-react")) return "vendor-icons";
          if (id.includes("react")) return "vendor-react";
          return undefined;
        },
      },
    },
  },
  // 与 jsconfig `jsx: react-jsx`、eslint `react-in-jsx-scope: off` 对齐。
  // 无 plugin-react 时 esbuild 默认经典转换，漏写 `import React` 会在运行时报
  // "React is not defined"（充值页 SkuGrid 已踩过）。
  // 注入构建版本，供 IndexedDB 缓存的版本清理使用
  define: {
    __BUILD_ID__: JSON.stringify(buildID),
  },

  esbuild: {
    jsx: "automatic",
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    // 编辑器的原子写会先在 src 下建临时目录，Windows 上被 watch 到会 EBUSY 崩掉 dev server。
    watch: { ignored: ["**/.*.tmpdir/**", "**/*.tmp"] },
    proxy: {
      "/api": localProxy(),
      "/health": localProxy(),
    },
  },
});
