import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Settings2, Sun } from 'lucide-react';
import type { ComparisonOptions, ComparisonResult } from '../shared/types/diff';
import { TextInputPanel } from './features/editor/TextInputPanel';
import { OptionsPanel } from './features/settings/OptionsPanel';
import { Toolbar } from './features/comparison/Toolbar';
import { DiffResultView, type DiffViewMode } from './features/comparison/DiffResultView';
import { onHostMessage, sendToHost } from './services/messaging';

const DEFAULT_OPTIONS: ComparisonOptions = {
  mode: 'line',
  ignoreWhitespace: false,
  ignoreLeadingTrailingSpace: false,
  ignoreEmptyLines: false,
  caseSensitive: true,
  showUnchangedLines: true,
  contextLines: 3,
};

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'textDiffChecker.theme';

function getInitialTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // localStorage unavailable; fall through to default
  }
  return 'dark';
}

export function App(): JSX.Element {
  const initial = window.__INITIAL_STATE__;

  const [oldText, setOldText] = useState(initial?.oldText ?? '');
  const [newText, setNewText] = useState(initial?.newText ?? '');
  const [options, setOptions] = useState<ComparisonOptions>(DEFAULT_OPTIONS);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showOptions, setShowOptions] = useState(false);
  const [viewMode, setViewMode] = useState<DiffViewMode>('side-by-side');
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore persistence failures (e.g. storage disabled)
    }
  }, [theme]);

  const textRef = useRef({ oldText, newText });
  textRef.current = { oldText, newText };

  useEffect(() => {
    return onHostMessage((message) => {
      if (message.type === 'compareResult') {
        setResult(message.payload);
        setIsComparing(false);
        setError(null);
      } else if (message.type === 'error') {
        setError(message.payload.message);
        setIsComparing(false);
      } else if (message.type === 'uiAction') {
        if (message.payload.action === 'swap') {
          const { oldText: currentOld, newText: currentNew } = textRef.current;
          setOldText(currentNew);
          setNewText(currentOld);
        } else if (message.payload.action === 'clear') {
          setOldText('');
          setNewText('');
          setResult(null);
          setError(null);
        }
      }
    });
  }, []);

  const runCompare = useCallback(() => {
    setIsComparing(true);
    setError(null);
    sendToHost({ type: 'compare', payload: { oldText, newText, options } });
  }, [oldText, newText, options]);

  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        runCompare();
      }
    };
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [runCompare]);

  const handleSwap = useCallback(() => {
    setOldText(newText);
    setNewText(oldText);
  }, [oldText, newText]);

  const handleClear = useCallback(() => {
    setOldText('');
    setNewText('');
    setResult(null);
    setError(null);
  }, []);

  const handleCopy = useCallback(() => {
    if (!result) return;
    const diffText = result.lines
      .map((line) => `${line.kind === 'added' ? '+' : line.kind === 'removed' ? '-' : ' '}${line.content}`)
      .join('\n');
    navigator.clipboard.writeText(diffText);
  }, [result]);

  const handleExport = useCallback((format: 'txt' | 'markdown' | 'html') => {
    sendToHost({ type: 'export', payload: { format } });
  }, []);

  const hasSeeded = useMemo(() => Boolean(initial), [initial]);

  useEffect(() => {
    if (hasSeeded) {
      runCompare();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasSeeded]);

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>Text Diff Checker</h1>
          <p className="app-subtitle">Paste two versions of text below, then compare — entirely offline.</p>
        </div>
        <div className="header-actions">
          <button
            className="icon-toggle"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            className={`icon-toggle${showOptions ? ' icon-toggle-active' : ''}`}
            onClick={() => setShowOptions((v) => !v)}
            title="Comparison options"
            aria-expanded={showOptions}
          >
            <Settings2 size={16} />
          </button>
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      {showOptions && <OptionsPanel options={options} onChange={setOptions} />}

      <Toolbar
        onCompare={runCompare}
        onClear={handleClear}
        onSwap={handleSwap}
        onCopy={handleCopy}
        onExport={handleExport}
        isComparing={isComparing}
        hasResult={Boolean(result)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <div className="editors-row">
        <TextInputPanel
          label="Old Text"
          value={oldText}
          onChange={setOldText}
          placeholder="Paste original text…"
          accent="old"
        />
        <TextInputPanel
          label="New Text"
          value={newText}
          onChange={setNewText}
          placeholder="Paste modified text…"
          accent="new"
        />
      </div>

      <DiffResultView
        result={result}
        showUnchangedLines={options.showUnchangedLines}
        contextLines={options.contextLines}
        viewMode={viewMode}
      />
    </main>
  );
}
