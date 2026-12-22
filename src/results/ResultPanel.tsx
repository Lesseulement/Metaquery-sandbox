import type { QueryResponse } from '../api/response';

interface ResultProps {
  data?: QueryResponse;
  error: Error | null;
  isPending: boolean;
}

function Output({ data, error, isPending }: ResultProps) {
  if (error) return <p role="alert">{error.message}</p>;
  if (isPending || !data) {
    return (
      <div className="empty-result">{isPending ? 'Выполняем запрос…' : 'Результатов пока нет'}</div>
    );
  }
  if (data.errors.length) {
    return (
      <ul role="alert">
        {data.errors.map(({ line, column, message }, index) => (
          <li key={index}>
            Строка {line}, столбец {column}. {message}
          </li>
        ))}
      </ul>
    );
  }
  return <pre>{JSON.stringify(data.result, null, 2)}</pre>;
}

export function ResultPanel(props: ResultProps) {
  return (
    <section className="panel" aria-labelledby="result-heading">
      <h2 id="result-heading">
        <span className="panel-icon" aria-hidden="true">
          {'{ }'}
        </span>
        Результат
      </h2>
      <div className="output" aria-live="polite" aria-busy={props.isPending}>
        <Output {...props} />
      </div>
    </section>
  );
}
