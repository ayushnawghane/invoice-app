import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Card, CardBody } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import RestoreInvoiceButton from '@/components/RestoreInvoiceButton';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Invoice, InvoiceStatus } from '@/lib/types';

export default async function InvoicesTrashPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: me } = await supabase.from('profiles').select('role, company_id').eq('id', user.id).single();
  if (!me?.company_id) redirect('/onboarding');
  if (me.role !== 'admin') redirect('/dashboard');

  const { data: invoices } = await supabase
    .from('invoices')
    .select('*')
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false });

  const list = (invoices ?? []) as Invoice[];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <Link href="/invoices" className="text-sm text-slate-500 hover:underline">
          &larr; Back to invoices
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Trash</h1>
        <p className="mt-1 text-sm text-slate-500">Deleted invoices — restore any of these back into the active list.</p>
      </div>

      {list.length === 0 ? (
        <Card>
          <CardBody className="py-12 text-center text-sm text-slate-500">Trash is empty.</CardBody>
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
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{inv.invoice_number}</td>
                    <td className="px-4 py-3 text-slate-600">{inv.buyer_snapshot?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(inv.invoice_date)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={inv.status as InvoiceStatus} />
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      {formatCurrency(inv.total, inv.currency)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <RestoreInvoiceButton invoiceId={inv.id} invoiceNumber={inv.invoice_number} />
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
