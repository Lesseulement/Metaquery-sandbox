import { delay, http, HttpResponse } from 'msw';
import { setupWorker } from 'msw/browser';
import { queryEndpoint } from '../api/executeQuery';
import { initialQuery } from '../store/queryStore';
import { countQuery, invalidQuery } from './examples';

const demo = http.post(queryEndpoint, async ({ request }) => {
  const { query } = (await request.json()) as { query: string };
  await delay(350);
  switch (query.replaceAll('\r\n', '\n').trimEnd()) {
    case initialQuery:
      return HttpResponse.json({
        result: [
          { id: 1, name: 'Анна' },
          { id: 2, name: 'Илья' },
        ],
        ast: null,
        errors: [],
      });
    case countQuery:
      return HttpResponse.json({ result: 5, ast: null, errors: [] });
    case invalidQuery:
      return HttpResponse.json(
        {
          errors: [{ line: 2, column: 1, message: 'Ожидалось ключевое слово where.' }],
        },
        { status: 422 },
      );
    default:
      return HttpResponse.json(
        { message: 'В деморежиме доступны только запросы из списка примеров.' },
        { status: 501 },
      );
  }
});

export const worker = setupWorker(demo);
