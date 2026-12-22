import type { editor, MarkerSeverity } from 'monaco-editor';
import type { QueryError } from '../api/response';

type Model = Pick<editor.ITextModel, 'getLineCount' | 'getLineMaxColumn' | 'getWordAtPosition'>;

export function toMarker(
  model: Model,
  { message, line, column }: QueryError,
  severity: MarkerSeverity,
): editor.IMarkerData {
  const lineNumber = Math.min(line, model.getLineCount());
  const maxColumn = model.getLineMaxColumn(lineNumber);
  const startColumn = Math.min(column, Math.max(1, maxColumn - 1));
  const word = model.getWordAtPosition({ lineNumber, column: startColumn });
  const endColumn = Math.max(startColumn + 1, word?.endColumn ?? 0);
  return {
    severity,
    message,
    startLineNumber: lineNumber,
    endLineNumber: lineNumber,
    startColumn,
    endColumn: Math.min(maxColumn, endColumn),
  };
}
