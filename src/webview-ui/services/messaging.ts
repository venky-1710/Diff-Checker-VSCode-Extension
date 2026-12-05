import type { HostToWebviewMessage, WebviewToHostMessage } from '../../shared/types/messages';
import type { VsCodeApi } from '../types/vscode';

let vsCodeApiSingleton: VsCodeApi<WebviewToHostMessage> | undefined;

function getVsCodeApi(): VsCodeApi<WebviewToHostMessage> {
  if (!vsCodeApiSingleton) {
    vsCodeApiSingleton = acquireVsCodeApi<WebviewToHostMessage>();
  }
  return vsCodeApiSingleton;
}

export function sendToHost(message: WebviewToHostMessage): void {
  getVsCodeApi().postMessage(message);
}

export function onHostMessage(handler: (message: HostToWebviewMessage) => void): () => void {
  const listener = (event: MessageEvent<HostToWebviewMessage>): void => {
    handler(event.data);
  };
  window.addEventListener('message', listener);
  return () => window.removeEventListener('message', listener);
}
