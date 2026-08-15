function env(key: string, fallback: string): string {
  const value = process.env[key];
  return value && value.trim().length > 0 ? value : fallback;
}

/**
 * Every setting has a HYBRID_API_* env var override so this library can be
 * pointed at a different backend (or auth flow) without touching code -
 * that's what makes it reusable across projects/environments.
 */
export const config = {
  baseUrl: env("HYBRID_API_BASE_URL", "https://dummyjson.com"),
  timeoutMs: Number(env("HYBRID_API_TIMEOUT_MS", "10000")),
  retryAttempts: Number(env("HYBRID_API_RETRY_ATTEMPTS", "3")),
  retryBackoffMs: Number(env("HYBRID_API_RETRY_BACKOFF_MS", "300")),
  authUsername: env("HYBRID_API_AUTH_USERNAME", "emilys"),
  authPassword: env("HYBRID_API_AUTH_PASSWORD", "emilyspass"),
};
