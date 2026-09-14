import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import PageTransition from '@/components/PageTransition';
import type { Invoice, InvoiceStatus } from '@/lib/types';

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id, name, is_superuser')
    .eq('id', user.id)
    .single();
  if (!profile?.company_id) {
    redirect(profile?.is_superuser ? '/superadmin' : '/onboarding');
  }

  const { data: invoices } = await supabase
    .from('invoices')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  const list = (invoices ?? []) as Invoice[];
  const counts: Record<InvoiceStatus, number> = { draft: 0, finalized: 0, paid: 0, cancelled: 0 };
  let outstanding = 0;
  let paidTotal = 0;

  for (const inv of list) {
    counts[inv.status as InvoiceStatus]++;
    if (inv.status === 'finalized') outstanding += inv.total;
    if (inv.status === 'paid') paidTotal += inv.total;
  }

  const recent = list.slice(0, 6);

  const stats = [
    { label: 'Draft', value: counts.draft },
    { label: 'Finalized', value: counts.finalized },
    { label: 'Paid', value: counts.paid },
    { label: 'Cancelled', value: counts.cancelled },
  ];

  return (
    <PageTransition>
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Welcome back{profile.name ? `, ${profile.name}` : ''}</h1>
          <p className="mt-1 text-sm text-slate-500">Here&apos;s how your invoicing is tracking.</p>
        </div>
        <Link href="/invoices/new">
          <Button>New invoice</Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardBody>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{s.label}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{s.value}</p>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardBody>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Outstanding (finalized, unpaid)</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{formatCurrency(outstanding)}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Received (paid)</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{formatCurrency(paidTotal)}</p>
          </CardBody>
        </Card>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Recent invoices</h2>
        <Link href="/invoices" className="text-sm font-medium text-slate-600 hover:underline">
          View all
        </Link>
      </div>

      <Card className="mt-3 overflow-hidden">
        {recent.length === 0 ? (
          <CardBody className="py-12 text-center text-sm text-slate-500">
            No invoices yet.{' '}
            <Link href="/invoices/new" className="font-medium text-slate-900 hover:underline">
              Create your first one
            </Link>
            .
          </CardBody>
        ) : (
          <div className="divide-y divide-slate-100">
            {recent.map((inv) => (
              <Link
                key={inv.id}
                href={`/invoices/${inv.id}`}
                className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-slate-50"
              >
                <div>
                  <p className="font-medium text-slate-900">{inv.invoice_number}</p>
                  <p className="text-sm text-slate-500">
                    {inv.buyer_snapshot?.name ?? '—'} &middot; {formatDate(inv.invoice_date)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={inv.status as InvoiceStatus} />
                  <span className="font-medium text-slate-900">{formatCurrency(inv.total, inv.currency)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
    </PageTransition>
  );
}
