function syncRangeProgress(input: HTMLInputElement): void {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const value = Number(input.value);
  const span = max - min;
  const progress = span > 0 ? ((value - min) / span) * 100 : 0;
  input.style.setProperty('--range-progress', `${Math.max(0, Math.min(100, progress))}%`);
}

export function initRangeProgress(): void {
  const syncAll = (): void => {
    document.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(syncRangeProgress);
  };

  syncAll();

  const syncFromEvent = (event: Event): void => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.type === 'range') {
      syncRangeProgress(target);
    }
  };

  document.addEventListener('input', syncFromEvent);
  document.addEventListener('change', syncFromEvent);

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches('input[type="range"]')) syncRangeProgress(node as HTMLInputElement);
        node.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(syncRangeProgress);
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
}
