import * as vscode from 'vscode';
import { compareText, toUnifiedDiff } from '../../services/diffService';
import { exportComparison } from '../../services/exportService';
import { parseWebviewMessage } from '../../shared/validators/messageValidators';
import { getMaxInputSizeBytes } from '../configuration/getComparisonOptions';
import type { ComparisonResult } from '../../shared/types/diff';
import type { HostToWebviewMessage } from '../../shared/types/messages';

function getNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let text = '';
  for (let i = 0; i < 32; i += 1) {
    text += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return text;
}

export interface SeedText {
  oldText: string;
  newText: string;
}

/**
 * Shared comparison logic + HTML rendering for any `vscode.Webview` host —
 * used by both the editor-column panel and the Activity Bar sidebar view,
 * so the two never drift out of sync.
 */
export class DiffWebviewHost {
  private readonly disposables: vscode.Disposable[] = [];
  private lastResult: ComparisonResult | undefined;
  private seedPayload: SeedText | undefined;

  constructor(
    private webview: vscode.Webview,
    private readonly extensionUri: vscode.Uri,
    seedPayload?: SeedText,
  ) {
    this.seedPayload = seedPayload;
    this.webview.html = this.renderHtml();
    this.disposables.push(this.webview.onDidReceiveMessage((raw: unknown) => this.handleMessage(raw)));
  }

  public seedText(seedText: SeedText): void {
    this.seedPayload = seedText;
    this.webview.html = this.renderHtml(seedText);
  }

  public post(message: HostToWebviewMessage): void {
    void this.webview.postMessage(message);
  }

  public async copyUnifiedDiff(): Promise<void> {
    if (!this.lastResult) {
      vscode.window.showWarningMessage('Run a comparison first.');
      return;
    }
    const diff = toUnifiedDiff(this.lastResult);
    await vscode.env.clipboard.writeText(diff);
    vscode.window.showInformationMessage('Unified diff copied to clipboard.');
  }

  public async promptExport(): Promise<void> {
    const choice = await vscode.window.showQuickPick(
      [
        { label: 'Plain text (.txt)', value: 'txt' as const },
        { label: 'Markdown (.md)', value: 'markdown' as const },
        { label: 'HTML (.html)', value: 'html' as const },
      ],
      { placeHolder: 'Export comparison as…' },
    );
    if (choice) {
      await this.exportToFile(choice.value);
    }
  }

  public dispose(): void {
    while (this.disposables.length) {
      this.disposables.pop()?.dispose();
    }
  }

  private async handleMessage(raw: unknown): Promise<void> {
    const message = parseWebviewMessage(raw);

    if (!message) {
      this.post({ type: 'error', payload: { message: 'Received an invalid message from the webview.' } });
      return;
    }

    if (message.type === 'compare') {
      const { oldText, newText, options } = message.payload;
      const maxBytes = getMaxInputSizeBytes();

      if (oldText.length > maxBytes || newText.length > maxBytes) {
        this.post({
          type: 'error',
          payload: {
            message: `Input exceeds the configured size limit (${Math.round(maxBytes / 1024)} KB). Comparison skipped to avoid freezing the editor.`,
          },
        });
        return;
      }

      try {
        const result = compareText(oldText, newText, options);
        this.lastResult = result;
        this.post({ type: 'compareResult', payload: result });
      } catch (error) {
        this.post({
          type: 'error',
          payload: { message: error instanceof Error ? error.message : 'Comparison failed.' },
        });
      }
      return;
    }

    if (message.type === 'export') {
      if (!this.lastResult) {
        this.post({ type: 'error', payload: { message: 'Run a comparison before exporting.' } });
        return;
      }

      await this.exportToFile(message.payload.format);
    }
  }

  private async exportToFile(format: 'txt' | 'markdown' | 'html'): Promise<void> {
    if (!this.lastResult) {
      vscode.window.showWarningMessage('Run a comparison before exporting.');
      return;
    }

    const extension = format === 'markdown' ? 'md' : format;
    const content = exportComparison(this.lastResult, format);

    const uri = await vscode.window.showSaveDialog({
      filters: { [format.toUpperCase()]: [extension] },
      saveLabel: 'Export comparison',
      defaultUri: vscode.Uri.file(`diff-result.${extension}`),
    });

    if (!uri) return;

    await vscode.workspace.fs.writeFile(uri, Buffer.from(content, 'utf8'));
    vscode.window.showInformationMessage(`Comparison exported to ${uri.fsPath}`);
  }

  private renderHtml(seedText?: SeedText): string {
    const webview = this.webview;
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'dist', 'webview-ui', 'assets', 'index.js'),
    );
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this.extensionUri, 'dist', 'webview-ui', 'assets', 'index.css'),
    );
    const nonce = getNonce();
    const initialState = JSON.stringify(seedText ?? this.seedPayload ?? null).replace(/</g, '\\u003c');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource} https:; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link href="${styleUri}" rel="stylesheet" />
  <title>Text Diff Checker</title>
</head>
<body>
  <div id="root"></div>
  <script nonce="${nonce}">window.__INITIAL_STATE__ = ${initialState};</script>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }
}
