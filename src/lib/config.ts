// Only the public API URL lives in the frontend. Secrets stay in the backend.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';
