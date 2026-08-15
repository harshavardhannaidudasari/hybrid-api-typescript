import { test, expect } from "@playwright/test";
import { ApiClient } from "../src/apiClient";
import { config } from "../src/apiConfig";

let client: ApiClient;

test.beforeAll(async () => {
  client = await ApiClient.create();
});

test.afterAll(async () => {
  await client.dispose();
});

test("GET /auth/me rejects request with no token", async () => {
  const response = await client.get("/auth/me");
  expect(response.status()).toBe(401);
});

test("login then /auth/me returns authenticated user", async () => {
  const login = await client.post("/auth/login", {
    username: config.authUsername,
    password: config.authPassword,
  });
  expect(login.status()).toBe(200);
  const loginBody = await login.json();
  expect(loginBody.accessToken).toBeTruthy();

  const authedClient = await client.withBearerToken(loginBody.accessToken);
  const me = await authedClient.get("/auth/me");
  expect(me.status()).toBe(200);
  const meBody = await me.json();
  expect(meBody.username).toBe(config.authUsername);
  await authedClient.dispose();
});
