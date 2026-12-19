import { isAdminEmail } from "./notify-rules";

export async function adminClientFor(claims: Record<string, unknown>) {
  // Verified JWT claims decide access; the admin client is created only afterwards.
  if (!isAdminEmail(claims["email"])) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
