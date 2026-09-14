import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import UsersManager from '@/components/UsersManager';
import type { Profile } from '@/lib/types';

export default async function UsersPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: me } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (!me?.company_id) redirect('/onboarding');
  if (me.role !== 'admin') redirect('/dashboard');

  const { data: members } = await supabase
    .from('profiles')
    .select('*')
    .eq('company_id', me.company_id)
    .order('created_at', { ascending: true });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold text-slate-900">Users</h1>
      <p className="mt-1 text-sm text-slate-500">
        Manage who has access to your company. Masters, clients and invoices are shared across every member.
      </p>
      <div className="mt-6">
        <UsersManager members={(members ?? []) as Profile[]} />
      </div>
    </div>
  );
}
