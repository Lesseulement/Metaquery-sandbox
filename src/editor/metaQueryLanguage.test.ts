// @vitest-environment jsdom
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { editor, languages } from 'monaco-editor/esm/vs/editor/editor.api';
import { languageId, metaQueryLanguage } from './metaQueryLanguage';

beforeAll(() => {
  // Monaco проверяет системную контрастность через отсутствующий в jsdom API.
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {} }));
  languages.register({ id: languageId });
  languages.setMonarchTokensProvider(languageId, metaQueryLanguage);
});

afterAll(() => {
  vi.unstubAllGlobals();
});

function tokens(line: string) {
  const [parts] = editor.tokenize(line, languageId);
  return parts
    .map(({ offset, type }, index) => [line.slice(offset, parts[index + 1]?.offset), type])
    .filter(([, type]) => type);
}

it('различает переменные, вызовы функций и строки в примере запроса', () => {
  expect(tokens('for $s in elements("Student")')).toEqual([
    ['for', 'keyword.metaquery'],
    ['$s', 'variable.metaquery'],
    ['in', 'keyword.metaquery'],
    ['elements', 'function.metaquery'],
    ['"Student"', 'string.metaquery'],
  ]);
  expect(tokens('where $s.Course = 2')).toEqual([
    ['where', 'keyword.metaquery'],
    ['$s', 'variable.metaquery'],
    ['.Course', 'attribute.metaquery'],
    ['=', 'operator.metaquery'],
    ['2', 'number.metaquery'],
  ]);
});

it.each(['count', 'sum', 'min', 'max'])('отличает вызов %s от атрибута', (name) => {
  expect(tokens('return ' + name + '($s.' + name + ')')).toEqual([
    ['return', 'keyword.metaquery'],
    [name, 'function.metaquery'],
    ['$s', 'variable.metaquery'],
    ['.' + name, 'attribute.metaquery'],
  ]);
});

it('распознаёт order by и сохраняет содержимое строки целиком', () => {
  expect(tokens('order by "where $s 2"')).toEqual([
    ['order', 'keyword.metaquery'],
    ['by', 'keyword.metaquery'],
    ['"where $s 2"', 'string.metaquery'],
  ]);
});
