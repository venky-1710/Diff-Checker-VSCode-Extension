import { Fragment } from 'react';
import type { ComparisonResult, DiffLine } from '../../../shared/types/diff';
import { EmptyState } from '../../components/EmptyState';
import { SideBySideDiffView } from './SideBySideDiffView';
import { collapseUnchanged } from './collapseUnchanged';

export type DiffViewMode = 'unified' | 'side-by-side';

interface DiffResultViewProps {
  result: ComparisonResult | null;
  showUnchangedLines: boolean;
  contextLines: number;
  viewMode: DiffViewMode;
}

function LineRow({ line }: { line: DiffLine }): JSX.Element {
  const prefix = line.kind === 'added' ? '+' : line.kind === 'removed' ? '-' : ' ';

  return (
    <div className={`diff-row diff-row-${line.kind}`}>
      <span className="diff-line-num">{line.oldLineNumber ?? ''}</span>
      <span className="diff-line-num">{line.newLineNumber ?? ''}</span>
      <span className="diff-prefix">{prefix}</span>
      <span className="diff-content">
        {line.segments ? (
          line.segments.map((segment, idx) => (
            <span key={idx} className={segment.kind === 'unchanged' ? undefined : `diff-segment-${segment.kind}`}>
              {segment.value}
            </span>
          ))
        ) : (
          <span>{line.content || ' '}</span>
        )}
      </span>
    </div>
  );
}

export function DiffResultView({
  result,
  showUnchangedLines,
  contextLines,
  viewMode,
}: DiffResultViewProps): JSX.Element {
  if (!result) {
    return (
      <EmptyState
        title="No comparison yet"
        description="Paste text on both sides and click Compare to see the differences."
      />
    );
  }

  if (result.lines.length === 0) {
    return <EmptyState title="Nothing to compare" description="Both inputs are empty." />;
  }

  return (
    <div className="diff-result">
      <div className="diff-stats">
        <span className="stat-pill stat-pill-removed">−{result.stats.removed}</span>
        <span className="stat-pill stat-pill-added">+{result.stats.added}</span>
        <span className="stat-unchanged">{result.stats.unchanged} unchanged</span>
      </div>
      <div className="diff-body">
        {viewMode === 'unified' ? (
          <UnifiedBody result={result} showUnchangedLines={showUnchangedLines} contextLines={contextLines} />
        ) : (
          <SideBySideDiffView
            result={result}
            showUnchangedLines={showUnchangedLines}
            contextLines={contextLines}
          />
        )}
      </div>
    </div>
  );
}

function UnifiedBody({
  result,
  showUnchangedLines,
  contextLines,
}: {
  result: ComparisonResult;
  showUnchangedLines: boolean;
  contextLines: number;
}): JSX.Element {
  const rows = showUnchangedLines
    ? result.lines
    : collapseUnchanged(result.lines, (line) => line.kind === 'unchanged', contextLines);

  return (
    <>
      {rows.map((row, idx) =>
        'collapsed' in row ? (
          <div key={`gap-${idx}`} className="diff-row diff-row-collapsed">
            ⋯ {row.collapsed} unchanged lines hidden ⋯
          </div>
        ) : (
          <Fragment key={idx}>
            <LineRow line={row} />
          </Fragment>
        ),
      )}
    </>
  );
}
