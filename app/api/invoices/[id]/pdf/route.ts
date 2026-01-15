import { NextRequest, NextResponse } from 'next/server';
import { InvoiceModel } from '@/lib/models/Invoice';
import { withAuth } from '@/lib/middleware';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 10,
    color: '#666',
    marginBottom: 4,
  },
  value: {
    fontSize: 12,
    marginBottom: 10,
  },
  table: {
    marginTop: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    paddingBottom: 8,
    marginBottom: 8,
  },
  tableRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  col: {
    flex: 1,
  },
  bold: {
    fontWeight: 'bold',
  },
  total: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  totalLabel: {
    fontSize: 12,
    marginRight: 20,
  },
  totalValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});

function InvoicePDF({ invoice, data }: { invoice: any; data: any }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Invoice #{invoice.invoice_number}</Text>
          <Text>Status: {invoice.status}</Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, styles.bold]}>From:</Text>
          <Text style={styles.value}>{data.seller?.name || ''}</Text>
          <Text style={styles.value}>{data.seller?.email || ''}</Text>
          <Text style={styles.value}>{data.seller?.address || ''}</Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, styles.bold]}>To:</Text>
          <Text style={styles.value}>{data.buyer?.name || ''}</Text>
          <Text style={styles.value}>{data.buyer?.email || ''}</Text>
          <Text style={styles.value}>{data.buyer?.address || ''}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Invoice Date: {invoice.invoice_date}</Text>
          <Text style={styles.label}>Due Date: {invoice.due_date}</Text>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.col, styles.bold]}>Description</Text>
            <Text style={[styles.col, styles.bold]}>Qty</Text>
            <Text style={[styles.col, styles.bold]}>Price</Text>
            <Text style={[styles.col, styles.bold]}>Total</Text>
          </View>

          {data.items?.map((item: any, index: number) => (
            <View key={index} style={styles.tableRow}>
              <Text style={styles.col}>{item.description}</Text>
              <Text style={styles.col}>{item.quantity}</Text>
              <Text style={styles.col}>${item.unit_price}</Text>
              <Text style={styles.col}>
                ${(item.quantity * item.unit_price).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.total}>
          <Text style={styles.totalLabel}>Subtotal:</Text>
          <Text style={styles.totalValue}>${invoice.subtotal}</Text>
        </View>
        <View style={styles.total}>
          <Text style={styles.totalLabel}>Tax:</Text>
          <Text style={styles.totalValue}>${invoice.tax_total}</Text>
        </View>
        <View style={styles.total}>
          <Text style={styles.totalLabel}>Discount:</Text>
          <Text style={styles.totalValue}>-${invoice.discount}</Text>
        </View>
        <View style={styles.total}>
          <Text style={[styles.totalLabel, styles.bold]}>Total:</Text>
          <Text style={[styles.totalValue, styles.bold]}>${invoice.total}</Text>
        </View>

        {invoice.notes && (
          <View style={[styles.section, { marginTop: 30 }]}>
            <Text style={[styles.label, styles.bold]}>Notes:</Text>
            <Text style={styles.value}>{invoice.notes}</Text>
          </View>
        )}

        {invoice.terms && (
          <View style={styles.section}>
            <Text style={[styles.label, styles.bold]}>Terms:</Text>
            <Text style={styles.value}>{invoice.terms}</Text>
          </View>
        )}
      </Page>
    </Document>
  );
}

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

    const data = typeof invoice.data_json === 'string'
      ? JSON.parse(invoice.data_json)
      : invoice.data_json;

    const pdf = await fetch('http://localhost:3000/api/pdf-generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        Component: InvoicePDF,
        props: { invoice, data },
      }),
    });

    const pdfBuffer = await pdf.arrayBuffer();

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice-${invoice.invoice_number}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error('PDF generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(GET);
