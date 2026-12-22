import { useCallback, useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useQueryStore } from '../store/queryStore';
import { executeQuery } from './executeQuery';

export function useExecuteQuery() {
  const active = useRef<AbortController | null>(null);
  const { mutate, reset, data, error, isPending } = useMutation({
    mutationFn: ({ query, controller }: { query: string; controller: AbortController }) =>
      executeQuery(query, controller.signal),
    networkMode: 'always',
    retry: false,
    onSettled: (_data, _error, { controller }) => {
      if (active.current === controller) active.current = null;
    },
  });

  const run = useCallback(() => {
    const { query } = useQueryStore.getState();
    if (active.current || !query.trim()) return;
    const controller = new AbortController();
    active.current = controller;
    mutate({ query, controller });
  }, [mutate]);

  useEffect(() => {
    // После правки координаты ошибок и результат относятся к старому тексту.
    const unsubscribe = useQueryStore.subscribe((state, previous) => {
      if (state.query === previous.query) return;
      active.current?.abort();
      active.current = null;
      reset();
    });
    return () => {
      unsubscribe();
      active.current?.abort();
    };
  }, [reset]);

  return { run, data, error, isPending };
}
