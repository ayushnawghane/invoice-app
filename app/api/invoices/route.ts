import { NextRequest, NextResponse } from 'next/server';
import { InvoiceModel } from '@/lib/models/Invoice';
import { withAuth } from '@/lib/middleware';

async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || undefined;
    const client_name = searchParams.get('client_name') || undefined;
    const search = searchParams.get('search') || undefined;

    const result = await InvoiceModel.findAll({
      page,
      limit,
      status,
      client_name,
      search,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Fetch invoices error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch invoices' },
      { status: 500 }
    );
  }
}

async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data_json, client_name, ...otherFields } = body;

    if (!data_json || !client_name) {
      return NextResponse.json(
        { error: 'data_json and client_name are required' },
        { status: 400 }
      );
    }

    const invoiceNumber = await InvoiceModel.getNextInvoiceNumber();
    const userId = request['user'].userId;

    const invoice = await InvoiceModel.create({
      invoice_number: invoiceNumber,
      data_json,
      client_name,
      created_by: userId,
      ...otherFields,
    });

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (error: any) {
    console.error('Create invoice error:', error);
    return NextResponse.json(
      { error: 'Failed to create invoice' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(GET);
export const POST = withAuth(POST, ['admin', 'accountant']);
