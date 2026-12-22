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
