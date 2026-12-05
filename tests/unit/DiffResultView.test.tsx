import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DiffResultView } from '../../src/webview-ui/features/comparison/DiffResultView';
import { compareText } from '../../src/services/diffService';
import type { ComparisonOptions } from '../../src/shared/types/diff';

const options: ComparisonOptions = {
  mode: 'line',
  ignoreWhitespace: false,
  ignoreLeadingTrailingSpace: false,
  ignoreEmptyLines: false,
  caseSensitive: true,
  showUnchangedLines: true,
  contextLines: 3,
};

describe('DiffResultView', () => {
  it('shows an empty state when there is no result', () => {
    render(<DiffResultView result={null} showUnchangedLines contextLines={3} viewMode="unified" />);
    expect(screen.getByText(/No comparison yet/i)).toBeInTheDocument();
  });

  it('renders stats and diff rows for a result', () => {
    const result = compareText('a\nb', 'a\nc', options);
    render(<DiffResultView result={result} showUnchangedLines contextLines={3} viewMode="unified" />);
    expect(screen.getByText('+1')).toBeInTheDocument();
    expect(screen.getByText('−1')).toBeInTheDocument();
  });

  it('collapses unchanged lines when showUnchangedLines is false', () => {
    const oldText = Array.from({ length: 20 }, (_, i) => `line ${i}`).join('\n');
    const newText = oldText.replace('line 10', 'CHANGED');
    const result = compareText(oldText, newText, options);
    render(
      <DiffResultView result={result} showUnchangedLines={false} contextLines={2} viewMode="unified" />,
    );
    expect(screen.getAllByText(/unchanged lines hidden/i).length).toBeGreaterThanOrEqual(1);
  });

  it('renders a side-by-side view with Old/New columns', () => {
    const result = compareText('a\nb', 'a\nc', options);
    render(<DiffResultView result={result} showUnchangedLines contextLines={3} viewMode="side-by-side" />);
    expect(screen.getByText('Old')).toBeInTheDocument();
    expect(screen.getByText('New')).toBeInTheDocument();
  });
});
