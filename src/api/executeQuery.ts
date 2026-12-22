import { adaptResponse } from './response';

export const queryEndpoint = '/api/query/execute';

export async function executeQuery(query: string, signal: AbortSignal) {
  const timeout = AbortSignal.timeout(15000);
  const requestSignal = AbortSignal.any([signal, timeout]);
  let response: Response;
  let body: unknown;
  try {
    response = await fetch(queryEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
      signal: requestSignal,
    });
    body = await response.json().catch((error) => {
      if (error instanceof SyntaxError) return null;
      throw error;
    });
  } catch {
    if (signal.aborted) throw new Error('Запрос отменён.');
    if (timeout.aborted) throw new Error('Сервер не ответил за 15 секунд. Повторите запрос.');
    throw new Error('Не удалось подключиться к серверу. Проверьте соединение.');
  }
  return adaptResponse(body, response.status);
}
