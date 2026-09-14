import { CSSProperties } from 'react';

export interface TemplateSeller {
  business_name: string;
  tagline?: string | null;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  country?: string | null;
  phone?: string | null;
  alt_phone?: string | null;
  email?: string | null;
  gstin?: string | null;
  pan?: string | null;
  logo_url?: string | null;
  bank_name?: string | null;
  bank_account_no?: string | null;
  bank_ifsc?: string | null;
  bank_branch?: string | null;
  signatory_name?: string | null;
  signatory_designation?: string | null;
}

export interface TemplateBuyer {
  name: string;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  country?: string | null;
  gstin?: string | null;
  email?: string | null;
  phone?: string | null;
  location_note?: string | null;
}

export interface TemplateItem {
  sr_no: number;
  description: string;
  hsn_code?: string | null;
  unit?: string | null;
  quantity: number;
  rate: number;
  amount: number;
}

export interface InvoiceTemplateProps {
  invoiceNumber: string;
  status: string;
  invoiceDate: string;
  dueDate?: string | null;
  placeOfSupply?: string | null;
  seller: TemplateSeller;
  buyer: TemplateBuyer;
  items: TemplateItem[];
  subtotal: number;
  discount: number;
  taxType: 'cgst_sgst' | 'igst';
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  total: number;
  amountInWords?: string | null;
  currency?: string;
  notes?: string | null;
  terms?: string | null;
}

const money = (n: number, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, minimumFractionDigits: 2 }).format(n || 0);

const S: Record<string, CSSProperties> = {
  page: {
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
    color: '#1e293b',
    background: '#ffffff',
    width: '210mm',
    minHeight: '297mm',
    margin: '0 auto',
    padding: '0',
    boxSizing: 'border-box',
  },
  accentBar: { height: 8, background: '#0f172a' },
  header: { padding: '28px 40px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  businessName: { fontSize: 22, fontWeight: 700, margin: 0, color: '#0f172a', letterSpacing: '-0.01em' },
  tagline: { fontSize: 12, color: '#64748b', margin: '2px 0 0', textTransform: 'uppercase', letterSpacing: '0.04em' },
  sellerMeta: { fontSize: 11.5, color: '#475569', marginTop: 8, lineHeight: 1.6 },
  invoiceTitle: { fontSize: 26, fontWeight: 800, color: '#0f172a', margin: 0, textAlign: 'right' },
  invoiceMeta: { fontSize: 11.5, color: '#475569', textAlign: 'right', marginTop: 6, lineHeight: 1.6 },
  divider: { borderTop: '1px solid #e2e8f0', margin: '0 40px' },
  infoRow: { display: 'flex', justifyContent: 'space-between', padding: '20px 40px', gap: 24 },
  infoBlock: { flex: 1 },
  infoLabel: { fontSize: 10.5, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 },
  infoName: { fontSize: 13.5, fontWeight: 700, color: '#0f172a', marginBottom: 2 },
  infoText: { fontSize: 12, color: '#475569', lineHeight: 1.6 },
  table: { width: '100%', borderCollapse: 'collapse', margin: '0 0 0', padding: '0 40px' },
  tableWrap: { padding: '0 40px' },
  th: {
    background: '#f1f5f9',
    color: '#334155',
    fontSize: 10.5,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    padding: '10px 12px',
    textAlign: 'left',
    borderBottom: '1px solid #e2e8f0',
  },
  thRight: { textAlign: 'right' },
  td: { padding: '10px 12px', fontSize: 12, color: '#334155', borderBottom: '1px solid #f1f5f9' },
  tdRight: { textAlign: 'right' },
  totalsWrap: { display: 'flex', justifyContent: 'flex-end', padding: '20px 40px 0' },
  totalsBox: { width: 280 },
  totalsRow: { display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 12.5, color: '#475569' },
  grandRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '10px 0',
    marginTop: 6,
    borderTop: '2px solid #0f172a',
    fontSize: 15,
    fontWeight: 800,
    color: '#0f172a',
  },
  wordsRow: { padding: '14px 40px 0', fontSize: 11.5, color: '#64748b', fontStyle: 'italic' },
  footer: { display: 'flex', justifyContent: 'space-between', padding: '32px 40px 40px', marginTop: 20, gap: 24 },
  footerLabel: { fontSize: 10.5, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 },
  footerText: { fontSize: 11.5, color: '#475569', lineHeight: 1.7 },
  signBox: { textAlign: 'right' },
  signLine: { marginTop: 48, borderTop: '1px solid #94a3b8', paddingTop: 6, fontSize: 11.5, color: '#475569' },
  notesSection: { padding: '0 40px 20px', fontSize: 11.5, color: '#475569', lineHeight: 1.6 },
};

function addressLines(a: {
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  country?: string | null;
}): string {
  const line2 = [a.city, a.state].filter(Boolean).join(', ');
  const line3 = [line2, a.pincode].filter(Boolean).join(' - ');
  return [a.address_line1, a.address_line2, line3, a.country].filter(Boolean).join(', ');
}

