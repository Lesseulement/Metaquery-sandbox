export const demoMode = (import.meta.env.VITE_USE_MOCKS ?? String(import.meta.env.DEV)) === 'true';
export const queryEndpoint = demoMode ? '/api/query/execute' : '/api/v1/query';
