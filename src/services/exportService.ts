import type { ComparisonResult } from '../shared/types/diff';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function toPlainText(result: ComparisonResult): string {
  return result.lines
    .map((line) => {
      const prefix = line.kind === 'added' ? '+ ' : line.kind === 'removed' ? '- ' : '  ';
      return `${prefix}${line.content}`;
    })
    .join('\n');
}

export function toMarkdown(result: ComparisonResult): string {
  const body = result.lines
    .map((line) => {
      const prefix = line.kind === 'added' ? '+' : line.kind === 'removed' ? '-' : ' ';
      return `${prefix}${line.content}`;
    })
    .join('\n');

  const summary = `**Added:** ${result.stats.added} | **Removed:** ${result.stats.removed} | **Unchanged:** ${result.stats.unchanged}`;

  return `${summary}\n\n\`\`\`diff\n${body}\n\`\`\`\n`;
}

export function toHtml(result: ComparisonResult): string {
  const rows = result.lines
    .map((line) => {
      const className =
        line.kind === 'added' ? 'diff-added' : line.kind === 'removed' ? 'diff-removed' : 'diff-unchanged';
      return `<tr class="${className}"><td class="line-num">${line.oldLineNumber ?? ''}</td><td class="line-num">${line.newLineNumber ?? ''}</td><td class="content">${escapeHtml(line.content)}</td></tr>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Text Diff Checker — Comparison Result</title>
<style>
  body { font-family: Consolas, 'Courier New', monospace; background: #1e1e1e; color: #d4d4d4; padding: 16px; }
  table { border-collapse: collapse; width: 100%; font-size: 13px; }
  td { padding: 2px 8px; white-space: pre-wrap; vertical-align: top; }
  .line-num { color: #6e7681; text-align: right; width: 40px; user-select: none; }
  .diff-added { background: rgba(46, 160, 67, 0.2); }
  .diff-removed { background: rgba(248, 81, 73, 0.2); }
  .diff-unchanged { background: transparent; }
</style>
</head>
<body>
<h2>Text Diff Checker — Comparison Result</h2>
<p>Added: ${result.stats.added} | Removed: ${result.stats.removed} | Unchanged: ${result.stats.unchanged}</p>
<table>
${rows}
</table>
</body>
</html>
`;
}

export function exportComparison(result: ComparisonResult, format: 'txt' | 'markdown' | 'html'): string {
  switch (format) {
    case 'txt':
      return toPlainText(result);
    case 'markdown':
      return toMarkdown(result);
    case 'html':
      return toHtml(result);
    default:
      throw new Error(`Unsupported export format: ${format satisfies never}`);
  }
}
