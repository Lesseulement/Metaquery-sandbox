import { expect, it } from 'vitest';
import { adaptResponse } from './response';

it('передаёт произвольный JSON и вложенный AST', () => {
  const body = {
    result: 0,
    ast: { type: 'return', children: [{ type: 'number', value: '0' }] },
    errors: [],
  };
  expect(adaptResponse(body, 200)).toEqual(body);
});

it.each([200, 400, 422])('извлекает ошибки запроса при HTTP %i', (status) => {
  const errors = [{ line: 2, column: 7, message: 'Ожидалась переменная' }];
  expect(adaptResponse({ errors }, status)).toEqual({ result: null, ast: null, errors });
});

it.each([
  null,
  {},
  { errors: [{ message: 'Ошибка', line: 0, column: 1 }] },
  { result: [], ast: { type: 'return', children: [null] }, errors: [] },
])('отклоняет повреждённый ответ %j', (body) => {
  expect(() => adaptResponse(body, 200)).toThrow('неизвестном формате');
});

it('показывает статус при ошибке шлюза', () => {
  expect(() => adaptResponse(null, 502)).toThrow('502');
});

it('сопоставляет колонки и строки YADRO и сохраняет пустую выборку', () => {
  const body = { ok: true, columns: ['id', 'rating'], rows: [['s-1', null]], diagnostics: [] };
  expect(adaptResponse(body, 200).result).toEqual([{ id: 's-1', rating: null }]);
  expect(adaptResponse({ ...body, rows: [] }, 200).result).toEqual([]);
  expect(() => adaptResponse({ ...body, rows: [[1]] }, 200)).toThrow('неизвестном формате');
});

it('передаёт диапазон ошибки YADRO и учитывает диагностику без позиции', () => {
  const diagnostic = {
    code: 'MQ300',
    severity: 'error',
    message: 'Unknown variable',
    start: { line: 2, column: 7 },
    end: { line: 2, column: 9 },
  };
  const body = { ok: false, columns: [], rows: [], diagnostics: [diagnostic] };
  expect(adaptResponse(body, 422).errors[0]).toMatchObject({
    message: 'MQ300 · Unknown variable',
    line: 2,
    column: 7,
    end: diagnostic.end,
  });
  const unavailable = { ...diagnostic, code: 'MQ500', start: null, end: null };
  const error = adaptResponse({ ...body, diagnostics: [unavailable] }, 503).errors[0];
  expect(error.line).toBeUndefined();
  expect(error.message).toContain('MQ500');
});
