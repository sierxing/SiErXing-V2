/** 第几次复习通过后，隔几天再复习 */
const GAPS = [1, 3, 7, 14, 30];

/** 下次复习是哪天。day 是 YYYY-MM-DD，passed 是已经连续通过几次 */
export function nextReviewDay(day: string, passed: number): string {
  const gap = GAPS[Math.min(Math.max(passed, 0), GAPS.length - 1)]!;
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + gap);
  return date.toISOString().slice(0, 10);
}
