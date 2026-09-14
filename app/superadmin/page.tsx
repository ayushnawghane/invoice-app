import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { RoleBadge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';
import type { Company, Profile } from '@/lib/types';

export default async function SuperadminPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: me } = await supabase.from('profiles').select('is_superuser').eq('id', user.id).single();
  if (!me?.is_superuser) redirect('/dashboard');

  const [{ data: companies }, { data: profiles }, { data: masters }, { data: clients }, { data: invoices }] =
    await Promise.all([
      supabase.from('companies').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').order('created_at', { ascending: true }),
      supabase.from('company_masters').select('id, company_id'),
      supabase.from('clients').select('id, company_id'),
      supabase.from('invoices').select('id, company_id'),
    ]);

  // Member emails live in auth.users, which isn't reachable through the
  // regular PostgREST client — pull them via the admin API instead.
  const admin = createAdminClient();
  const { data: userList } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const emailById = new Map(userList?.users.map((u) => [u.id, u.email ?? '—']) ?? []);

  const countBy = (rows: { company_id: string }[] | null) => {
    const map = new Map<string, number>();
    (rows ?? []).forEach((r) => map.set(r.company_id, (map.get(r.company_id) ?? 0) + 1));
    return map;
  };

  const masterCounts = countBy(masters);
  const clientCounts = countBy(clients);
  const invoiceCounts = countBy(invoices);

  const membersByCompany = new Map<string, Profile[]>();
  (profiles as Profile[] | null)?.forEach((p) => {
    if (!p.company_id) return;
    const list = membersByCompany.get(p.company_id) ?? [];
    list.push(p);
    membersByCompany.set(p.company_id, list);
  });

  const list = (companies ?? []) as Company[];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold text-slate-900">Superadmin</h1>
      <p className="mt-1 text-sm text-slate-500">Every company on the platform, and who belongs to each.</p>

      <div className="mt-6 space-y-4">
        {list.length === 0 && (
          <Card>
            <CardBody className="py-10 text-center text-sm text-slate-500">No companies yet.</CardBody>
          </Card>
        )}

        {list.map((c) => {
          const members = membersByCompany.get(c.id) ?? [];
          return (
            <Card key={c.id}>
              <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-slate-900">{c.name}</h2>
                  <p className="text-xs text-slate-500">Created {formatDate(c.created_at)}</p>
                </div>
                <div className="flex gap-4 text-xs text-slate-500">
                  <span>{masterCounts.get(c.id) ?? 0} masters</span>
                  <span>{clientCounts.get(c.id) ?? 0} clients</span>
                  <span>{invoiceCounts.get(c.id) ?? 0} invoices</span>
                </div>
              </CardHeader>
              <CardBody>
                {members.length === 0 ? (
                  <p className="text-sm text-slate-400">No members.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {members.map((m) => (
                      <div key={m.id} className="flex items-center justify-between gap-3 py-2">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{m.name}</p>
                          <p className="text-xs text-slate-500">{emailById.get(m.id) ?? '—'}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {m.is_superuser && <RoleBadge role="superuser" />}
                          <RoleBadge role={m.role} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
