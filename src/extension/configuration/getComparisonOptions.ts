import * as vscode from 'vscode';
import { CONFIG_SECTION } from '../../shared/constants';
import type { ComparisonOptions } from '../../shared/types/diff';

export function getComparisonOptions(): ComparisonOptions {
  const config = vscode.workspace.getConfiguration(CONFIG_SECTION);

  return {
    mode: config.get('defaultComparisonMode', 'line'),
    ignoreWhitespace: config.get('ignoreWhitespace', false),
    ignoreLeadingTrailingSpace: config.get('ignoreLeadingTrailingSpace', false),
    ignoreEmptyLines: config.get('ignoreEmptyLines', false),
    caseSensitive: config.get('caseSensitive', true),
    showUnchangedLines: config.get('showUnchangedLines', true),
    contextLines: config.get('contextLines', 3),
  };
}

export function getMaxInputSizeBytes(): number {
  const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
  const kb = config.get<number>('maxInputSizeKB', 2048);
  return kb * 1024;
}
