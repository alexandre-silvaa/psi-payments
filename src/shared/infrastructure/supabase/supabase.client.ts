import { createClient } from "@supabase/supabase-js";
import { config } from "@/shared/config/config";

export const supabase = createClient(
  config.supabaseUrl,
  config.supabasePublishableKey,
);
