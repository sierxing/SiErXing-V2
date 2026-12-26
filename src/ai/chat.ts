import { type AiConfig, type CallOptions, postChat } from "./request.ts";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatOptions extends CallOptions {
  /** 传了就一边写一边给，不传就等写完一起给 */
  onText?: (text: string) => void;
}

/** 问 AI 一次，返回完整的回答 */
export async function chat(config: AiConfig, prompt: string, options: ChatOptions = {}): Promise<string> {
  const { onText } = options;
  const messages: Message[] = [{ role: "user", content: prompt }];
  const body = { messages, stream: Boolean(onText), max_tokens: 16_000 };
  const res = await postChat(config, body, options);
  if (!onText) {
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = json.choices?.[0]?.message?.content;
    if (!text) throw new Error("AI 返回内容为空");
    return text;
  }

  // 写到一半被长度截断，就让它接着写，最多接 3 次
  let text = "";
  for (let round = 0; round <= 3; round++) {
    const next: Message[] = round === 0 ? messages : [...messages, { role: "assistant", content: text }, { role: "user", content: "接着写，不要重复前面的" }];
    const part = await readStream(await postChat(config, { ...body, messages: next }, options), onText);
    text += part.text;
    if (part.finish !== "length") break;
  }
  return text;
}

async function readStream(res: Response, onText: (text: string) => void): Promise<{ text: string; finish: string }> {
  let text = "";
  let finish = "";
  let buffer = "";
  const handle = (line: string) => {
    const data = line.startsWith("data:") ? line.slice(5).trim() : "";
    if (!data || data === "[DONE]") return;
    const choice = (JSON.parse(data) as { choices?: { delta?: { content?: string }; finish_reason?: string | null }[] }).choices?.[0];
    if (choice?.delta?.content) {
      text += choice.delta.content;
      onText(choice.delta.content);
    }
    if (choice?.finish_reason) finish = choice.finish_reason;
  };
  const decoder = new TextDecoder();
  for await (const bytes of res.body!) {
    buffer += decoder.decode(bytes, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    lines.forEach(handle);
  }
  handle(buffer);
  return { text, finish };
}
