'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useRouter } from 'next/navigation';

interface LineItem {
  description: string;
  hsn: string;
  quantity: number;
  unit_price: number;
  cgst_rate: number;
  sgst_rate: number;
}

export default function InvoiceFormPage({ params }: { params: { id?: string } }) {
  const router = useRouter();
  const { isAdmin, isAccountant, isViewer } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    client_name: '',
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: '',
    currency: 'USD',
    status: 'draft',
    notes: '',
    terms: '',
    data_json: {
      seller: {
        name: 'Your Company',
        tagline: '',
        address: '',
        email: '',
        phone: '',
        gstin: '',
        bank_name: '',
        account_number: '',
        ifsc: '',
        bank_branch: '',
      },
      buyer: {
        name: '',
        address: '',
        email: '',
        gstin: '',
      },
      items: [] as LineItem[],
    },
  });

  useEffect(() => {
    if (params.id) {
      fetchInvoice();
    }
  }, [params.id]);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/invoices/${params.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        const invoice = data.invoice;
        const parsedData = typeof invoice.data_json === 'string'
          ? JSON.parse(invoice.data_json)
          : invoice.data_json;

        setFormData({
          client_name: invoice.client_name,
          invoice_date: invoice.invoice_date,
          due_date: invoice.due_date,
          currency: invoice.currency || 'USD',
          status: invoice.status,
          notes: invoice.notes || '',
          terms: invoice.terms || '',
          data_json: {
            seller: parsedData.seller || formData.data_json.seller,
            buyer: parsedData.buyer || formData.data_json.buyer,
            items: parsedData.items || [],
          },
        });
      }
    } catch (err) {
      setError('Failed to fetch invoice');
    } finally {
      setLoading(false);
    }
  };

  const addItem = () => {
    setFormData({
      ...formData,
      data_json: {
        ...formData.data_json,
        items: [
          ...formData.data_json.items,
          { description: '', hsn: '', quantity: 1, unit_price: 0, cgst_rate: 9, sgst_rate: 9 },
        ],
      },
    });
  };

  const updateItem = (index: number, field: keyof LineItem, value: any) => {
    const items = [...formData.data_json.items];
    items[index][field] = value;
    setFormData({
      ...formData,
      data_json: { ...formData.data_json, items },
    });
  };

  const removeItem = (index: number) => {
    const items = formData.data_json.items.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      data_json: { ...formData.data_json, items },
    });
  };

  const calculateTotals = () => {
    const subtotal = formData.data_json.items.reduce(
      (sum, item) => sum + item.quantity * item.unit_price,
      0
    );
    const tax_total = formData.data_json.items.reduce(
      (sum, item) => {
        const amount = item.quantity * item.unit_price;
        const cgst = amount * (item.cgst_rate / 100);
        const sgst = amount * (item.sgst_rate / 100);
        return sum + cgst + sgst;
      },
      0
    );
    const total = subtotal + tax_total;

    return { subtotal, tax_total, total };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const totals = calculateTotals();
      const payload = {
        ...formData,
        ...totals,
        subtotal: totals.subtotal,
        tax_total: totals.tax_total,
        total: totals.total,
        discount: 0,
      };

      const url = params.id ? `/api/invoices/${params.id}` : '/api/invoices';
      const method = params.id ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        router.push('/invoices');
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to save invoice');
      }
    } catch (err) {
      setError('Failed to save invoice');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const totals = calculateTotals();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">
              {params.id ? 'Edit Invoice' : 'New Invoice'}
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6">
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Client Name</label>
                <input
                  type="text"
                  required
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="draft">Draft</option>
                  <option value="finalized">Finalized</option>
                  <option value="paid">Paid</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Invoice Date</label>
                <input
                  type="date"
                  required
                  value={formData.invoice_date}
                  onChange={(e) => setFormData({ ...formData, invoice_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                <input
                  type="date"
                  required
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="border-t pt-6 mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Seller Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                  <input
                    type="text"
                    value={formData.data_json.seller.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        data_json: {
                          ...formData.data_json,
                          seller: { ...formData.data_json.seller, name: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.data_json.seller.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        data_json: {
                          ...formData.data_json,
                          seller: { ...formData.data_json.seller, email: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    rows={2}
                    value={formData.data_json.seller.address}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        data_json: {
                          ...formData.data_json,
                          seller: { ...formData.data_json.seller, address: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-6 mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Buyer Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Client Name</label>
                  <input
                    type="text"
                    value={formData.data_json.buyer.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        data_json: {
                          ...formData.data_json,
                          buyer: { ...formData.data_json.buyer, name: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.data_json.buyer.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        data_json: {
                          ...formData.data_json,
                          buyer: { ...formData.data_json.buyer, email: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    rows={2}
                    value={formData.data_json.buyer.address}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        data_json: {
                          ...formData.data_json,
                          buyer: { ...formData.data_json.buyer, address: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Line Items</h3>
                <button
                  type="button"
                  onClick={addItem}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  Add Item
                </button>
              </div>

              {formData.data_json.items.map((item, index) => (
                <div key={index} className="border rounded-lg p-4 mb-4">
                  <div className="flex justify-end mb-4">
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-red-600 hover:text-red-900 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">HSN</label>
                      <input
                        type="text"
                        value={item.hsn}
                        onChange={(e) => updateItem(index, 'hsn', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Qty</label>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
                      <input
                        type="number"
                        min={0}
                        step={0.01}
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tax %</label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          min={0}
                          step={0.1}
                          value={item.cgst_rate}
                          onChange={(e) => updateItem(index, 'cgst_rate', parseFloat(e.target.value))}
                          className="w-1/2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="CGST"
                        />
                        <input
                          type="number"
                          min={0}
                          step={0.1}
                          value={item.sgst_rate}
                          onChange={(e) => updateItem(index, 'sgst_rate', parseFloat(e.target.value))}
                          className="w-1/2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="SGST"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-6 mb-6">
              <div className="max-w-xs ml-auto">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="text-gray-900">${totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Tax:</span>
                  <span className="text-gray-900">${totals.tax_total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="font-medium text-gray-900">Total:</span>
                  <span className="font-bold text-gray-900">${totals.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="border-t pt-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Terms</label>
                <textarea
                  rows={3}
                  value={formData.terms}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={() => router.push('/invoices')}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : params.id ? 'Update Invoice' : 'Create Invoice'}
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
