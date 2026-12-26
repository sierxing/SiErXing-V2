export const FOCUS_MS = 25 * 60_000;
export const BREAK_MS = 5 * 60_000;

export interface Timer {
  phase: "focus" | "break";
  running: boolean;
  /** 这一段开始或暂停时还剩多久 */
  remainingMs: number;
  /** 正在走的时候，什么时候到点 */
  endsAt: number | null;
}

export function start(phase: Timer["phase"], now: number, remainingMs = phase === "focus" ? FOCUS_MS : BREAK_MS): Timer {
  return { phase, running: true, remainingMs, endsAt: now + remainingMs };
}

export function remainMs(timer: Timer, now: number): number {
  return timer.running && timer.endsAt !== null ? Math.max(0, timer.endsAt - now) : timer.remainingMs;
}

export function pause(timer: Timer, now: number): Timer {
  return { ...timer, running: false, remainingMs: remainMs(timer, now), endsAt: null };
}

/** 专注时切到别的窗口：先转成休息，记下专注还剩多久 */
export function leave(timer: Timer, now: number): { timer: Timer; savedMs: number } | null {
  if (!timer.running || timer.phase !== "focus") return null;
  return { timer: start("break", now), savedMs: timer.remainingMs };
}

/** 切回来：接着刚才的专注往下走 */
export function comeBack(savedMs: number, now: number): Timer {
  return start("focus", now, savedMs);
}
