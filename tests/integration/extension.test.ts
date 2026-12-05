import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Text Diff Checker — Extension Integration', () => {
  test('extension activates', async () => {
    const extension = vscode.extensions.getExtension('venky-1710.text-diff-checker');
    assert.ok(extension, 'Extension should be found');
    await extension?.activate();
    assert.strictEqual(extension?.isActive, true);
  });

  test('all contributed commands are registered', async () => {
    const commands = await vscode.commands.getCommands(true);
    const expected = [
      'textDiffChecker.open',
      'textDiffChecker.compareSelectedFiles',
      'textDiffChecker.clearComparison',
      'textDiffChecker.swapText',
      'textDiffChecker.exportResults',
    ];

    for (const command of expected) {
      assert.ok(commands.includes(command), `Expected command "${command}" to be registered`);
    }
  });

  test('"open" command runs without throwing', async () => {
    await vscode.commands.executeCommand('textDiffChecker.open');
  });

  test('configuration schema exposes expected defaults', () => {
    const config = vscode.workspace.getConfiguration('textDiffChecker');
    assert.strictEqual(config.get('caseSensitive'), true);
    assert.strictEqual(config.get('ignoreWhitespace'), false);
    assert.strictEqual(config.get('defaultComparisonMode'), 'line');
  });
});
