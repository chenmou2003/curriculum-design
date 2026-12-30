// Scroll memories belong to a unique stack entry, not its view name or DOM.
export function createSubScrollMemory() {
  const positions = new Map();
  return {
    save(key, element) {
      if (key == null || !element || !Number.isFinite(element.scrollTop)) return;
      positions.set(key, Math.max(0, element.scrollTop));
    },
    restore(key, element) {
      if (!element) return;
      element.scrollTop = positions.get(key) ?? 0;
    },
    prune(stack) {
      const keys = new Set(stack.map(entry => entry.key));
      for (const key of positions.keys()) if (!keys.has(key)) positions.delete(key);
    },
  };
}
// Same tab/category tap does not unexpectedly reset a reader's position.
export function selectHomeCategory(current, next, set, scrollToTop) {
  if (current === next) return false;
  set(next);
  scrollToTop();
  return true;
}
