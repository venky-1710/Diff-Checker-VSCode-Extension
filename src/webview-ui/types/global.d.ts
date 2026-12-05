export interface InitialDiffState {
  oldText: string;
  newText: string;
}

declare global {
  interface Window {
    __INITIAL_STATE__: InitialDiffState | null;
  }
}
