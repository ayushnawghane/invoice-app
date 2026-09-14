import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { data: profile } = await supabase.from('profiles').select('company_id, role, name').eq('id', user.id).single();

  if (!profile?.company_id || profile.role !== 'admin') {
    return NextResponse.json({ error: 'Only admins can invite teammates' }, { status: 403 });
  }

  const { email, role } = await request.json();

  if (!email || !['admin', 'member'].includes(role)) {
    return NextResponse.json({ error: 'A valid email and role are required' }, { status: 400 });
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }

  const origin = request.nextUrl.origin;

  const { error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: {
      invited_company_id: profile.company_id,
      invited_role: role,
      name: email.split('@')[0],
    },
    redirectTo: `${origin}/auth/callback`,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await supabase.from('audit_logs').insert({
    user_id: user.id,
    company_id: profile.company_id,
    action: 'user_invited',
    details: `${profile.name} invited ${email} as ${role}`,
  });

  return NextResponse.json({ ok: true });
}
