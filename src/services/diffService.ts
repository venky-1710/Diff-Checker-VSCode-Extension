import { diffArrays, diffWordsWithSpace, diffChars } from 'diff';
import type {
  ChangeKind,
  ComparisonOptions,
  ComparisonResult,
  ComparisonStats,
  DiffLine,
  DiffSegment,
} from '../shared/types/diff';

const LINE_SPLIT_REGEX = /\r\n|\r|\n/;

function normalizeLine(line: string, options: ComparisonOptions): string {
  let value = line;

  if (options.ignoreLeadingTrailingSpace) {
    value = value.trim();
  }

  if (options.ignoreWhitespace) {
    value = value.replace(/\s+/g, ' ').trim();
  }

  if (!options.caseSensitive) {
    value = value.toLowerCase();
  }

  return value;
}

function splitLines(text: string): string[] {
  return text.length === 0 ? [] : text.split(LINE_SPLIT_REGEX);
}

function getComparableLines(text: string, options: ComparisonOptions): string[] {
  const rawLines = splitLines(text);

  if (!options.ignoreEmptyLines) {
    return rawLines;
  }

  return rawLines.filter((line) => normalizeLine(line, options).length > 0);
}

function toSegments(
  oldSlice: string,
  newSlice: string,
  mode: ComparisonOptions['mode'],
): DiffSegment[] {
  const parts = mode === 'character' ? diffChars(oldSlice, newSlice) : diffWordsWithSpace(oldSlice, newSlice);

  return parts.map((part) => ({
    kind: part.added ? 'added' : part.removed ? 'removed' : 'unchanged',
    value: part.value,
  }));
}

function computeStats(oldText: string, newText: string, lines: DiffLine[]): ComparisonStats {
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  for (const line of lines) {
    if (line.kind === 'added') added += 1;
    else if (line.kind === 'removed') removed += 1;
    else unchanged += 1;
  }

  return {
    added,
    removed,
    unchanged,
    oldLineCount: splitLines(oldText).length,
    newLineCount: splitLines(newText).length,
    oldCharCount: oldText.length,
    newCharCount: newText.length,
  };
}

export function compareText(
  oldText: string,
  newText: string,
  options: ComparisonOptions,
): ComparisonResult {
  const rawOldLines = getComparableLines(oldText, options);
  const rawNewLines = getComparableLines(newText, options);

  const comparisonOldLines = rawOldLines.map((line) => normalizeLine(line, options));
  const comparisonNewLines = rawNewLines.map((line) => normalizeLine(line, options));

  const parts = diffArrays(comparisonOldLines, comparisonNewLines);

  const lines: DiffLine[] = [];
  let oldIndex = 0;
  let newIndex = 0;

  for (const part of parts) {
    const kind: ChangeKind = part.added ? 'added' : part.removed ? 'removed' : 'unchanged';
    const count = part.count ?? 0;

    for (let i = 0; i < count; i += 1) {
      if (kind === 'removed') {
        lines.push({
          kind,
          content: rawOldLines[oldIndex] ?? '',
          oldLineNumber: oldIndex + 1,
          newLineNumber: null,
        });
        oldIndex += 1;
      } else if (kind === 'added') {
        lines.push({
          kind,
          content: rawNewLines[newIndex] ?? '',
          oldLineNumber: null,
          newLineNumber: newIndex + 1,
        });
        newIndex += 1;
      } else {
        lines.push({
          kind,
          content: rawOldLines[oldIndex] ?? rawNewLines[newIndex] ?? '',
          oldLineNumber: oldIndex + 1,
          newLineNumber: newIndex + 1,
        });
        oldIndex += 1;
        newIndex += 1;
      }
    }
  }

  if (options.mode !== 'line') {
    annotateWordOrCharSegments(lines, options.mode);
  }

  return {
    lines,
    stats: computeStats(oldText, newText, lines),
  };
}

function annotateWordOrCharSegments(lines: DiffLine[], mode: ComparisonOptions['mode']): void {
  for (let i = 0; i < lines.length; i += 1) {
    const current = lines[i];
    const next = lines[i + 1];

    if (current.kind === 'removed' && next?.kind === 'added') {
      const segments = toSegments(current.content, next.content, mode);
      current.segments = segments.filter((s) => s.kind !== 'added');
      next.segments = segments.filter((s) => s.kind !== 'removed');
      i += 1;
    }
  }
}

export function toUnifiedDiff(result: ComparisonResult): string {
  const header = `--- original\n+++ modified\n`;
  const body = result.lines
    .map((line) => {
      const prefix = line.kind === 'added' ? '+' : line.kind === 'removed' ? '-' : ' ';
      return `${prefix}${line.content}`;
    })
    .join('\n');

  return header + body;
}
