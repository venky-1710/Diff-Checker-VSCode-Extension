import type { ComparisonOptions, ComparisonResult } from './diff';

export interface CompareRequestMessage {
  type: 'compare';
  payload: {
    oldText: string;
    newText: string;
    options: ComparisonOptions;
  };
}

export interface CompareResultMessage {
  type: 'compareResult';
  payload: ComparisonResult;
}

export interface ExportRequestMessage {
  type: 'export';
  payload: {
    format: 'txt' | 'markdown' | 'html';
  };
}

export interface ErrorMessage {
  type: 'error';
  payload: {
    message: string;
  };
}

export interface UiActionMessage {
  type: 'uiAction';
  payload: {
    action: 'swap' | 'clear';
  };
}

export type WebviewToHostMessage = CompareRequestMessage | ExportRequestMessage;
export type HostToWebviewMessage = CompareResultMessage | ErrorMessage | UiActionMessage;
