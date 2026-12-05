import { describe, expect, it } from 'vitest';
import { compareText } from '../../src/services/diffService';
import type { ComparisonOptions } from '../../src/shared/types/diff';

const baseOptions: ComparisonOptions = {
  mode: 'line',
  ignoreWhitespace: false,
  ignoreLeadingTrailingSpace: false,
  ignoreEmptyLines: false,
  caseSensitive: true,
  showUnchangedLines: true,
  contextLines: 3,
};

describe('compareText', () => {
  it('reports no changes for identical text', () => {
    const result = compareText('line one\nline two', 'line one\nline two', baseOptions);
    expect(result.stats.added).toBe(0);
    expect(result.stats.removed).toBe(0);
    expect(result.lines.every((l) => l.kind === 'unchanged')).toBe(true);
  });

  it('detects added lines', () => {
    const result = compareText('a\nb', 'a\nb\nc', baseOptions);
    expect(result.stats.added).toBe(1);
    expect(result.stats.removed).toBe(0);
  });

  it('detects removed lines', () => {
    const result = compareText('a\nb\nc', 'a\nc', baseOptions);
    expect(result.stats.removed).toBe(1);
  });

  it('detects modified lines as remove+add pair', () => {
    const result = compareText('hello world', 'hello there', baseOptions);
    expect(result.stats.added).toBe(1);
    expect(result.stats.removed).toBe(1);
  });

  it('handles empty inputs', () => {
    const result = compareText('', '', baseOptions);
    expect(result.lines.length).toBeGreaterThanOrEqual(0);
    expect(result.stats.oldCharCount).toBe(0);
    expect(result.stats.newCharCount).toBe(0);
  });

  it('handles one empty and one non-empty input', () => {
    const result = compareText('', 'new content', baseOptions);
    expect(result.stats.added).toBeGreaterThan(0);
  });

  it('detects multiple scattered changes', () => {
    const oldText = 'one\ntwo\nthree\nfour\nfive';
    const newText = 'one\nTWO\nthree\nFOUR\nfive';
    const result = compareText(oldText, newText, baseOptions);
    expect(result.stats.added).toBe(2);
    expect(result.stats.removed).toBe(2);
    expect(result.stats.unchanged).toBe(3);
  });

  it('supports unicode characters', () => {
    const result = compareText('héllo 世界', 'héllo 世界!', baseOptions);
    expect(result.stats.added + result.stats.removed).toBeGreaterThan(0);
  });

  it('normalizes different line endings', () => {
    const result = compareText('a\r\nb\r\nc', 'a\nb\nc', baseOptions);
    expect(result.stats.added).toBe(0);
    expect(result.stats.removed).toBe(0);
  });

  it('treats trailing newline consistently', () => {
    const result = compareText('a\nb\n', 'a\nb', baseOptions);
    expect(result.lines.length).toBeGreaterThan(0);
  });

  it('ignores whitespace differences when enabled', () => {
    const options: ComparisonOptions = { ...baseOptions, ignoreWhitespace: true };
    const result = compareText('a   b', 'a b', options);
    expect(result.stats.added).toBe(0);
    expect(result.stats.removed).toBe(0);
  });

  it('ignores leading/trailing spaces when enabled', () => {
    const options: ComparisonOptions = { ...baseOptions, ignoreLeadingTrailingSpace: true };
    const result = compareText('  hello  ', 'hello', options);
    expect(result.stats.added).toBe(0);
    expect(result.stats.removed).toBe(0);
  });

  it('ignores empty lines when enabled', () => {
    const options: ComparisonOptions = { ...baseOptions, ignoreEmptyLines: true };
    const result = compareText('a\n\nb', 'a\nb', options);
    expect(result.stats.added).toBe(0);
    expect(result.stats.removed).toBe(0);
  });

  it('is case-insensitive when caseSensitive is false', () => {
    const options: ComparisonOptions = { ...baseOptions, caseSensitive: false };
    const result = compareText('Hello World', 'hello world', options);
    expect(result.stats.added).toBe(0);
    expect(result.stats.removed).toBe(0);
  });

  it('is case-sensitive by default', () => {
    const result = compareText('Hello', 'hello', baseOptions);
    expect(result.stats.added + result.stats.removed).toBeGreaterThan(0);
  });

  it('handles large inputs without throwing', () => {
    const oldText = Array.from({ length: 5000 }, (_, i) => `line ${i}`).join('\n');
    const newText = Array.from({ length: 5000 }, (_, i) => (i === 2500 ? `CHANGED ${i}` : `line ${i}`)).join('\n');
    const result = compareText(oldText, newText, baseOptions);
    expect(result.stats.added).toBe(1);
    expect(result.stats.removed).toBe(1);
  });
});
