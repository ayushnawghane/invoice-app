import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Card, CardBody } from '@/components/ui/Card';

const ACTION_LABELS: Record<string, string> = {
  company_created: 'Company created',
  master_created: 'Master created',
  master_updated: 'Master updated',
  client_created: 'Client created',
  client_updated: 'Client updated',
  invoice_created: 'Invoice created',
  invoice_updated: 'Invoice updated',
  invoice_status_changed: 'Status changed',
  invoice_pdf_downloaded: 'PDF downloaded',
  invoice_restored: 'Invoice restored',
  invoice_deleted: 'Invoice deleted',
};

export default async function AuditLogPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: me } = await supabase.from('profiles').select('role, company_id').eq('id', user.id).single();
  if (!me?.company_id) redirect('/onboarding');
  if (me.role !== 'admin') redirect('/dashboard');

  const { data: logs } = await supabase
    .from('audit_logs')
    .select('*, profiles!user_id(name)')
    .order('created_at', { ascending: false })
    .limit(200);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold text-slate-900">Audit Log</h1>
      <p className="mt-1 text-sm text-slate-500">Every create/update/status change, for compliance review.</p>

      <Card className="mt-6 overflow-hidden">
        <div className="divide-y divide-slate-100">
          {(logs ?? []).map((log: any) => (
            <div key={log.id} className="flex items-start justify-between gap-4 px-5 py-3">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {ACTION_LABELS[log.action] ?? log.action}
                </p>
                {log.details && <p className="text-sm text-slate-500">{log.details}</p>}
              </div>
              <div className="whitespace-nowrap text-right text-xs text-slate-400">
                <div>{log.profiles?.name ?? 'Unknown'}</div>
                <div>{new Date(log.created_at).toLocaleString('en-IN')}</div>
              </div>
            </div>
          ))}
          {(logs ?? []).length === 0 && (
            <CardBody className="py-10 text-center text-sm text-slate-500">No activity yet.</CardBody>
          )}
        </div>
      </Card>
    </div>
  );
}
