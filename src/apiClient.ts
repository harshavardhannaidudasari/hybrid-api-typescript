import { request, type APIRequestContext, type APIResponse } from "@playwright/test";
import { config } from "./apiConfig";
import { withRetry } from "./retryPolicy";

/**
 * Thin, reusable wrapper around Playwright's APIRequestContext. This is the
 * piece meant to be imported by *other* projects (a UI suite that wants to
 * assert on backend state before/after driving the browser or an app, for
 * example) rather than used only by the tests in this repo - see README
 * "Using this as a library".
 *
 * Construction is async (Playwright's request.newContext() is async), so use
 * the static `create()` factory instead of `new`.
 */
export class ApiClient {
  private constructor(
    private readonly context: APIRequestContext,
    private readonly baseUrl: string,
  ) {}

  static async create(baseUrl: string = config.baseUrl, bearerToken?: string): Promise<ApiClient> {
    const extraHTTPHeaders: Record<string, string> = {};
    if (bearerToken) {
      extraHTTPHeaders["Authorization"] = `Bearer ${bearerToken}`;
    }
    const context = await request.newContext({
      baseURL: baseUrl,
      extraHTTPHeaders,
      timeout: config.timeoutMs,
    });
    return new ApiClient(context, baseUrl);
  }

  /** Returns a new client, same base URL, configured to send this bearer token on every request. */
  async withBearerToken(token: string): Promise<ApiClient> {
    return ApiClient.create(this.baseUrl, token);
  }

  get(path: string, params?: Record<string, string | number>): Promise<APIResponse> {
    return withRetry(() => this.context.get(path, { params }));
  }

  post(path: string, data?: unknown): Promise<APIResponse> {
    return withRetry(() => this.context.post(path, { data }));
  }

  put(path: string, data?: unknown): Promise<APIResponse> {
    return withRetry(() => this.context.put(path, { data }));
  }

  patch(path: string, data?: unknown): Promise<APIResponse> {
    return withRetry(() => this.context.patch(path, { data }));
  }

  delete(path: string): Promise<APIResponse> {
    return withRetry(() => this.context.delete(path));
  }

  async dispose(): Promise<void> {
    await this.context.dispose();
  }
}
