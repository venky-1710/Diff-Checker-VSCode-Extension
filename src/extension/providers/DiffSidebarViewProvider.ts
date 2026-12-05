import * as vscode from 'vscode';
import { DiffWebviewHost } from './DiffWebviewHost';

/**
 * Renders the same comparison UI inside the Activity Bar sidebar, so the
 * extension is visible and usable immediately after installation without
 * needing to run a command first.
 */
export class DiffSidebarViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'textDiffChecker.sidebarView';
  private static activeHost: DiffWebviewHost | undefined;

  constructor(private readonly extensionUri: vscode.Uri) {}

  public static getActiveHost(): DiffWebviewHost | undefined {
    return DiffSidebarViewProvider.activeHost;
  }

  public resolveWebviewView(webviewView: vscode.WebviewView): void {
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [vscode.Uri.joinPath(this.extensionUri, 'dist', 'webview-ui')],
    };

    const host = new DiffWebviewHost(webviewView.webview, this.extensionUri);
    DiffSidebarViewProvider.activeHost = host;

    webviewView.onDidDispose(() => {
      host.dispose();
      if (DiffSidebarViewProvider.activeHost === host) {
        DiffSidebarViewProvider.activeHost = undefined;
      }
    });
  }
}