export function InvoiceTemplate(props: InvoiceTemplateProps) {
  const { seller, buyer, items, currency = 'INR' } = props;

  return (
    <div style={S.page}>
      <div style={S.accentBar} />
      <div style={S.header}>
        <div>
          <h1 style={S.businessName}>{seller.business_name}</h1>
          {seller.tagline && <p style={S.tagline}>{seller.tagline}</p>}
          <div style={S.sellerMeta}>
            <div>{addressLines(seller)}</div>
            {(seller.phone || seller.email) && (
              <div>
                {[seller.phone, seller.alt_phone].filter(Boolean).join(' / ')}
                {seller.email ? ` | ${seller.email}` : ''}
              </div>
            )}
            {seller.gstin && <div>GSTIN: {seller.gstin}</div>}
          </div>
        </div>
        <div>
          <h2 style={S.invoiceTitle}>INVOICE</h2>
          <div style={S.invoiceMeta}>
            <div>No: {props.invoiceNumber}</div>
            <div>Date: {props.invoiceDate}</div>
            {props.dueDate && <div>Due: {props.dueDate}</div>}
            {props.placeOfSupply && <div>Place of Supply: {props.placeOfSupply}</div>}
          </div>
        </div>
      </div>

      <div style={S.divider} />

      <div style={S.infoRow}>
        <div style={S.infoBlock}>
          <div style={S.infoLabel}>Billed To</div>
          <div style={S.infoName}>{buyer.name}</div>
          <div style={S.infoText}>{addressLines(buyer)}</div>
          {buyer.gstin && <div style={S.infoText}>GSTIN: {buyer.gstin}</div>}
          {buyer.location_note && <div style={S.infoText}>{buyer.location_note}</div>}
        </div>
      </div>

      <div style={S.tableWrap}>
        <table style={S.table}>
          <thead>
            <tr>
              <th style={S.th}>#</th>
              <th style={S.th}>Description</th>
              <th style={S.th}>HSN</th>
              <th style={{ ...S.th, ...S.thRight }}>Qty</th>
              <th style={{ ...S.th, ...S.thRight }}>Rate</th>
              <th style={{ ...S.th, ...S.thRight }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.sr_no}>
                <td style={S.td}>{item.sr_no}</td>
                <td style={S.td}>
                  {item.description}
                  {item.unit ? ` (${item.unit})` : ''}
                </td>
                <td style={S.td}>{item.hsn_code || '—'}</td>
                <td style={{ ...S.td, ...S.tdRight }}>{item.quantity}</td>
                <td style={{ ...S.td, ...S.tdRight }}>{money(item.rate, currency)}</td>
                <td style={{ ...S.td, ...S.tdRight }}>{money(item.amount, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={S.totalsWrap}>
        <div style={S.totalsBox}>
          <div style={S.totalsRow}>
            <span>Subtotal</span>
            <span>{money(props.subtotal, currency)}</span>
          </div>
          {props.discount > 0 && (
            <div style={S.totalsRow}>
              <span>Discount</span>
              <span>-{money(props.discount, currency)}</span>
            </div>
          )}
          {props.taxType === 'cgst_sgst' ? (
            <>
              <div style={S.totalsRow}>
                <span>CGST ({props.cgstRate}%)</span>
                <span>{money(props.cgstAmount, currency)}</span>
              </div>
              <div style={S.totalsRow}>
                <span>SGST ({props.sgstRate}%)</span>
                <span>{money(props.sgstAmount, currency)}</span>
              </div>
            </>
          ) : (
            <div style={S.totalsRow}>
              <span>IGST ({props.igstRate}%)</span>
              <span>{money(props.igstAmount, currency)}</span>
            </div>
          )}
          <div style={S.grandRow}>
            <span>Grand Total</span>
            <span>{money(props.total, currency)}</span>
          </div>
        </div>
      </div>

      {props.amountInWords && (
        <div style={S.wordsRow}>Amount in Words: {props.amountInWords}</div>
      )}

      {(props.notes || props.terms) && (
        <div style={S.notesSection}>
          {props.notes && (
            <div style={{ marginTop: 14 }}>
              <div style={S.footerLabel}>Notes</div>
              <div>{props.notes}</div>
            </div>
          )}
          {props.terms && (
            <div style={{ marginTop: 14 }}>
              <div style={S.footerLabel}>Terms</div>
              <div>{props.terms}</div>
            </div>
          )}
        </div>
      )}

      <div style={S.footer}>
        <div>
          {seller.bank_name && (
            <>
              <div style={S.footerLabel}>Bank Details</div>
              <div style={S.footerText}>
                {seller.bank_name}
                <br />
                A/c No: {seller.bank_account_no}
                <br />
                IFSC: {seller.bank_ifsc}
                <br />
                Branch: {seller.bank_branch}
              </div>
            </>
          )}
        </div>
        <div style={S.signBox}>
          <div style={S.footerText}>For {seller.business_name}</div>
          <div style={S.signLine}>{seller.signatory_name || 'Authorised Signatory'}</div>
          {seller.signatory_designation && (
            <div style={{ fontSize: 11, color: '#94a3b8' }}>{seller.signatory_designation}</div>
          )}
        </div>
      </div>
    </div>
  );
}
