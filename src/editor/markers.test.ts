import { expect, it } from 'vitest';
import { toMarker } from './markers';

const model = {
  getLineCount: () => 2,
  getLineMaxColumn: () => 8,
  getWordAtPosition: () => ({ word: 'wher', startColumn: 4, endColumn: 8 }),
};

it('подчёркивает слово от указанной позиции', () => {
  expect(toMarker(model, { message: 'Ошибка', line: 2, column: 4 }, 8)).toMatchObject({
    startLineNumber: 2,
    startColumn: 4,
    endLineNumber: 2,
    endColumn: 8,
    message: 'Ошибка',
  });
});

it('ограничивает координаты концом модели', () => {
  expect(toMarker(model, { message: 'Ошибка', line: 6, column: 99 }, 8)).toMatchObject({
    startLineNumber: 2,
    startColumn: 7,
    endColumn: 8,
  });
});
