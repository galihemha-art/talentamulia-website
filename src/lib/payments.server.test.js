import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from "bun:test";
import { createServer } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { createHash } from "node:crypto";
const originalFetch = globalThis.fetch;
const variables = [
  "MIDTRANS_SERVER_KEY",
  "MIDTRANS_CLIENT_KEY",
  "MIDTRANS_SIGNATURE_KEY",
  "MIDTRANS_IS_PRODUCTION",
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "LOVABLE_API_KEY",
  "RESEND_API_KEY",
];
const saved = Object.fromEntries(variables.map((key) => [key, process.env[key]]));
let vite, payments, calls, service, storedOrder;
const json = (value) => Response.json(value);
const key = "unit-test-fixture-not-a-provider-credential";
const input = {
  service_slug: "konsultasi-psikologi",
  customer_name: "Uji",
  customer_phone: "081234567890",
  customer_email: "test@example.com",
  time_pref: "Pagi",
  session_mode: "zoom",
  consent: true,
};
beforeAll(async () => {
  vite = await createServer({
    configFile: false,
    server: { middlewareMode: true },
    appType: "custom",
    plugins: [tsConfigPaths({ projects: [`${process.cwd()}/tsconfig.json`] })],
  });
  payments = await vite.ssrLoadModule("/src/lib/payments.server.ts");
});
beforeEach(() => {
  process.env["MIDTRANS_SERVER_KEY"] = key;
  process.env["MIDTRANS_CLIENT_KEY"] = "unit-test-publishable-fixture";
  delete process.env["MIDTRANS_SIGNATURE_KEY"];
  process.env["MIDTRANS_IS_PRODUCTION"] = "false";
  process.env["SUPABASE_URL"] = "https://database.example.com";
  process.env["SUPABASE_SERVICE_ROLE_KEY"] = "unit-test-database-fixture";
  process.env["LOVABLE_API_KEY"] = "unit-test-gateway-fixture";
  process.env["RESEND_API_KEY"] = "unit-test-resend-fixture";
  calls = [];
  storedOrder = { paid_email_sent_at: null, customer_name: "Uji", customer_phone: "081234567890", customer_email: "test@example.com", time_pref: "Pagi", session_mode: "zoom", order_id: "TM-20261210-ABCDE", status: "pending", amount: 300000, services: { name: "Konsultasi Psikologi" } };
  service = {
    slug: "konsultasi-psikologi",
    name: "Konsultasi Psikologi",
    category: "individu",
    price: 300000,
    active: true,
    checkout_enabled: true,
  };
  globalThis.fetch = async (url, options = {}) => {
    const path = new URL(typeof url === "string" ? url : url.url).pathname;
    const body = options.body ? JSON.parse(options.body) : null;
    calls.push({ path, body, method: options.method ?? "GET" });
    if (path.endsWith("/emails")) return json({ id: `email-${calls.length}` });
    if (path.endsWith("/orders") && options.method === "PATCH" && body.paid_email_sent_at) {
      if (storedOrder.status !== "paid" || storedOrder.paid_email_sent_at) return new Response(null, { status: 204 });
      storedOrder.paid_email_sent_at = body.paid_email_sent_at;
      return json(storedOrder);
    }
    if (path.endsWith("/services")) return json(service);
    if (path.endsWith("/transactions")) return json({ token: "unit-test-snap-fixture" });
    if (path.endsWith("/status"))
      return json({
        order_id: "TM-20261210-ABCDE",
        gross_amount: "300000.00",
        transaction_status: "settlement",
        payment_type: "bank_transfer",
        transaction_id: "test-transaction",
      });
    if (path.endsWith("/orders") && (options.method ?? "GET") === "GET")
      return json(storedOrder);
    if (path.endsWith("apply_midtrans_status")) storedOrder.status = body.p_status;
    return new Response(null, { status: 204 });
  };
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const key of variables) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});
afterAll(async () => {
  await vite.close();
});
function notification(overrides = {}) {
  const body = {
    order_id: "TM-20261210-ABCDE",
    status_code: "200",
    gross_amount: "300000.00",
    transaction_status: "pending",
    ...overrides,
  };
  body.signature_key = createHash("sha512")
    .update(body.order_id + body.status_code + body.gross_amount + key)
    .digest("hex");
  return new Request("https://app.example.com/api/public/midtrans-webhook", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
test("server ignores browser amount and uses service price for order and Midtrans", async () => {
  await payments.createTransaction({ ...input, amount: 1 });
  const snap = calls.find((call) => call.path.endsWith("/transactions"));
  const order = calls.find((call) => call.path.endsWith("/orders") && call.method === "POST");
  expect(snap.body.transaction_details.gross_amount).toBe(300000);
  expect(order.body.amount).toBe(300000);
  expect(snap.body.expiry).toEqual({ unit: "hours", duration: 24 });
});
test("online booking is enabled only for the exact production value true", () => {
  for (const value of [undefined, "false", "TRUE", "1", ""]) {
    if (value === undefined) delete process.env["MIDTRANS_IS_PRODUCTION"];
    else process.env["MIDTRANS_IS_PRODUCTION"] = value;
    expect(payments.paymentConfig().production).toBe(false);
  }
  process.env["MIDTRANS_IS_PRODUCTION"] = "true";
  expect(payments.paymentConfig().production).toBe(true);
});
test("inactive or checkout-disabled service cannot create an order", async () => {
  service.active = false;
  await expect(payments.createTransaction(input)).rejects.toThrow("tidak tersedia");
  service.active = true;
  service.checkout_enabled = false;
  await expect(payments.createTransaction(input)).rejects.toThrow("tidak tersedia");
  expect(calls.some((call) => call.method === "POST")).toBe(false);
});
test("server requires participant age for developmental assessment", async () => {
  service.slug = "asesmen-tumbuh-kembang";
  await expect(
    payments.createTransaction({ ...input, service_slug: service.slug }),
  ).rejects.toThrow("Usia/kelas");
  expect(calls.some((call) => call.method === "POST")).toBe(false);
});
test("invalid signature returns 403 before provider or database access", async () => {
  const request = notification();
  const body = await request.json();
  body.signature_key = "0".repeat(128);
  const result = await payments.handleMidtransWebhook(
    new Request(request.url, { method: "POST", body: JSON.stringify(body) }),
  );
  expect(result.status).toBe(403);
  expect(calls.length).toBe(0);
});
test("webhook trusts confirmed Midtrans status, strips signature and updates atomically", async () => {
  const result = await payments.handleMidtransWebhook(notification());
  expect(result.status).toBe(200);
  const rpc = calls.find((call) => call.path.endsWith("apply_midtrans_status"));
  expect(rpc.body.p_status).toBe("paid");
  expect(rpc.body.p_amount).toBe(300000);
  expect(rpc.body.p_notification).not.toHaveProperty("signature_key");
});
test("notification amount mismatch is refused without updating an order", async () => {
  const result = await payments.handleMidtransWebhook(notification({ gross_amount: "1.00" }));
  expect(result.status).toBe(409);
  expect(calls.some((call) => call.path.endsWith("apply_midtrans_status"))).toBe(false);
});
test("sandbox verifies with Server Key when a separate signature key is configured", async () => {
  process.env["MIDTRANS_SIGNATURE_KEY"] = "separate-unit-test-fixture";
  expect((await payments.handleMidtransWebhook(notification())).status).toBe(200);
  process.env["MIDTRANS_IS_PRODUCTION"] = "true";
  expect((await payments.handleMidtransWebhook(notification())).status).toBe(403);
});

test("provider notifications signed with the separate signature key are accepted", async () => {
  const signatureKey = "separate-unit-test-fixture";
  process.env["MIDTRANS_SIGNATURE_KEY"] = signatureKey;
  const signed = (production) => {
    const body = {
      order_id: "TM-20261210-ABCDE",
      status_code: "200",
      gross_amount: "300000.00",
      transaction_status: "pending",
    };
    body.signature_key = createHash("sha512")
      .update(body.order_id + body.status_code + body.gross_amount + signatureKey)
      .digest("hex");
    if (production) process.env["MIDTRANS_IS_PRODUCTION"] = "true";
    return new Request("https://app.example.com/api/public/midtrans-webhook", {
      method: "POST",
      body: JSON.stringify(body),
    });
  };
  expect((await payments.handleMidtransWebhook(signed(false))).status).toBe(200);
  expect((await payments.handleMidtransWebhook(signed(true))).status).toBe(200);
  const rpc = calls.find((call) => call.path.endsWith("apply_midtrans_status"));
  expect(rpc.body.p_status).toBe("paid");
});

test("public order status exposes only status, service name and amount", async () => {
  globalThis.fetch = async () =>
    json({
      status: "pending",
      amount: 300000,
      services: { name: "Konsultasi Psikologi" },
      customer_name: "Private",
      customer_email: "private@example.com",
      snap_token: "private-fixture",
    });
  const result = await payments.getOrderStatus("TM-20261210-ABCDE");
  expect(result).toEqual({
    status: "pending",
    amount: 300000,
    service_name: "Konsultasi Psikologi",
  });
});

function diagnostic(overrides = {}) {
  const request = notification({ order_id: "TM-00000000-PROBE", gross_amount: "0.00", ...overrides });
  return new Request(request.url + "?sandbox_check=1", request);
}
test("signed sandbox diagnostic acknowledges delivery without provider or database access", async () => {
  const response = await payments.handleMidtransWebhook(diagnostic());
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    ok: true, mode: "sandbox", diagnostic: true, payment_updated: false,
  });
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(calls).toEqual([]);
});
test("diagnostic cannot bypass signature verification", async () => {
  const request = diagnostic();
  const body = await request.json();
  body.signature_key = "0".repeat(128);
  const response = await payments.handleMidtransWebhook(
    new Request(request.url, { method: "POST", body: JSON.stringify(body) }),
  );
  expect(response.status).toBe(403);
  expect(calls).toEqual([]);
});
test("diagnostic is disabled in production", async () => {
  process.env["MIDTRANS_IS_PRODUCTION"] = "true";
  expect((await payments.handleMidtransWebhook(diagnostic())).status).toBe(403);
  expect(calls).toEqual([]);
});
test("diagnostic refuses real order IDs and nonzero amounts without touching orders", async () => {
  expect((await payments.handleMidtransWebhook(diagnostic({ order_id: "TM-20261210-ABCDE" }))).status).toBe(400);
  expect((await payments.handleMidtransWebhook(diagnostic({ gross_amount: "1.00" }))).status).toBe(400);
  expect((await payments.handleMidtransWebhook(diagnostic({ status_code: "201" }))).status).toBe(400);
  expect(calls).toEqual([]);
});
test("pending order is reconciled against confirmed provider status when webhook is missing", async () => {
  expect(await payments.getOrderStatus("TM-20261210-ABCDE")).toEqual({
    status: "paid", amount: 300000, service_name: "Konsultasi Psikologi",
  });
  const rpc = calls.find((call) => call.path.endsWith("apply_midtrans_status"));
  expect(rpc.body.p_amount).toBe(300000);
  expect(rpc.body.p_notification.source).toBe("status_check");
  expect(rpc.body.p_notification).not.toHaveProperty("signature_key");
});
test("status check cannot reconcile a different order or mismatched amount", async () => {
  const stub = globalThis.fetch;
  for (const changed of [{ order_id: "TM-20261210-WRONG" }, { gross_amount: "1.00" }]) {
    process.env["LOVABLE_API_KEY"] = "unit-test-gateway-fixture";
  process.env["RESEND_API_KEY"] = "unit-test-resend-fixture";
  calls = [];
    globalThis.fetch = async (url, options) => {
      if (new URL(url).pathname.endsWith("/status")) return json({
        order_id: "TM-20261210-ABCDE", gross_amount: "300000.00", transaction_status: "settlement", ...changed,
      });
      return stub(url, options);
    };
    expect((await payments.getOrderStatus("TM-20261210-ABCDE")).status).toBe("pending");
    expect(calls.some((call) => call.path.endsWith("apply_midtrans_status"))).toBe(false);
  }
});
test("provider outage leaves a pending order unchanged", async () => {
  const stub = globalThis.fetch;
  globalThis.fetch = async (url, options) => new URL(url).pathname.endsWith("/status")
    ? new Response(null, { status: 503 }) : stub(url, options);
  expect((await payments.getOrderStatus("TM-20261210-ABCDE")).status).toBe("pending");
  expect(calls.some((call) => call.path.endsWith("apply_midtrans_status"))).toBe(false);
});
test("already paid order is not downgraded by a status check", async () => {
  storedOrder.status = "paid";
  expect((await payments.getOrderStatus("TM-20261210-ABCDE")).status).toBe("paid");
  expect(calls.some((call) => call.path.endsWith("/status"))).toBe(false);
});

