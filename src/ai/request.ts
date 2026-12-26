export interface AiConfig {
  url: string;
  key: string;
  model: string;
}

export interface CallOptions {
  /** 最多等多久 */
  timeoutMs?: number;
  /** 用户点「停止」时触发 */
  signal?: AbortSignal;
}

/** 发一次请求。超时或者用户点了停止，就断开 */
export async function postChat(config: AiConfig, body: object, { timeoutMs = 120_000, signal }: CallOptions = {}): Promise<Response> {
  signal?.throwIfAborted();
  const controller = new AbortController();
  const stop = () => controller.abort();
  const timer = setTimeout(stop, timeoutMs);
  signal?.addEventListener("abort", stop, { once: true });
  try {
    const res = await fetch(config.url, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${config.key}` },
      body: JSON.stringify({ model: config.model, ...body }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`AI 接口返回 ${res.status}`);
    return res;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", stop);
  }
}
