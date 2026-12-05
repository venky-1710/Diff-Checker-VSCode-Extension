import type { ComparisonOptions } from '../types/diff';
import type { WebviewToHostMessage } from '../types/messages';

const VALID_MODES = new Set(['line', 'word', 'character']);
const VALID_EXPORT_FORMATS = new Set(['txt', 'markdown', 'html']);
const MAX_TEXT_LENGTH = 50 * 1024 * 1024;

function isComparisonOptions(value: unknown): value is ComparisonOptions {
  if (typeof value !== 'object' || value === null) return false;
  const options = value as Record<string, unknown>;

  return (
    typeof options.mode === 'string' &&
    VALID_MODES.has(options.mode) &&
    typeof options.ignoreWhitespace === 'boolean' &&
    typeof options.ignoreLeadingTrailingSpace === 'boolean' &&
    typeof options.ignoreEmptyLines === 'boolean' &&
    typeof options.caseSensitive === 'boolean' &&
    typeof options.showUnchangedLines === 'boolean' &&
    typeof options.contextLines === 'number'
  );
}

export function parseWebviewMessage(data: unknown): WebviewToHostMessage | null {
  if (typeof data !== 'object' || data === null) return null;
  const message = data as Record<string, unknown>;

  if (message.type === 'compare') {
    const payload = message.payload as Record<string, unknown> | undefined;
    if (
      payload &&
      typeof payload.oldText === 'string' &&
      typeof payload.newText === 'string' &&
      payload.oldText.length <= MAX_TEXT_LENGTH &&
      payload.newText.length <= MAX_TEXT_LENGTH &&
      isComparisonOptions(payload.options)
    ) {
      return {
        type: 'compare',
        payload: {
          oldText: payload.oldText,
          newText: payload.newText,
          options: payload.options,
        },
      };
    }
    return null;
  }

  if (message.type === 'export') {
    const payload = message.payload as Record<string, unknown> | undefined;
    if (payload && typeof payload.format === 'string' && VALID_EXPORT_FORMATS.has(payload.format)) {
      return {
        type: 'export',
        payload: { format: payload.format as 'txt' | 'markdown' | 'html' },
      };
    }
    return null;
  }

  return null;
}
