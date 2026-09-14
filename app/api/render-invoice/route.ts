import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { InvoiceTemplateProps } from '@/lib/invoiceTemplate';
import { renderInvoiceHtml } from '@/lib/renderInvoiceHtml';

// Renders the invoice template to a self-contained HTML string server-side,
// so react-dom/server never has to ship in the client bundle. The caller
// (InvoiceForm) already computed all the numbers; this just serializes them.
export async function POST(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const body = (await request.json()) as InvoiceTemplateProps;

  if (!body?.invoiceNumber || !body?.seller || !body?.buyer || !Array.isArray(body.items)) {
    return NextResponse.json({ error: 'Invalid invoice payload' }, { status: 400 });
  }

  const html = await renderInvoiceHtml(body);

  return NextResponse.json({ html });
}
