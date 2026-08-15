import type { APIResponse } from "@playwright/test";
import { config } from "./apiConfig";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retries a request up to maxAttempts times on a 5xx response or a thrown
 * connection error, with a fixed backoff between attempts. 4xx responses and
 * assertion failures are never retried - only transient-blip conditions.
 */
export async function withRetry(
  fn: () => Promise<APIResponse>,
  maxAttempts: number = config.retryAttempts,
  backoffMs: number = config.retryBackoffMs,
): Promise<APIResponse> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fn();
      if (response.status() < 500) {
        return response;
      }
      lastError = new Error(`Server error ${response.status()} on attempt ${attempt}`);
    } catch (err) {
      lastError = err;
    }
    if (attempt < maxAttempts) {
      await sleep(backoffMs);
    }
  }
  throw lastError;
}
