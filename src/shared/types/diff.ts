export type ComparisonMode = 'line' | 'word' | 'character';

export type ChangeKind = 'added' | 'removed' | 'unchanged';

export interface DiffSegment {
  kind: ChangeKind;
  value: string;
}

export interface DiffLine {
  kind: ChangeKind;
  content: string;
  oldLineNumber: number | null;
  newLineNumber: number | null;
  segments?: DiffSegment[];
}

export interface ComparisonOptions {
  mode: ComparisonMode;
  ignoreWhitespace: boolean;
  ignoreLeadingTrailingSpace: boolean;
  ignoreEmptyLines: boolean;
  caseSensitive: boolean;
  showUnchangedLines: boolean;
  contextLines: number;
}

export interface ComparisonStats {
  added: number;
  removed: number;
  unchanged: number;
  oldLineCount: number;
  newLineCount: number;
  oldCharCount: number;
  newCharCount: number;
}

export interface ComparisonResult {
  lines: DiffLine[];
  stats: ComparisonStats;
}
