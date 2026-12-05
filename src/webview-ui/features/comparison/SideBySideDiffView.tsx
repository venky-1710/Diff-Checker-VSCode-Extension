import type { ComparisonResult, DiffLine, DiffSegment } from '../../../shared/types/diff';
import { collapseUnchanged } from './collapseUnchanged';

interface SideBySideDiffViewProps {
  result: ComparisonResult;
  showUnchangedLines: boolean;
  contextLines: number;
}

interface Row {
  left: DiffLine | null;
  right: DiffLine | null;
}

/** Pairs removed/added/unchanged lines into left (old) / right (new) rows, diffchecker-style. */
function pairRows(lines: DiffLine[]): Row[] {
  const rows: Row[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.kind === 'unchanged') {
      rows.push({ left: line, right: line });
      i += 1;
      continue;
    }

    if (line.kind === 'removed' && lines[i + 1]?.kind === 'added') {
      rows.push({ left: line, right: lines[i + 1] });
      i += 2;
      continue;
    }

    if (line.kind === 'removed') {
      rows.push({ left: line, right: null });
      i += 1;
      continue;
    }

    rows.push({ left: null, right: line });
    i += 1;
  }

  return rows;
}

function renderContent(line: DiffLine): JSX.Element {
  if (!line.segments) {
    return <>{line.content || ' '}</>;
  }
  return (
    <>
      {line.segments.map((segment: DiffSegment, idx: number) => (
        <span key={idx} className={segment.kind === 'unchanged' ? undefined : `diff-segment-${segment.kind}`}>
          {segment.value}
        </span>
      ))}
    </>
  );
}

function Cell({ line, side }: { line: DiffLine | null; side: 'left' | 'right' }): JSX.Element {
  if (!line) {
    return <div className="sbs-cell sbs-cell-empty" />;
  }
  const kindClass =
    line.kind === 'unchanged' ? '' : side === 'left' ? 'sbs-cell-removed' : 'sbs-cell-added';
  const lineNumber = side === 'left' ? line.oldLineNumber : line.newLineNumber;

  return (
    <div className={`sbs-cell ${kindClass}`}>
      <span className="sbs-line-num">{lineNumber ?? ''}</span>
      <span className="sbs-content">{renderContent(line)}</span>
    </div>
  );
}

export function SideBySideDiffView({
  result,
  showUnchangedLines,
  contextLines,
}: SideBySideDiffViewProps): JSX.Element {
  const allRows = pairRows(result.lines);
  const isUnchangedRow = (row: Row): boolean => row.left?.kind === 'unchanged' && row.right?.kind === 'unchanged';
  const rows = showUnchangedLines ? allRows : collapseUnchanged(allRows, isUnchangedRow, contextLines);

  return (
    <div className="sbs-diff">
      <div className="sbs-row sbs-row-header">
        <div className="sbs-column-header">Old</div>
        <div className="sbs-column-header">New</div>
      </div>
      {rows.map((row, idx) =>
        'collapsed' in row ? (
          <div key={`gap-${idx}`} className="sbs-row sbs-row-collapsed">
            ⋯ {row.collapsed} unchanged lines hidden ⋯
          </div>
        ) : (
          <div className="sbs-row" key={idx}>
            <Cell line={row.left} side="left" />
            <Cell line={row.right} side="right" />
          </div>
        ),
      )}
    </div>
  );
}
