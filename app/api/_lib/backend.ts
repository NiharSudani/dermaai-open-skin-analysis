const DEFAULT_BACKEND_URL = "http://127.0.0.1:5000";

/**
 * Returns the backend base URL used by Next.js API proxy routes.
 */
export function getBackendUrl(): string {
  return process.env.NEXT_PUBLIC_PREDICT_API_URL ?? DEFAULT_BACKEND_URL;
}

