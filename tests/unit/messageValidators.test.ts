import { describe, expect, it } from 'vitest';
import { parseWebviewMessage } from '../../src/shared/validators/messageValidators';

const validOptions = {
  mode: 'line',
  ignoreWhitespace: false,
  ignoreLeadingTrailingSpace: false,
  ignoreEmptyLines: false,
  caseSensitive: true,
  showUnchangedLines: true,
  contextLines: 3,
};

describe('parseWebviewMessage', () => {
  it('accepts a well-formed compare message', () => {
    const message = parseWebviewMessage({
      type: 'compare',
      payload: { oldText: 'a', newText: 'b', options: validOptions },
    });
    expect(message?.type).toBe('compare');
  });

  it('rejects a compare message with missing options', () => {
    const message = parseWebviewMessage({ type: 'compare', payload: { oldText: 'a', newText: 'b' } });
    expect(message).toBeNull();
  });

  it('rejects an unknown message type', () => {
    const message = parseWebviewMessage({ type: 'doSomethingEvil', payload: {} });
    expect(message).toBeNull();
  });

  it('rejects non-object input', () => {
    expect(parseWebviewMessage('just a string')).toBeNull();
    expect(parseWebviewMessage(null)).toBeNull();
    expect(parseWebviewMessage(42)).toBeNull();
  });

  it('accepts a well-formed export message', () => {
    const message = parseWebviewMessage({ type: 'export', payload: { format: 'markdown' } });
    expect(message?.type).toBe('export');
  });

  it('rejects an export message with an invalid format', () => {
    const message = parseWebviewMessage({ type: 'export', payload: { format: 'exe' } });
    expect(message).toBeNull();
  });
});
