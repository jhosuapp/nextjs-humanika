/** Runs `task` when the browser has nothing better to do. Returns how to cancel it. */
const whenIdle = (task: () => void): (() => void) => {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(task, { timeout: 2500 });
    return () => window.cancelIdleCallback(id);
  }
  // Safari
  const id = setTimeout(task, 600);
  return () => clearTimeout(id);
};

export { whenIdle };
