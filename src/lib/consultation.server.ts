import type { z } from "zod";
import { buildConsultationEmail, consultationSchema } from "./consultation-rules";

export async function submitConsultation(input: z.infer<typeof consultationSchema>) {
  const { consent: _consent, email, preferred_date, ...data } = consultationSchema.parse(input);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: row, error } = await supabaseAdmin
    .from("consultation_requests")
    .insert({ ...data, email: email || null, preferred_date: preferred_date || null })
    .select("id,name,phone,email,time_pref,session_mode,preferred_date")
    .single();
  if (error || !row) throw new Error("Permintaan belum tersimpan. Coba lagi atau hubungi kami via WhatsApp.");
  try {
    const { sendEmail } = await import("./notify.server");
    await sendEmail(buildConsultationEmail(row));
  } catch (e) {
    // The request is stored; email failure is logged without form contents.
    console.error("Consultation email failed", { id: row.id, error: e instanceof Error ? e.message : String(e) });
  }
  return { ok: true };
}
