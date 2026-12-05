import * as vscode from 'vscode';
import { DiffWebviewHost, type SeedText } from './DiffWebviewHost';
import { DiffSidebarViewProvider } from './DiffSidebarViewProvider';

export class DiffPanelProvider {
  public static readonly viewType = 'textDiffChecker.panel';
  private static currentPanel: DiffPanelProvider | undefined;

  private readonly panel: vscode.WebviewPanel;
  private readonly host: DiffWebviewHost;

  public static createOrShow(extensionUri: vscode.Uri, seedText?: SeedText): void {
    const column = vscode.window.activeTextEditor?.viewColumn;

    if (DiffPanelProvider.currentPanel) {
      DiffPanelProvider.currentPanel.panel.reveal(column);
      if (seedText) {
        DiffPanelProvider.currentPanel.host.seedText(seedText);
      }
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      DiffPanelProvider.viewType,
      'Text Diff Checker',
      column ?? vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'dist', 'webview-ui')],
      },
    );

    DiffPanelProvider.currentPanel = new DiffPanelProvider(panel, extensionUri, seedText);
  }

  private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri, seedText?: SeedText) {
    this.panel = panel;
    this.host = new DiffWebviewHost(panel.webview, extensionUri, seedText);
    this.panel.onDidDispose(() => this.dispose());
  }

  /** Routes a toolbar/command action to whichever surface (panel or sidebar) is currently open. */
  public static async dispatchUiAction(
    action: 'swap' | 'clear' | 'exportResults',
    extensionUri: vscode.Uri,
  ): Promise<void> {
    if (DiffPanelProvider.currentPanel) {
      const current = DiffPanelProvider.currentPanel;
      current.panel.reveal();
      if (action === 'exportResults') {
        await current.host.promptExport();
        return;
      }
      current.host.post({ type: 'uiAction', payload: { action } });
      return;
    }

    const sidebarHost = DiffSidebarViewProvider.getActiveHost();
    if (sidebarHost) {
      if (action === 'exportResults') {
        await sidebarHost.promptExport();
        return;
      }
      sidebarHost.post({ type: 'uiAction', payload: { action } });
      return;
    }

    DiffPanelProvider.createOrShow(extensionUri);
  }

  private dispose(): void {
    DiffPanelProvider.currentPanel = undefined;
    this.host.dispose();
    this.panel.dispose();
  }
}
