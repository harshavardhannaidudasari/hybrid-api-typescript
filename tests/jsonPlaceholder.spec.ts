import { test, expect } from "@playwright/test";
import { ApiClient } from "../src/apiClient";

// Second real, independent verified target (alongside dummyjson.com) proving
// ApiClient genuinely works against any REST API via its baseUrl parameter -
// no framework changes were needed to add this, only new test files.
// jsonplaceholder.typicode.com is built for the exact same purpose as
// dummyjson.com ("fake REST API for testing and prototyping"), sourced from
// the public-apis list (github.com/public-apis/public-apis).

let client: ApiClient;

test.beforeAll(async () => {
  client = await ApiClient.create("https://jsonplaceholder.typicode.com");
});

test.afterAll(async () => {
  await client.dispose();
});

test("GET /posts/1 returns expected fields", async () => {
  const response = await client.get("/posts/1");
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.id).toBe(1);
  expect(body.title.length).toBeGreaterThan(0);
});

test("GET /posts respects limit param", async () => {
  const response = await client.get("/posts", { _limit: 5 });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.length).toBe(5);
});

test("POST /posts returns created id and echoes title", async () => {
  const response = await client.post("/posts", { title: "hybrid-api test", body: "testing", userId: 1 });
  expect(response.status()).toBe(201);
  const body = await response.json();
  expect(body.id).toBeGreaterThan(0);
  expect(body.title).toBe("hybrid-api test");
});

test("PUT /posts/1 returns updated title", async () => {
  const response = await client.put("/posts/1", { id: 1, title: "updated title", body: "updated", userId: 1 });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.title).toBe("updated title");
});

test("DELETE /posts/1 succeeds", async () => {
  const response = await client.delete("/posts/1");
  expect(response.status()).toBe(200);
});
