interface Position {
  line: number;
  column: number;
}

export interface QueryError {
  message: string;
  line?: number;
  column?: number;
  end?: Position;
  severity?: 'warning' | 'error';
}

export interface AstNode {
  type: string;
  value?: string;
  children?: AstNode[];
}

export interface QueryResponse {
  result: unknown;
  ast: AstNode | null;
  errors: QueryError[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCoordinate(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

function isPosition(value: unknown): value is Position {
  return isRecord(value) && isCoordinate(value.line) && isCoordinate(value.column);
}

function isQueryError(value: unknown): value is QueryError {
  return isRecord(value) && typeof value.message === 'string' && isPosition(value);
}

function isAstNode(value: unknown): value is AstNode {
  return (
    isRecord(value) &&
    typeof value.type === 'string' &&
    (value.value === undefined || typeof value.value === 'string') &&
    (value.children === undefined ||
      (Array.isArray(value.children) && value.children.every(isAstNode)))
  );
}

function adaptDiagnostic(value: unknown): QueryError {
  if (
    !isRecord(value) ||
    typeof value.message !== 'string' ||
    typeof value.code !== 'string' ||
    (value.severity !== 'error' && value.severity !== 'warning') ||
    (value.start !== null && !isPosition(value.start)) ||
    (value.end !== null && !isPosition(value.end))
  ) {
    throw new Error('Сервер вернул некорректную диагностику.');
  }
  return {
    message: `${value.code} · ${value.message}`,
    severity: value.severity,
    line: value.start?.line,
    column: value.start?.column,
    end: value.end ?? undefined,
  };
}

function adaptYadro(body: Record<string, unknown>, status: number): QueryResponse {
  const { columns, rows, diagnostics, ok } = body;
  if (
    !Array.isArray(diagnostics) ||
    !Array.isArray(columns) ||
    !Array.isArray(rows) ||
    !columns.every((name) => typeof name === 'string') ||
    !rows.every((row) => Array.isArray(row) && row.length === columns.length) ||
    ok !== (status === 200)
  ) {
    throw new Error('Сервер вернул ответ в неизвестном формате.');
  }
  const errors = diagnostics.map(adaptDiagnostic);
  if (!ok) {
    if (!errors.length) throw new Error('Сервер отклонил запрос без описания ошибки.');
    return { result: null, ast: null, errors };
  }
  const result = rows.map((row) =>
    Object.fromEntries(columns.map((name, index) => [name, row[index]])),
  );
  return { result, ast: null, errors };
}

export function adaptResponse(body: unknown, status: number): QueryResponse {
  if (isRecord(body) && 'ok' in body && [200, 422, 503].includes(status)) {
    return adaptYadro(body, status);
  }
  const success = status >= 200 && status < 300;
  if (isRecord(body) && Array.isArray(body.errors) && body.errors.every(isQueryError)) {
    if (body.errors.length && (success || status === 400 || status === 422)) {
      return { result: null, ast: null, errors: body.errors };
    }
    if (success && 'result' in body && (body.ast === null || isAstNode(body.ast))) {
      return { result: body.result, ast: body.ast, errors: [] };
    }
  }
  if ([400, 413, 501].includes(status) && isRecord(body) && typeof body.message === 'string') {
    throw new Error(body.message);
  }
  if (!success) throw new Error(`Ошибка сервера (HTTP ${status}). Повторите запрос позже.`);
  throw new Error('Сервер вернул ответ в неизвестном формате.');
}
