export interface VsCodeApi<T = unknown> {
  postMessage(message: T): void;
  getState(): unknown;
  setState(state: unknown): void;
}

declare global {
  function acquireVsCodeApi<T = unknown>(): VsCodeApi<T>;
}
