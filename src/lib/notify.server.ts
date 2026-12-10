import { EMAIL_FROM, buildPaidEmails, buildQuoteEmail, type QuoteRow } from "./notify-rules";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

export async function sendEmail(mail: { to: string; subject: string; html: string; text: string }) {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const resendKey = process.env["RESEND_API_KEY"];
  if (!lovableKey || !resendKey) throw new Error("Email belum dikonfigurasi");
  const response = await fetch(`${GATEWAY_URL}/emails`, {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": resendKey,
    },
    body: JSON.stringify({ from: EMAIL_FROM, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text }),
  });
  if (!response.ok) {
    throw new Error(`Resend request failed [${response.status}]: ${(await response.text()).slice(0, 500)}`);
  }
}

async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** Sends the paid emails once: the claim column is set atomically before sending. Never throws. */
export async function notifyOrderPaidOnce(orderId: string) {
  try {
    const client = await db();
    const { data, error } = await client
      .from("orders")
      .update({ paid_email_sent_at: new Date().toISOString() })
      .eq("order_id", orderId)
      .eq("status", "paid")
      .is("paid_email_sent_at", null)
      .select("order_id,amount,customer_name,customer_phone,customer_email,participant_name,participant_age,time_pref,session_mode,services(name)")
      .maybeSingle();
    if (error) throw new Error(`claim failed: ${error.message}`);
    if (!data) return; // not paid, or already notified
    const mails = buildPaidEmails({ ...data, service_name: data.services?.name ?? "Layanan Talenta Mulia" });
    for (const [who, mail] of [["client", mails.client], ["admin", mails.admin]] as const) {
      try {
        await sendEmail(mail);
      } catch (e) {
        console.error(`Paid email to ${who} failed`, { order_id: orderId, error: e instanceof Error ? e.message : String(e) });
      }
    }
  } catch (e) {
    console.error("Paid notification failed", { order_id: orderId, error: e instanceof Error ? e.message : String(e) });
  }
}

export async function notifyQuote(row: QuoteRow) {
  try {
    await sendEmail(buildQuoteEmail(row));
  } catch (e) {
    console.error("Quote email failed", { error: e instanceof Error ? e.message : String(e) });
  }
}
