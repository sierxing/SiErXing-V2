import { Hono } from "hono";

export const app = new Hono();

app.get("/api/health", (c) => c.json({ ok: true, version: process.env.APP_VERSION ?? "dev" }));
