import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/lib/types';

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      // @supabase/ssr defaults to 'pkce', which requires the recovery link to
      // be opened in the exact browser tab that requested it (it needs a
      // locally-stored code verifier). That breaks on mobile, where the OS
      // opens the link inside the installed PWA instead — a separate context
      // without that verifier. 'implicit' embeds the session tokens directly
      // in the redirect, so the link works from any browser/app/device.
      auth: { flowType: 'implicit' },
    }
  );
}
