import { useState } from 'react';
import { ArrowLeftRight, Columns2, Copy, Download, GitCompareArrows, Rows3, Trash2 } from 'lucide-react';
import { Button } from '../../components/Button';
import type { DiffViewMode } from './DiffResultView';

interface ToolbarProps {
  onCompare: () => void;
  onClear: () => void;
  onSwap: () => void;
  onCopy: () => void;
  onExport: (format: 'txt' | 'markdown' | 'html') => void;
  isComparing: boolean;
  hasResult: boolean;
  viewMode: DiffViewMode;
  onViewModeChange: (mode: DiffViewMode) => void;
}

export function Toolbar({
  onCompare,
  onClear,
  onSwap,
  onCopy,
  onExport,
  isComparing,
  hasResult,
  viewMode,
  onViewModeChange,
}: ToolbarProps): JSX.Element {
  const [exportFormat, setExportFormat] = useState<'txt' | 'markdown' | 'html'>('txt');

  return (
    <div className="toolbar">
      <Button
        variant="primary"
        icon={<GitCompareArrows size={14} />}
        onClick={onCompare}
        disabled={isComparing}
        title="Compare the two texts (Ctrl+Enter)"
      >
        {isComparing ? 'Comparing…' : 'Compare'}
      </Button>
      <Button icon={<ArrowLeftRight size={14} />} onClick={onSwap} title="Swap old and new text">
        Swap
      </Button>
      <Button icon={<Trash2 size={14} />} onClick={onClear} title="Clear both text panels">
        Clear
      </Button>
      <Button
        icon={<Copy size={14} />}
        onClick={onCopy}
        disabled={!hasResult}
        title="Copy the unified diff to the clipboard"
      >
        Copy
      </Button>

      {hasResult && (
        <div className="view-mode-switch" role="tablist" aria-label="Diff view mode">
          <button
            role="tab"
            aria-selected={viewMode === 'unified'}
            className={`view-mode-option${viewMode === 'unified' ? ' view-mode-option-active' : ''}`}
            onClick={() => onViewModeChange('unified')}
            title="Unified view"
          >
            <Rows3 size={13} />
            Unified
          </button>
          <button
            role="tab"
            aria-selected={viewMode === 'side-by-side'}
            className={`view-mode-option${viewMode === 'side-by-side' ? ' view-mode-option-active' : ''}`}
            onClick={() => onViewModeChange('side-by-side')}
            title="Side-by-side view"
          >
            <Columns2 size={13} />
            Side by side
          </button>
        </div>
      )}

      <div className="toolbar-export">
        <select
          className="export-format-select"
          value={exportFormat}
          onChange={(e) => setExportFormat(e.target.value as typeof exportFormat)}
          disabled={!hasResult}
          aria-label="Export format"
        >
          <option value="txt">Plain text (.txt)</option>
          <option value="markdown">Markdown (.md)</option>
          <option value="html">HTML (.html)</option>
        </select>
        <Button
          icon={<Download size={14} />}
          onClick={() => onExport(exportFormat)}
          disabled={!hasResult}
          title="Export the comparison result to a file"
        >
          Export
        </Button>
      </div>
    </div>
  );
}
