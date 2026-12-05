export const EXTENSION_ID = 'text-diff-check';

export const COMMANDS = {
  open: 'textDiffChecker.open',
  compareSelectedFiles: 'textDiffChecker.compareSelectedFiles',
  clearComparison: 'textDiffChecker.clearComparison',
  swapText: 'textDiffChecker.swapText',
  exportResults: 'textDiffChecker.exportResults',
} as const;

export const CONFIG_SECTION = 'textDiffChecker';
