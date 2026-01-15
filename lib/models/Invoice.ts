import { supabase } from '../supabase';

export interface Invoice {
  id: string;
  invoice_number: string;
  status: 'draft' | 'finalized' | 'paid' | 'cancelled';
  data_json: any;
  html_content: string;
  template_version: string;
  created_by: string;
  client_name: string;
  invoice_date: string;
  due_date: string;
  subtotal: number;
  tax_total: number;
  discount: number;
  total: number;
  currency: string;
  notes: string;
  terms: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
}

export const InvoiceModel = {
  async create(data: Partial<Invoice>): Promise<Invoice> {
    const { generateId } = require('../auth');
    const id = generateId();
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('invoices')
      .insert({
        id,
        invoice_number: data.invoice_number,
        status: data.status || 'draft',
        data_json: typeof data.data_json === 'string' ? data.data_json : JSON.stringify(data.data_json),
        html_content: data.html_content || '',
        template_version: data.template_version || 'v1',
        created_by: data.created_by,
        client_name: data.client_name,
        invoice_date: data.invoice_date || now.split('T')[0],
        due_date: data.due_date,
        subtotal: data.subtotal || 0,
        tax_total: data.tax_total || 0,
        discount: data.discount || 0,
        total: data.total || 0,
        currency: data.currency || 'USD',
        notes: data.notes || '',
        terms: data.terms || '',
        created_at: now,
        updated_at: now,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Invoice;
  },

  async findById(id: string): Promise<Invoice | null> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error || !data) return null;
    return data as Invoice;
  },

  async findAll(params: {
    page?: number;
    limit?: number;
    status?: string;
    client_name?: string;
    search?: string;
    user_id?: string;
  }): Promise<{ invoices: Invoice[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 10, status, client_name, search, user_id } = params;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('invoices')
      .select('*', { count: 'exact' })
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) query = query.eq('status', status);
    if (user_id) query = query.eq('created_by', user_id);
    if (client_name) query = query.ilike('client_name', `%${client_name}%`);
    if (search) {
      query = query.or(`invoice_number.ilike.%${search}%,client_name.ilike.%${search}%,notes.ilike.%${search}%`);
    }

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      invoices: (data || []) as Invoice[],
      total: count || 0,
      page,
      limit,
    };
  },

  async update(
    id: string,
    data: Partial<Invoice>,
    userId: string
  ): Promise<Invoice | null> {
    const now = new Date().toISOString();
    const updateData: any = { updated_at: now };

    Object.keys(data).forEach(key => {
      if (key === 'data_json') {
        updateData[key] = typeof data[key] === 'string' ? data[key] : JSON.stringify(data[key]);
      } else {
        updateData[key] = data[key];
      }
    });

    const { data: updated, error } = await supabase
      .from('invoices')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return await this.findById(id);
  },

  async softDelete(id: string): Promise<void> {
    await supabase
      .from('invoices')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
  },

  async hardDelete(id: string): Promise<void> {
    await supabase
      .from('invoices')
      .delete()
      .eq('id', id);
  },

  async restore(id: string): Promise<void> {
    await supabase
      .from('invoices')
      .update({ deleted_at: null })
      .eq('id', id);
  },

  async getNextInvoiceNumber(): Promise<string> {
    const { data, error } = await supabase
      .from('invoices')
      .select('invoice_number')
      .order('invoice_number', { ascending: false })
      .limit(1);

    if (error || !data || data.length === 0) {
      return 'INV-0001';
    }

    const lastNumber = parseInt(data[0].invoice_number.split('-')[1]);
    return `INV-${String(lastNumber + 1).padStart(4, '0')}`;
  },

  async createVersion(
    invoiceId: string,
    invoice: Invoice,
    userId: string,
    description: string
  ): Promise<void> {
    const { generateId } = require('../auth');
    const id = generateId();
    const now = new Date().toISOString();

    const { count } = await supabase
      .from('invoice_versions')
      .select('*', { count: 'exact', head: true })
      .eq('invoice_id', invoiceId);

    const versionNumber = (count || 0) + 1;

    await supabase
      .from('invoice_versions')
      .insert({
        id,
        invoice_id: invoiceId,
        version_number: versionNumber,
        data_json: typeof invoice.data_json === 'string' ? invoice.data_json : JSON.stringify(invoice.data_json),
        html_content: invoice.html_content,
        edited_by: userId,
        edited_at: now,
        change_description: description,
      });
  },

  async getVersions(invoiceId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('invoice_versions')
      .select(`
        *,
        users!edited_by(name)
      `)
      .eq('invoice_id', invoiceId)
      .order('edited_at', { ascending: false });

    if (error) throw error;
    return (data || []).map((item: any) => ({
      ...item,
      edited_by_name: item.users?.name,
    }));
  },
};
