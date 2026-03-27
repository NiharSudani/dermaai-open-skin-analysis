const DEFAULT_JWT_SECRET = "skinguard_fallback_secret_key";
let hasWarnedJwtFallback = false;

/**
 * Resolve JWT secret for server routes.
 * Keeps fallback behavior for local development while warning once.
 */
export function getJwtSecret(): string {
  const value = process.env.JWT_SECRET;
  if (value && value.trim().length > 0) {
    return value;
  }

  if (!hasWarnedJwtFallback) {
    // eslint-disable-next-line no-console
    console.warn("JWT_SECRET is not set; using development fallback secret.");
    hasWarnedJwtFallback = true;
  }
  return DEFAULT_JWT_SECRET;
}

