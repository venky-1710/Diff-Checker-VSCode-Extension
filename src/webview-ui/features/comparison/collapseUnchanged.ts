export type Collapsible<T> = T | { collapsed: number };

/** Collapses runs of consecutive "unchanged" items down to `contextLines` on each side. */
export function collapseUnchanged<T>(
  items: T[],
  isUnchanged: (item: T) => boolean,
  contextLines: number,
): Collapsible<T>[] {
  const output: Collapsible<T>[] = [];
  let runStart = -1;

  for (let i = 0; i < items.length; i += 1) {
    if (isUnchanged(items[i])) {
      if (runStart === -1) runStart = i;
      continue;
    }

    if (runStart !== -1) {
      flushRun(items, output, runStart, i - 1, contextLines);
      runStart = -1;
    }
    output.push(items[i]);
  }

  if (runStart !== -1) {
    flushRun(items, output, runStart, items.length - 1, contextLines);
  }

  return output;
}

function flushRun<T>(
  items: T[],
  output: Collapsible<T>[],
  start: number,
  end: number,
  contextLines: number,
): void {
  const runLength = end - start + 1;

  if (runLength <= contextLines * 2) {
    for (let i = start; i <= end; i += 1) output.push(items[i]);
    return;
  }

  for (let i = start; i < start + contextLines; i += 1) output.push(items[i]);
  output.push({ collapsed: runLength - contextLines * 2 });
  for (let i = end - contextLines + 1; i <= end; i += 1) output.push(items[i]);
}
