# Hybrid API Automation Framework (TypeScript)

[![CI](https://github.com/harshavardhannaidudasari/hybrid-api-typescript/actions/workflows/ci.yml/badge.svg)](https://github.com/harshavardhannaidudasari/hybrid-api-typescript/actions/workflows/ci.yml)

A small, reusable REST API test client built on Playwright Test's
`APIRequestContext` - built to be **imported by other projects**, not just
run standalone. It's the TypeScript port of `hybrid-api-java`, and the
API-layer sibling to this account's `hybrid-web-mobile-*` (browser + native
mobile UI automation) and `hybrid-selfheal-*` (self-healing UI locators)
project families.

## Why this exists

UI automation projects regularly need to check or set up backend state
without driving the browser/app through every step (e.g. "assert the cart
total via the API instead of reading it off the page", or "create a test
user via the API before a UI login test"). `ApiClient` is meant to be added
as a dependency to those projects for exactly that - `hybrid-web-mobile-typescript`
already runs on Playwright Test, so this uses the same runner's native
`request` API rather than pulling in axios or another HTTP client.

It is **not** tied to one specific API. Every setting - base URL, timeouts,
retry behavior, auth credentials - is overridable via `HYBRID_API_*`
environment variables (same convention as the other two project families'
`HYBRID_*` overrides), so pointing this at a different backend is a config
change, not a code change.

## Using this as a library

```ts
import { ApiClient } from "hybrid-api-typescript/src/apiClient";

const api = await ApiClient.create(); // reads HYBRID_API_BASE_URL, defaults to https://dummyjson.com

// e.g. inside a UI test, verify backend state instead of scraping the DOM:
const product = await api.get("/products/1");
expect((await product.json()).id).toBe(1);

// or authenticate once and reuse the token on every subsequent call:
const login = await api.post("/auth/login", { username: "emilys", password: "emilyspass" });
const { accessToken } = await login.json();
const authed = await api.withBearerToken(accessToken);
await authed.get("/auth/me");
```

Construction is `async` because Playwright's `request.newContext()` is
async - use `ApiClient.create()`, not `new ApiClient()`.

## What's in the box

| File | Purpose |
|---|---|
| `src/apiClient.ts` | `get`/`post`/`put`/`patch`/`delete`, `withBearerToken(token)` returns a new client, every call routed through `withRetry` |
| `src/retryPolicy.ts` | Retries a request up to `HYBRID_API_RETRY_ATTEMPTS` times (default 3, 300ms apart) on a 5xx or thrown connection error - smooths over transient blips against a real public API, never retries 4xx or assertion failures |
| `src/apiConfig.ts` | Every setting + its env var override, in one place |

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `HYBRID_API_BASE_URL` | `https://dummyjson.com` | Target API |
| `HYBRID_API_TIMEOUT_MS` | `10000` | Request timeout |
| `HYBRID_API_RETRY_ATTEMPTS` | `3` | Max attempts per request |
| `HYBRID_API_RETRY_BACKOFF_MS` | `300` | Delay between retries |
| `HYBRID_API_AUTH_USERNAME` / `HYBRID_API_AUTH_PASSWORD` | `emilys` / `emilyspass` | Credentials the auth tests log in with |

## Target API used for this repo's own tests

[dummyjson.com](https://dummyjson.com) - a free, no-signup-required fake
REST API with real CRUD semantics and a working JWT auth flow, used here
purely to prove the client works end-to-end. (`reqres.in`, the other common
choice for this, now requires a paid API key for every endpoint - confirmed
by `curl` returning 401 on a plain `GET /api/users/2` before this project
was built - so it wasn't used.)

## Setup

```bash
cd hybrid-api-typescript
npm install
```

No browser install is needed - `APIRequestContext` makes plain HTTP calls,
it doesn't drive a browser.

## Running

```bash
npm test
```

## What's actually been verified (last real run)

`npx playwright test` -> **7/7 passed** against the live `dummyjson.com`,
first run, no fixes needed:

```
ok  GET /products/1 returns expected fields (297ms)
ok  POST /products/add returns created id and echoes title (427ms)
ok  GET /auth/me rejects request with no token (402ms)
ok  GET /products respects limit param (270ms)
ok  PUT /products/1 returns updated title (265ms)
ok  login then /auth/me returns authenticated user (768ms)
ok  DELETE /products/1 marks isDeleted true (272ms)

7 passed (2.4s)
```

| Test | What it proves |
|---|---|
| `GET /products/1 returns expected fields` | `GET` + JSON body parsing |
| `GET /products respects limit param` | Query params |
| `POST /products/add returns created id and echoes title` | `POST` with a JSON body (`201`) |
| `PUT /products/1 returns updated title` | `PUT` with a JSON body |
| `DELETE /products/1 marks isDeleted true` | `DELETE` |
| `GET /auth/me rejects request with no token` | Protected endpoint correctly `401`s with no auth |
| `login then /auth/me returns authenticated user` | Full auth flow: login for a real JWT, then `withBearerToken` on a second client instance to hit a protected endpoint |

Unlike the Java port (which hit a real "no JSON serializer on classpath"
bug only visible at request time), this TypeScript port passed clean on the
first live run - Playwright's `APIRequestContext` serializes a plain object
passed as `data` to JSON automatically, no extra dependency needed.

## CI

`.github/workflows/ci.yml` runs the full suite against the live API on every
push/PR to `master`. No browser binaries are installed - these are pure API
calls, so CI is just `npm ci` + typecheck + `npx playwright test`.
