import { describe, expect, it } from 'vitest';
import { compareText } from '../../src/services/diffService';
import { toHtml, toMarkdown, toPlainText } from '../../src/services/exportService';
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

describe('exportService', () => {
  const result = compareText('a\nb', 'a\nc', options);

  it('produces plain text with +/- prefixes', () => {
    const text = toPlainText(result);
    expect(text).toContain('- b');
    expect(text).toContain('+ c');
  });

  it('produces markdown with a diff code block', () => {
    const markdown = toMarkdown(result);
    expect(markdown).toContain('```diff');
    expect(markdown).toContain('Added:');
  });

  it('produces HTML with escaped content and no inline script execution risk', () => {
    const malicious = compareText('safe', '<script>alert(1)</script>', options);
    const html = toHtml(malicious);
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;');
  });
});
