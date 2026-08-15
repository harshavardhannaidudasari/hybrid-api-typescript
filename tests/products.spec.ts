import { test, expect } from "@playwright/test";
import { ApiClient } from "../src/apiClient";

let client: ApiClient;

test.beforeAll(async () => {
  client = await ApiClient.create();
});

test.afterAll(async () => {
  await client.dispose();
});

test("GET /products/1 returns expected fields", async () => {
  const response = await client.get("/products/1");
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.id).toBe(1);
  expect(body.title.length).toBeGreaterThan(0);
});

test("GET /products respects limit param", async () => {
  const response = await client.get("/products", { limit: 5 });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.products.length).toBe(5);
});

test("POST /products/add returns created id and echoes title", async () => {
  const response = await client.post("/products/add", { title: "hybrid-api test product" });
  expect(response.status()).toBe(201);
  const body = await response.json();
  expect(body.id).toBeGreaterThan(0);
  expect(body.title).toBe("hybrid-api test product");
});

test("PUT /products/1 returns updated title", async () => {
  const response = await client.put("/products/1", { title: "hybrid-api updated title" });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.title).toBe("hybrid-api updated title");
});

test("DELETE /products/1 marks isDeleted true", async () => {
  const response = await client.delete("/products/1");
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.isDeleted).toBe(true);
});
