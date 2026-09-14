import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Paths reachable without a session.
const OPEN_PATHS = ['/login', '/register', '/auth/callback', '/reset-password'];
// Of those, the ones a logged-in user should be bounced away from (back to
// the app) rather than allowed to revisit — /auth/callback and
// /auth/set-password are intentionally excluded since they're part of the
// invite-acceptance flow for an already-authenticated (or just-authenticated) user.
const REDIRECT_IF_LOGGED_IN = ['/login', '/register'];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isOpen = OPEN_PATHS.some((p) => path.startsWith(p)) || path.startsWith('/auth/set-password');
  const shouldBounceLoggedIn = REDIRECT_IF_LOGGED_IN.some((p) => path.startsWith(p));

  // API routes handle their own auth (returning proper 401 JSON) — never
  // redirect them to the login page, just keep the session cookie refreshed.
  if (path.startsWith('/api')) {
    return response;
  }

  if (!user && !isOpen && path !== '/') {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (user && shouldBounceLoggedIn) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return response;
}
