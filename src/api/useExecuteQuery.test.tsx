// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useQueryStore } from '../store/queryStore';
import { useExecuteQuery } from './useExecuteQuery';

function setup() {
  const client = new QueryClient();
  return renderHook(useExecuteQuery, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  }).result;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  useQueryStore.setState(useQueryStore.getInitialState());
});

it('запускает актуальный запрос один раз и отменяет его при правке', async () => {
  const fetchMock = vi.fn<typeof fetch>().mockImplementation(
    (_url, options) =>
      new Promise((_resolve, reject) => {
        options?.signal?.addEventListener('abort', () => reject(new Error('abort')));
      }),
  );
  vi.stubGlobal('fetch', fetchMock);
  const result = setup();
  act(() => {
    useQueryStore.getState().setQuery('return 42');
    result.current.run();
    result.current.run();
  });
  await waitFor(() => expect(result.current.isPending).toBe(true));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/query/execute',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ query: 'return 42' }),
    }),
  );
  act(() => useQueryStore.getState().setQuery('return 43'));
  expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
  await waitFor(() => expect(result.current.isPending).toBe(false));
  fetchMock.mockResolvedValueOnce(Response.json({ result: 43, ast: null, errors: [] }));
  act(() => result.current.run());
  await waitFor(() => expect(result.current.data?.result).toBe(43));
  expect(result.current.error).toBeNull();
});

it('пропускает пустой ввод и сообщает о сетевом сбое', async () => {
  const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
  vi.stubGlobal('fetch', fetchMock);
  const result = setup();
  act(() => {
    useQueryStore.getState().setQuery('  ');
    result.current.run();
    useQueryStore.getState().setQuery('return 1');
    result.current.run();
  });
  await waitFor(() => expect(result.current.error?.message).toContain('подключиться'));
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it('сообщает об истечении времени ожидания', async () => {
  vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort());
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('timeout')));
  const result = setup();
  act(() => result.current.run());
  await waitFor(() => expect(result.current.error?.message).toContain('15 секунд'));
});
