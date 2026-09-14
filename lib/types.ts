export type Role = 'admin' | 'member';
export type InvoiceStatus = 'draft' | 'finalized' | 'paid' | 'cancelled';
export type GstMode = 'standard' | 'custom';
export type TaxType = 'cgst_sgst' | 'igst';

// NOTE: these are `type` aliases, not `interface`s, on purpose. An `interface`
// used as a Row shape here breaks @supabase/postgrest-js's conditional-type
// inference once imported across a file boundary (everything silently
// degrades to `never`) — confirmed by isolated testing. Supabase's own
// generated types always use plain object type aliases for this reason.
export type Company = {
  id: string;
  name: string;
  next_invoice_seq: number;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  company_id: string | null;
  name: string;
  role: Role;
  is_superuser: boolean;
  avatar_url: string | null;
  last_login: string | null;
  created_at: string;
  updated_at: string;
};

export type CompanyMaster = {
  id: string;
  company_id: string;
  business_name: string;
  tagline: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  country: string | null;
  phone: string | null;
  alt_phone: string | null;
  email: string | null;
  gstin: string | null;
  pan: string | null;
  logo_url: string | null;
  bank_name: string | null;
  bank_account_no: string | null;
  bank_ifsc: string | null;
  bank_branch: string | null;
  signatory_name: string | null;
  signatory_designation: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

export type Client = {
  id: string;
  company_id: string;
  name: string;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  country: string | null;
  gstin: string | null;
  email: string | null;
  phone: string | null;
  location_note: string | null;
  created_at: string;
  updated_at: string;
};

export type InvoiceItem = {
  id?: string;
  invoice_id?: string;
  sr_no: number;
  description: string;
  hsn_code: string | null;
  unit: string | null;
  quantity: number;
  rate: number;
  amount: number;
};

export type Invoice = {
  id: string;
  company_id: string;
  company_master_id: string;
  client_id: string | null;
  invoice_number: string;
  status: InvoiceStatus;
  invoice_date: string;
  due_date: string | null;
  place_of_supply: string | null;
  seller_snapshot: Record<string, any>;
  buyer_snapshot: Record<string, any>;
  gst_mode: GstMode;
  gst_rate: number;
  tax_type: TaxType;
  cgst_rate: number;
  sgst_rate: number;
  igst_rate: number;
  subtotal: number;
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  discount: number;
  total: number;
  amount_in_words: string | null;
  currency: string;
  notes: string | null;
  terms: string | null;
  html_content: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type InvoiceVersion = {
  id: string;
  invoice_id: string;
  version_number: number;
  data_json: Record<string, any>;
  html_content: string | null;
  edited_by: string;
  edited_at: string;
  change_description: string | null;
  profiles?: { name: string } | null;
};

export type AuditLog = {
  id: string;
  user_id: string;
  company_id: string;
  invoice_id: string | null;
  action: string;
  details: string | null;
  created_at: string;
  profiles?: { name: string } | null;
};

// Hand-written Database generic (no Supabase CLI project link available to
// auto-generate one). Shape must match @supabase/postgrest-js's GenericSchema
// exactly — Row/Insert/Update/Relationships per table, plus Functions for
// every RPC called via supabase.rpc(...) — or the client silently degrades
// every query's row type to `never`.
type Table<Row> = { Row: Row; Insert: Partial<Row>; Update: Partial<Row>; Relationships: [] };

export type Database = {
  public: {
    Tables: {
      companies: Table<Company>;
      profiles: Table<Profile>;
      company_masters: Table<CompanyMaster>;
      clients: Table<Client>;
      invoices: Table<Invoice>;
      invoice_items: Table<InvoiceItem>;
      invoice_versions: Table<InvoiceVersion>;
      audit_logs: Table<AuditLog>;
    };
    Views: {};
    Functions: {
      create_company_and_master: {
        Args: { p_company_name: string; p_master: Record<string, any> };
        Returns: { company_id: string; master_id: string };
      };
      create_invoice: {
        Args: { p_invoice: Record<string, any>; p_items: Record<string, any>[] };
        Returns: string;
      };
      update_invoice: {
        Args: {
          p_invoice_id: string;
          p_invoice: Record<string, any>;
          p_items: Record<string, any>[];
          p_change_description?: string;
        };
        Returns: void;
      };
      get_my_company_id: { Args: {}; Returns: string };
      get_my_role: { Args: {}; Returns: string };
      is_superuser: { Args: {}; Returns: boolean };
    };
    Enums: {};
    CompositeTypes: {};
  };
};
