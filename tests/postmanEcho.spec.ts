import { test, expect } from "@playwright/test";
import { ApiClient } from "../src/apiClient";

// Third real, independent verified target - an HTTP echo service, chosen to
// directly prove each verb (get/post/put/delete) sends what ApiClient claims
// it sends: the response reflects the exact query params / JSON body back.
// Originally scoped against httpbin.org (also from the public-apis list),
// substituted for postman-echo.com after httpbin.org's public instance was
// found genuinely returning 503 Service Unavailable when checked live before
// writing this test - see README "Why postman-echo.com, not httpbin.org".

let client: ApiClient;

test.beforeAll(async () => {
  client = await ApiClient.create("https://postman-echo.com");
});

test.afterAll(async () => {
  await client.dispose();
});

test("GET /get echoes query params", async () => {
  const response = await client.get("/get", { foo: "bar" });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.args.foo).toBe("bar");
});

test("POST /post echoes json body", async () => {
  const response = await client.post("/post", { name: "hybrid-api" });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.json.name).toBe("hybrid-api");
});

test("PUT /put echoes json body", async () => {
  const response = await client.put("/put", { name: "updated" });
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.json.name).toBe("updated");
});

test("DELETE /delete succeeds", async () => {
  const response = await client.delete("/delete");
  expect(response.status()).toBe(200);
});
