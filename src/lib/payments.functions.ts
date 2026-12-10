import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { checkoutSchema, quoteSchema, orderIdSchema } from "./payment-rules";
export const paymentModeFn = createServerFn({ method: "GET" })
  .handler(async () => {
    setResponseHeader("Cache-Control", "no-store");
    const { paymentConfig } = await import("./payments.server");
    return { production: paymentConfig().production };
  });
export const checkoutServiceFn = createServerFn({ method: "GET" })
  .inputValidator((value: unknown) => z.object({ slug: z.string().min(1).max(100) }).parse(value))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { getCheckoutService } = await import("./payments.server");
    return getCheckoutService(data.slug);
  });
export const createTransactionFn = createServerFn({ method: "POST" })
  .inputValidator((value: unknown) => checkoutSchema.parse(value))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { createTransaction } = await import("./payments.server");
    return createTransaction(data);
  });
export const orderStatusFn = createServerFn({ method: "GET" })
  .inputValidator((value: unknown) => z.object({ order_id: orderIdSchema }).parse(value))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { getOrderStatus } = await import("./payments.server");
    return getOrderStatus(data.order_id);
  });
export const submitQuoteFn = createServerFn({ method: "POST" })
  .inputValidator((value: unknown) => quoteSchema.parse(value))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { submitQuote } = await import("./payments.server");
    return submitQuote(data);
  });
