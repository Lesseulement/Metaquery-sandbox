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
  return (
    <>
      {data.errors.length > 0 && (
        <ul role="alert">
          {data.errors.map(({ line, column, message, severity }, index) => (
            <li key={index}>
              {severity === 'warning' && 'Предупреждение. '}
              {line && column && `Строка ${line}, столбец ${column}. `}
              {message}
            </li>
          ))}
        </ul>
      )}
      {!data.errors.some((item) => item.severity !== 'warning') && (
        <pre>{JSON.stringify(data.result, null, 2)}</pre>
      )}
    </>
  );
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
