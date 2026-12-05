import * as vscode from 'vscode';

export interface FileReadResult {
  uri: vscode.Uri;
  text: string;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export async function readComparableFile(uri: vscode.Uri): Promise<FileReadResult> {
  const stat = await vscode.workspace.fs.stat(uri);

  if (stat.type === vscode.FileType.Directory) {
    throw new Error(`"${uri.fsPath}" is a folder, not a file.`);
  }

  if (stat.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(
      `"${uri.fsPath}" is too large to compare (${Math.round(stat.size / 1024 / 1024)} MB). Limit is 10 MB.`,
    );
  }

  const bytes = await vscode.workspace.fs.readFile(uri);
  const text = Buffer.from(bytes).toString('utf8');

  return { uri, text };
}

export async function openNativeDiff(left: vscode.Uri, right: vscode.Uri): Promise<void> {
  const title = `${left.path.split('/').pop()} ↔ ${right.path.split('/').pop()}`;
  await vscode.commands.executeCommand('vscode.diff', left, right, title);
}
