import { fileURLToPath } from "node:url";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { app } from "./app.ts";

app.use("/*", serveStatic({ root: fileURLToPath(new URL("../web", import.meta.url)) }));

// 只让本机访问
serve({ fetch: app.fetch, hostname: "127.0.0.1", port: Number(process.env.PORT ?? 3220) }, (info) => {
  console.log(`思而行已启动：http://127.0.0.1:${info.port}`);
});
