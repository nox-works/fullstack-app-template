import { createBrowserClient as createBrowserClientOrig } from "@supabase/ssr";

let clientInstance: ReturnType<typeof createBrowserClientOrig> | null = null;

export function createSupabaseBrowserClient() {
  if (!clientInstance) {
    clientInstance = createBrowserClientOrig(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return clientInstance;
}