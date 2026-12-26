import { expect, test } from "vitest";
import { app } from "./app.ts";

test("后台能回应，并带上版本号", async () => {
  const res = await app.request("/api/health");
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ ok: true, version: "dev" });
});
