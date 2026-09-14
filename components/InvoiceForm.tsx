'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import ItemsEditor, { ItemRow, newItemRow } from '@/components/ItemsEditor';
import { InvoiceTemplate, InvoiceTemplateProps } from '@/lib/invoiceTemplate';
import { computeGst, STANDARD_GST_RATES, INDIAN_STATES } from '@/lib/gst';
import { numberToIndianWords } from '@/lib/numberToWords';
import { formatCurrency, todayLocalISODate } from '@/lib/utils';
import type { CompanyMaster, Client, GstMode, InvoiceStatus } from '@/lib/types';

interface InvoiceFormProps {
  masters: CompanyMaster[];
  clients: Client[];
  mode: 'create' | 'edit';
  invoiceId?: string;
  nextInvoiceNumberPreview?: string;
  initial?: {
    invoice_number: string;
    company_master_id: string;
    client_id: string | null;
    buyer_snapshot: any;
    invoice_date: string;
    due_date: string | null;
    place_of_supply: string | null;
    status: InvoiceStatus;
    gst_mode: GstMode;
    gst_rate: number;
    discount: number;
    notes: string | null;
    terms: string | null;
    items: { description: string; hsn_code: string | null; unit: string | null; quantity: number; rate: number }[];
  };
}

export default function InvoiceForm({ masters, clients, mode, invoiceId, nextInvoiceNumberPreview, initial }: InvoiceFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const { profile } = useAuth();

  const defaultMaster = masters.find((m) => m.id === initial?.company_master_id) ?? masters.find((m) => m.is_default) ?? masters[0];

  const [companyMasterId, setCompanyMasterId] = useState(defaultMaster?.id ?? '');
  const [clientId, setClientId] = useState(initial?.client_id ?? '');
  // Always seed from buyer_snapshot, even when a client_id is set — if that
  // client is later deleted, clearing the (now-dangling) selection falls back
  // to the last-known buyer details instead of a blank form.
  const [manualBuyer, setManualBuyer] = useState({
    name: initial?.buyer_snapshot?.name ?? '',
    address_line1: initial?.buyer_snapshot?.address_line1 ?? '',
    address_line2: initial?.buyer_snapshot?.address_line2 ?? '',
    city: initial?.buyer_snapshot?.city ?? '',
    state: initial?.buyer_snapshot?.state ?? '',
    pincode: initial?.buyer_snapshot?.pincode ?? '',
    country: initial?.buyer_snapshot?.country ?? 'India',
    gstin: initial?.buyer_snapshot?.gstin ?? '',
    email: initial?.buyer_snapshot?.email ?? '',
    phone: initial?.buyer_snapshot?.phone ?? '',
    location_note: initial?.buyer_snapshot?.location_note ?? '',
  });

  const [invoiceDate, setInvoiceDate] = useState(initial?.invoice_date ?? todayLocalISODate());
  const [dueDate, setDueDate] = useState(initial?.due_date ?? '');
  const [placeOfSupply, setPlaceOfSupply] = useState(initial?.place_of_supply ?? '');
  const [status, setStatus] = useState<InvoiceStatus>(initial?.status ?? 'draft');
  const [gstMode, setGstMode] = useState<GstMode>(initial?.gst_mode ?? 'standard');
  const [gstRate, setGstRate] = useState<number>(initial?.gst_rate ?? 18);
  const [discount, setDiscount] = useState(String(initial?.discount ?? 0));
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [terms, setTerms] = useState(initial?.terms ?? '');
  const [items, setItems] = useState<ItemRow[]>(
    initial?.items?.length
      ? initial.items.map((it) => ({
          key: crypto.randomUUID(),
          description: it.description,
          hsn_code: it.hsn_code ?? '',
          unit: it.unit ?? '',
          quantity: String(it.quantity),
          rate: String(it.rate),
        }))
      : [newItemRow()]
  );

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedMaster = masters.find((m) => m.id === companyMasterId);
  const selectedClient = clients.find((c) => c.id === clientId);
  const buyer = clientId ? selectedClient : manualBuyer;

  const computedItems = useMemo(
    () =>
      items.map((it, idx) => ({
        sr_no: idx + 1,
        description: it.description,
        hsn_code: it.hsn_code || null,
        unit: it.unit || null,
        quantity: parseFloat(it.quantity) || 0,
        rate: parseFloat(it.rate) || 0,
        amount: (parseFloat(it.quantity) || 0) * (parseFloat(it.rate) || 0),
      })),
    [items]
  );

  const subtotal = computedItems.reduce((s, it) => s + it.amount, 0);
  const discountNum = parseFloat(discount) || 0;

  const gst = computeGst({
    subtotal,
    discount: discountNum,
    gstRate,
    sellerState: selectedMaster?.state,
    buyerState: buyer?.state,
  });

  const amountInWords = numberToIndianWords(gst.total);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.company_id || !selectedMaster) return;
    if (!buyer?.name) {
      setError('Buyer name is required');
      return;
    }
    if (!buyer.state) {
      setError('Buyer state is required to auto-determine CGST/SGST vs IGST');
      return;
    }
    setError('');
    setLoading(true);

    const buyerSnapshot = clientId
      ? selectedClient
      : { ...manualBuyer };

    const invoicePayload = {
      company_master_id: companyMasterId,
      client_id: clientId || null,
      status,
      invoice_date: invoiceDate,
      due_date: dueDate || null,
      place_of_supply: placeOfSupply || null,
      seller_snapshot: selectedMaster,
      buyer_snapshot: buyerSnapshot,
      gst_mode: gstMode,
      gst_rate: gstRate,
      tax_type: gst.taxType,
      cgst_rate: gst.cgstRate,
      sgst_rate: gst.sgstRate,
      igst_rate: gst.igstRate,
      subtotal,
      cgst_amount: gst.cgstAmount,
      sgst_amount: gst.sgstAmount,
      igst_amount: gst.igstAmount,
      discount: discountNum,
      total: gst.total,
      amount_in_words: amountInWords,
      currency: 'INR',
      notes: notes || null,
      terms: terms || null,
    };

    const itemsPayload = computedItems.map(({ sr_no, ...rest }) => rest);

    const renderHtml = async (invoiceNumber: string): Promise<string> => {
      const templateProps: InvoiceTemplateProps = {
        invoiceNumber,
        status,
        invoiceDate,
        dueDate,
        placeOfSupply,
        seller: selectedMaster!,
        buyer: buyerSnapshot as any,
        items: computedItems,
        subtotal,
        discount: discountNum,
        taxType: gst.taxType,
        cgstRate: gst.cgstRate,
        sgstRate: gst.sgstRate,
        igstRate: gst.igstRate,
        cgstAmount: gst.cgstAmount,
        sgstAmount: gst.sgstAmount,
        igstAmount: gst.igstAmount,
        total: gst.total,
        amountInWords,
        notes,
        terms,
      };
      const res = await fetch('/api/render-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateProps),
      });
      if (!res.ok) throw new Error('Failed to render invoice HTML');
      const { html } = await res.json();
      return html as string;
    };

    try {
      if (mode === 'create') {
        const { data: newId, error: rpcError } = await supabase.rpc('create_invoice', {
          p_invoice: invoicePayload,
          p_items: itemsPayload,
        });
        if (rpcError) throw rpcError;

        const { data: created } = await supabase
          .from('invoices')
          .select('invoice_number')
          .eq('id', newId)
          .single();

        const html = await renderHtml(created?.invoice_number ?? '');

        await supabase.from('invoices').update({ html_content: html }).eq('id', newId);

        router.push(`/invoices/${newId}`);
        router.refresh();
      } else if (invoiceId) {
        const html = await renderHtml(initial!.invoice_number);

        const { error: rpcError } = await supabase.rpc('update_invoice', {
          p_invoice_id: invoiceId,
          p_invoice: { ...invoicePayload, html_content: html },
          p_items: itemsPayload,
          p_change_description: 'Invoice updated',
        });
        if (rpcError) throw rpcError;

        router.push(`/invoices/${invoiceId}`);
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong');
      setLoading(false);
    }
  };

  if (masters.length === 0) {
    return (
      <Card>
        <CardBody className="py-10 text-center text-sm text-slate-500">
          You need at least one Company Master before creating invoices.{' '}
          <a href="/masters/new" className="font-medium text-slate-900 hover:underline">
            Create one
          </a>
          .
        </CardBody>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_440px]">
      <div className="space-y-6">
        {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        <Card>
          <CardHeader className="text-sm font-semibold text-slate-900">Invoice details</CardHeader>
          <CardBody className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select label="Issuing master" required value={companyMasterId} onChange={(e) => setCompanyMasterId(e.target.value)}>
                {masters.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.business_name}
                  </option>
                ))}
              </Select>
              <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value as InvoiceStatus)}>
                <option value="draft">Draft</option>
                <option value="finalized">Finalized</option>
                <option value="paid">Paid</option>
                <option value="cancelled">Cancelled</option>
              </Select>
              <Input label="Invoice date" type="date" required value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} />
              <Input label="Due date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              <Input
                label="Place of supply"
                value={placeOfSupply}
                onChange={(e) => setPlaceOfSupply(e.target.value)}
                placeholder="e.g. Mumbai"
              />
              {mode === 'create' && nextInvoiceNumberPreview && (
                <Input label="Invoice number" value={nextInvoiceNumberPreview} disabled hint="Auto-assigned on save" />
              )}
              {mode === 'edit' && initial && <Input label="Invoice number" value={initial.invoice_number} disabled />}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="text-sm font-semibold text-slate-900">Buyer</CardHeader>
          <CardBody className="space-y-4">
            <Select
              label="Saved client (optional)"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            >
              <option value="">Enter one-off buyer details</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>

            {!clientId && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Buyer name"
                  required
                  value={manualBuyer.name}
                  onChange={(e) => setManualBuyer((v) => ({ ...v, name: e.target.value }))}
                />
                <Input
                  label="GSTIN"
                  value={manualBuyer.gstin}
                  onChange={(e) => setManualBuyer((v) => ({ ...v, gstin: e.target.value }))}
                />
                <Input
                  label="Address line 1"
                  required
                  value={manualBuyer.address_line1}
                  onChange={(e) => setManualBuyer((v) => ({ ...v, address_line1: e.target.value }))}
                />
                <Input
                  label="Address line 2"
                  value={manualBuyer.address_line2}
                  onChange={(e) => setManualBuyer((v) => ({ ...v, address_line2: e.target.value }))}
                />
                <Input
                  label="City"
                  required
                  value={manualBuyer.city}
                  onChange={(e) => setManualBuyer((v) => ({ ...v, city: e.target.value }))}
                />
                <Select
                  label="State"
                  required
                  value={manualBuyer.state}
                  onChange={(e) => setManualBuyer((v) => ({ ...v, state: e.target.value }))}
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
                <Input
                  label="Pincode"
                  required
                  value={manualBuyer.pincode}
                  onChange={(e) => setManualBuyer((v) => ({ ...v, pincode: e.target.value }))}
                />
                <Input
                  label="Phone"
                  value={manualBuyer.phone}
                  onChange={(e) => setManualBuyer((v) => ({ ...v, phone: e.target.value }))}
                />
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="text-sm font-semibold text-slate-900">Items</CardHeader>
          <CardBody>
            <ItemsEditor items={items} onChange={setItems} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="text-sm font-semibold text-slate-900">GST</CardHeader>
          <CardBody className="space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setGstMode('standard')}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${gstMode === 'standard' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 text-slate-600'}`}
              >
                Standard slab
              </button>
              <button
                type="button"
                onClick={() => setGstMode('custom')}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${gstMode === 'custom' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 text-slate-600'}`}
              >
                Custom %
              </button>
            </div>

            {gstMode === 'standard' ? (
              <Select label="GST rate" value={gstRate} onChange={(e) => setGstRate(Number(e.target.value))}>
                {STANDARD_GST_RATES.map((r) => (
                  <option key={r} value={r}>
                    {r}%
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                label="Custom GST %"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={gstRate}
                onChange={(e) => setGstRate(Number(e.target.value))}
              />
            )}

            <p className="text-xs text-slate-500">
              {gst.taxType === 'cgst_sgst'
                ? `Same state → split as CGST ${gst.cgstRate}% + SGST ${gst.sgstRate}%`
                : `Different state → applied as IGST ${gst.igstRate}%`}
            </p>

            <Input label="Discount" type="number" min="0" step="any" value={discount} onChange={(e) => setDiscount(e.target.value)} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="text-sm font-semibold text-slate-900">Notes & terms</CardHeader>
          <CardBody className="space-y-4">
            <Textarea label="Notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            <Textarea label="Terms" rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} />
          </CardBody>
        </Card>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-sm text-slate-600">
            Grand Total: <span className="text-lg font-bold text-slate-900">{formatCurrency(gst.total)}</span>
          </div>
          <Button type="submit" loading={loading}>
            {mode === 'create' ? 'Create invoice' : 'Save changes'}
          </Button>
        </div>
      </div>

      <div className="lg:sticky lg:top-20 lg:self-start">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Live preview</p>
        <div className="max-h-[80vh] overflow-auto rounded-xl border border-slate-200 bg-slate-100 p-3 shadow-sm">
          {/* `zoom` (not `transform: scale`) so the browser reflows layout at the
              shrunk size — no wrapper-width math and no leftover blank space. */}
          <div style={{ zoom: 0.42 }}>
            {selectedMaster && buyer?.name ? (
              <InvoiceTemplate
                invoiceNumber={mode === 'create' ? nextInvoiceNumberPreview ?? 'DRAFT' : initial?.invoice_number ?? ''}
                status={status}
                invoiceDate={invoiceDate}
                dueDate={dueDate}
                placeOfSupply={placeOfSupply}
                seller={selectedMaster}
                buyer={buyer as any}
                items={computedItems}
                subtotal={subtotal}
                discount={discountNum}
                taxType={gst.taxType}
                cgstRate={gst.cgstRate}
                sgstRate={gst.sgstRate}
                igstRate={gst.igstRate}
                cgstAmount={gst.cgstAmount}
                sgstAmount={gst.sgstAmount}
                igstAmount={gst.igstAmount}
                total={gst.total}
                amountInWords={amountInWords}
                notes={notes}
                terms={terms}
              />
            ) : (
              <div className="flex h-96 items-center justify-center bg-white text-sm text-slate-400">
                Fill in buyer details to preview
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
