import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import InvoiceSearchBox from '@/components/InvoiceSearchBox';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Invoice, InvoiceStatus } from '@/lib/types';

interface SearchParams {
  status?: string;
  search?: string;
}

export default async function InvoicesPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: me } = user
    ? await supabase.from('profiles').select('role').eq('id', user.id).single()
    : { data: null };
  const isAdmin = me?.role === 'admin';

  let query = supabase
    .from('invoices')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  const VALID_STATUSES: InvoiceStatus[] = ['draft', 'finalized', 'paid', 'cancelled'];
  if (searchParams.status && (VALID_STATUSES as string[]).includes(searchParams.status)) {
    query = query.eq('status', searchParams.status as InvoiceStatus);
  }
  if (searchParams.search) {
    const term = searchParams.search.replace(/[,%]/g, '');
    query = query.or(
      `invoice_number.ilike.%${term}%,buyer_snapshot->>name.ilike.%${term}%,notes.ilike.%${term}%`
    );
  }

  const { data: invoices } = await query;
  const list = (invoices ?? []) as Invoice[];

  const STATUS_FILTERS: { label: string; value: string }[] = [
    { label: 'All', value: '' },
    { label: 'Draft', value: 'draft' },
    { label: 'Finalized', value: 'finalized' },
    { label: 'Paid', value: 'paid' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Invoices</h1>
          <p className="mt-1 text-sm text-slate-500">Track, edit and audit every invoice you&apos;ve issued.</p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link href="/invoices/trash">
              <Button variant="secondary">Trash</Button>
            </Link>
          )}
          <Link href="/invoices/new">
            <Button>New invoice</Button>
          </Link>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => {
            const params = new URLSearchParams();
            if (f.value) params.set('status', f.value);
            if (searchParams.search) params.set('search', searchParams.search);
            const href = params.toString() ? `/invoices?${params.toString()}` : '/invoices';
            return (
              <Link
                key={f.value}
                href={href}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                  (searchParams.status ?? '') === f.value
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </Link>
            );
          })}
        </div>
        <InvoiceSearchBox initialValue={searchParams.search} />
      </div>

      {list.length === 0 ? (
        <Card>
          <CardBody className="py-12 text-center text-sm text-slate-500">No invoices found.</CardBody>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link href={`/invoices/${inv.id}`} className="font-medium text-slate-900 hover:underline">
                        {inv.invoice_number}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{inv.buyer_snapshot?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(inv.invoice_date)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={inv.status as InvoiceStatus} />
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      {formatCurrency(inv.total, inv.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
