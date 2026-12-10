import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { CONSULTATION_STATUSES } from "./consultation-rules";

const ORDER_STATUSES = ["pending", "paid", "failed", "expired", "refunded", "cancelled"] as const;

export const adminDataFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ status: z.string().max(20).optional() }).parse(v))
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { adminClientFor } = await import("./admin.server");
    const client = await adminClientFor(context.claims as Record<string, unknown>);
    if (!client) return { allowed: false as const, orders: [], quotes: [], consultations: [] };
    let q = client
      .from("orders")
      .select("order_id,created_at,amount,status,schedule_status,customer_name,customer_phone,customer_email,participant_name,participant_age,time_pref,session_mode,services(name)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (data.status && (ORDER_STATUSES as readonly string[]).includes(data.status)) q = q.eq("status", data.status);
    const [orders, quotes, consultations] = await Promise.all([
      q,
      client
        .from("quote_requests")
        .select("id,created_at,company_name,pic_name,pic_title,phone,email,service_type,job_level,participant_count,target_date,notes,status")
        .order("created_at", { ascending: false })
        .limit(200),
      client
        .from("consultation_requests")
        .select("id,created_at,name,phone,email,time_pref,session_mode,preferred_date,status")
        .order("created_at", { ascending: false })
        .limit(200),
    ]);
    if (orders.error || quotes.error || consultations.error) throw new Error("Data admin belum dapat dimuat.");
    return {
      allowed: true as const,
      orders: orders.data.map(({ services, ...o }) => ({ ...o, service_name: services?.name ?? o.order_id })),
      quotes: quotes.data,
      consultations: consultations.data,
    };
  });

export const updateScheduleFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z.object({ order_id: z.string().min(1).max(40), schedule_status: z.enum(["belum", "terjadwal", "selesai"]) }).parse(v),
  )
  .handler(async ({ data, context }) => {
    const { adminClientFor } = await import("./admin.server");
    const client = await adminClientFor(context.claims as Record<string, unknown>);
    if (!client) throw new Error("Akses ditolak");
    const { error } = await client
      .from("orders")
      .update({ schedule_status: data.schedule_status, updated_at: new Date().toISOString() })
      .eq("order_id", data.order_id);
    if (error) throw new Error("Status jadwal belum tersimpan.");
    return { ok: true };
  });

export const updateQuoteStatusFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z.object({ id: z.string().uuid(), status: z.enum(["baru", "ditawarkan", "deal", "batal"]) }).parse(v),
  )
  .handler(async ({ data, context }) => {
    const { adminClientFor } = await import("./admin.server");
    const client = await adminClientFor(context.claims as Record<string, unknown>);
    if (!client) throw new Error("Akses ditolak");
    const { error } = await client.from("quote_requests").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error("Status penawaran belum tersimpan.");
    return { ok: true };
  });

export const updateConsultationStatusFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) =>
    z.object({ id: z.string().uuid(), status: z.enum(CONSULTATION_STATUSES) }).parse(v),
  )
  .handler(async ({ data, context }) => {
    const { adminClientFor } = await import("./admin.server");
    const client = await adminClientFor(context.claims as Record<string, unknown>);
    if (!client) throw new Error("Akses ditolak");
    const { error } = await client.from("consultation_requests").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error("Status konsultasi belum tersimpan.");
    return { ok: true };
  });
