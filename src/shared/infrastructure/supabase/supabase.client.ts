import { createClient } from "@supabase/supabase-js";
import { config } from "@/shared/config/config";
import type { Database } from "@/shared/@types/database.types";

export const supabase = createClient<Database>(
  config.supabaseUrl,
  config.supabasePublishableKey,
);
