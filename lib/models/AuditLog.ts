import { supabase } from '../supabase';

export interface AuditLog {
  id: string;
  user_id: string;
  invoice_id?: string;
  action: string;
  details: string;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export const AuditLogModel = {
  async create(data: Partial<AuditLog>): Promise<AuditLog> {
    const { generateId } = require('../auth');
    const id = generateId();
    const now = new Date().toISOString();

    const { data: log, error } = await supabase
      .from('audit_logs')
      .insert({
        id,
        user_id: data.user_id,
        invoice_id: data.invoice_id,
        action: data.action,
        details: data.details,
        ip_address: data.ip_address,
        user_agent: data.user_agent,
        created_at: now,
      })
      .select()
      .single();

    if (error) throw error;
    return log as AuditLog;
  },

  async findByUserId(userId: string): Promise<AuditLog[]> {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as AuditLog[];
  },

  async findByInvoiceId(invoiceId: string): Promise<AuditLog[]> {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('invoice_id', invoiceId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as AuditLog[];
  },
};