test("first paid webhook awaits both Resend emails and duplicate does not resend", async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const stub = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (new URL(typeof url === "string" ? url : url.url).pathname.endsWith("/emails")) await gate;
    return stub(url, options);
  };
  let completed = false;
  const pending = payments.handleMidtransWebhook(notification()).then(result => { completed = true; return result; });
  // Observe entry into Resend without time-based waits.
  while (!storedOrder.paid_email_sent_at) await new Promise(resolve => setImmediate(resolve));
  expect(completed).toBe(false);
  release();
  expect((await pending).status).toBe(200);
  const emails = calls.filter(call => call.path.endsWith("/emails"));
  expect(emails.length).toBe(2);
  expect(emails[0].body.to).toEqual(["test@example.com"]);
  expect(emails[1].body.to).toEqual(["psikolog.bundalia@gmail.com"]);
  expect((await payments.handleMidtransWebhook(notification())).status).toBe(200);
  expect(calls.filter(call => call.path.endsWith("/emails")).length).toBe(2);
});
test("status-check-first sends two emails and later webhook does not resend", async () => {
  expect((await payments.getOrderStatus("TM-20261210-ABCDE")).status).toBe("paid");
  expect(calls.filter(call => call.path.endsWith("/emails")).length).toBe(2);
  expect((await payments.handleMidtransWebhook(notification())).status).toBe(200);
  expect(calls.filter(call => call.path.endsWith("/emails")).length).toBe(2);
});
test("Resend failure still attempts both recipients and webhook returns 200", async () => {
  const stub = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    const result = await stub(url, options);
    return new URL(typeof url === "string" ? url : url.url).pathname.endsWith("/emails")
      ? Response.json({ message: "provider-test-failure" }, { status: 503 }) : result;
  };
  expect((await payments.handleMidtransWebhook(notification())).status).toBe(200);
  expect(calls.filter(call => call.path.endsWith("/emails")).length).toBe(2);
});
test("pending verified notification does not send paid emails", async () => {
  const stub = globalThis.fetch;
  globalThis.fetch = async (url, options) => new URL(typeof url === "string" ? url : url.url).pathname.endsWith("/status")
    ? json({ order_id: "TM-20261210-ABCDE", gross_amount: "300000.00", transaction_status: "pending" }) : stub(url, options);
  expect((await payments.handleMidtransWebhook(notification())).status).toBe(200);
  expect(calls.filter(call => call.path.endsWith("/emails")).length).toBe(0);
});
