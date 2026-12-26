const keyOf = (tutorialId: number) => `reading-${tutorialId}`;

/** 一边滚动，一边记住读到第几节。返回的函数用来停止 */
export function trackReading(root: HTMLElement, tutorialId: number): () => void {
  const headings = [...root.querySelectorAll("h2, h3")];
  const onScroll = () => {
    let current = 0;
    for (const [i, heading] of headings.entries()) {
      if (heading.getBoundingClientRect().top > 140) break;
      current = i;
    }
    localStorage.setItem(keyOf(tutorialId), String(current));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}

/** 打开教程时，回到上次读到的那一节 */
export function restoreReading(root: HTMLElement, tutorialId: number): void {
  const saved = Number(localStorage.getItem(keyOf(tutorialId)) ?? 0);
  if (saved > 0) root.querySelectorAll("h2, h3")[saved]?.scrollIntoView();
}

/** 改完一小段后重画正文，页面停在原来的地方 */
export function redrawTutorial(root: HTMLElement, content: DocumentFragment): void {
  const top = window.scrollY;
  root.replaceChildren(content);
  window.scrollTo(0, top);
}
