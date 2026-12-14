import { createClient } from "@supabase/supabase-js";
import { keys } from "./keys.js";

// Service-role client: bypasses RLS, so it must only ever run on the server.
export const supabase = createClient(keys.supabaseUrl, keys.supabaseServiceKey, {
  auth: { persistSession: false },
});
