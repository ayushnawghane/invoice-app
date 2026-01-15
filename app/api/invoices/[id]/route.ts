import { NextRequest, NextResponse } from 'next/server';
import { InvoiceModel } from '@/lib/models/Invoice';
import { AuditLogModel } from '@/lib/models/AuditLog';
import { withAuth } from '@/lib/middleware';

async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const invoice = await InvoiceModel.findById(params.id);
    if (!invoice) {
      return NextResponse.json(
        { error: 'Invoice not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ invoice });
  } catch (error: any) {
    console.error('Fetch invoice error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch invoice' },
      { status: 500 }
    );
  }
}

async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const userId = request['user'].userId;

    const invoice = await InvoiceModel.findById(params.id);
    if (!invoice) {
      return NextResponse.json(
        { error: 'Invoice not found' },
        { status: 404 }
      );
    }

    if (invoice.status === 'paid' && request['user'].role !== 'admin') {
      return NextResponse.json(
        { error: 'Cannot edit paid invoice' },
        { status: 403 }
      );
    }

    await InvoiceModel.createVersion(
      params.id,
      invoice,
      userId,
      body.change_description || 'Invoice updated'
    );

    const updatedInvoice = await InvoiceModel.update(params.id, body, userId);

    return NextResponse.json({ invoice: updatedInvoice });
  } catch (error: any) {
    console.error('Update invoice error:', error);
    return NextResponse.json(
      { error: 'Failed to update invoice' },
      { status: 500 }
    );
  }
}

async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const invoice = await InvoiceModel.findById(params.id);
    if (!invoice) {
      return NextResponse.json(
        { error: 'Invoice not found' },
        { status: 404 }
      );
    }

    const hardDelete = request.nextUrl.searchParams.get('hard') === 'true';

    if (hardDelete && request['user'].role === 'admin') {
      await InvoiceModel.hardDelete(params.id);
    } else {
      await InvoiceModel.softDelete(params.id);
    }

    return NextResponse.json({ message: 'Invoice deleted' });
  } catch (error: any) {
    console.error('Delete invoice error:', error);
    return NextResponse.json(
      { error: 'Failed to delete invoice' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(GET);
export const PUT = withAuth(PUT, ['admin', 'accountant']);
export const DELETE = withAuth(DELETE);
