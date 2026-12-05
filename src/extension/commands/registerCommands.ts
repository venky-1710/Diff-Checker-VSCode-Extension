import * as vscode from 'vscode';
import { COMMANDS } from '../../shared/constants';
import { openNativeDiff, readComparableFile } from '../../services/fileComparisonService';
import { DiffPanelProvider } from '../providers/DiffPanelProvider';
import { DiffSidebarViewProvider } from '../providers/DiffSidebarViewProvider';

export function registerCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      DiffSidebarViewProvider.viewType,
      new DiffSidebarViewProvider(context.extensionUri),
    ),

    vscode.commands.registerCommand(COMMANDS.open, () => {
      DiffPanelProvider.createOrShow(context.extensionUri);
    }),

    vscode.commands.registerCommand(
      COMMANDS.compareSelectedFiles,
      async (clicked?: vscode.Uri, selected?: vscode.Uri[]) => {
        await compareSelectedFiles(context, clicked, selected);
      },
    ),

    vscode.commands.registerCommand(COMMANDS.swapText, async () => {
      await DiffPanelProvider.dispatchUiAction('swap', context.extensionUri);
    }),

    vscode.commands.registerCommand(COMMANDS.clearComparison, async () => {
      await DiffPanelProvider.dispatchUiAction('clear', context.extensionUri);
    }),

    vscode.commands.registerCommand(COMMANDS.exportResults, async () => {
      await DiffPanelProvider.dispatchUiAction('exportResults', context.extensionUri);
    }),
  );
}

async function compareSelectedFiles(
  context: vscode.ExtensionContext,
  clicked?: vscode.Uri,
  selected?: vscode.Uri[],
): Promise<void> {
  const uris = selected && selected.length >= 2 ? selected : clicked ? [clicked] : [];

  if (uris.length < 2) {
    vscode.window.showWarningMessage(
      'Select exactly two files in the Explorer (Ctrl/Cmd-click) to compare them.',
    );
    return;
  }

  const [left, right] = uris;

  const useNativeDiff = await vscode.window.showQuickPick(
    [
      { label: 'Open in native VS Code diff editor', value: 'native' },
      { label: 'Open in Text Diff Checker panel', value: 'panel' },
    ],
    { placeHolder: 'How do you want to compare these files?' },
  );

  if (!useNativeDiff) return;

  if (useNativeDiff.value === 'native') {
    try {
      await openNativeDiff(left, right);
    } catch (error) {
      vscode.window.showErrorMessage(
        error instanceof Error ? error.message : 'Failed to open native diff editor.',
      );
    }
    return;
  }

  try {
    const [oldFile, newFile] = await Promise.all([
      readComparableFile(left),
      readComparableFile(right),
    ]);
    DiffPanelProvider.createOrShow(context.extensionUri, {
      oldText: oldFile.text,
      newText: newFile.text,
    });
  } catch (error) {
    vscode.window.showErrorMessage(
      error instanceof Error ? error.message : 'Failed to read one of the selected files.',
    );
  }
}
