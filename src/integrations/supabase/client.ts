import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://bpxdsyfqdbgxpgxflrrf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_kY328q8rpsxUaOgwAN9deA_HoIulVih";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
