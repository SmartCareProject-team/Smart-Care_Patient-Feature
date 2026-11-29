// true = fake data (no backend needed). Set VITE_USE_MOCK=false to use the real API
// (docker-compose does this automatically). Default stays true for local dev.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
