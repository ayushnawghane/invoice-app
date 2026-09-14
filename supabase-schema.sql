-- Invoice App Schema (v2) — Supabase Auth + multi-tenant company masters
-- Run this in your Supabase SQL Editor. This REPLACES the old MySQL-era schema:
-- it assumes a clean project (drop existing app tables first if migrating an
-- existing project — see notes at the bottom).

-- ============================================================================
-- Extensions
-- ============================================================================
create extension if not exists "pgcrypto";

-- ============================================================================
-- Tables
-- ============================================================================

-- One row per tenant (business). Users belong to exactly one company.
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  next_invoice_seq integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Extends auth.users with app-specific fields. 1:1, id shared with auth.users.id.
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid references companies(id) on delete set null,
  name text not null default '',
  role text not null default 'member' check (role in ('admin', 'member')),
  -- Platform-level oversight account, independent of any single company's
  -- admin/member role. Bypasses per-company RLS everywhere (see is_superuser()).
  is_superuser boolean not null default false,
  avatar_url text,
  last_login timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_company_id on profiles(company_id);

-- The issuer/seller profile printed on invoices. A company usually has one,
-- schema allows more (e.g. multiple GST registrations / branches).
create table if not exists company_masters (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  business_name text not null,
  tagline text,
  address_line1 text,
  address_line2 text,
  city text,
  state text,
  pincode text,
  country text default 'India',
  phone text,
  alt_phone text,
  email text,
  gstin text,
  pan text,
  logo_url text,
  bank_name text,
  bank_account_no text,
  bank_ifsc text,
  bank_branch text,
  signatory_name text,
  signatory_designation text,
  is_default boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_company_masters_company_id on company_masters(company_id);

-- Reusable buyer profiles, scoped per company. Optional — an invoice can also
-- carry a one-off buyer via its buyer_snapshot without a clients row.
create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  name text not null,
  address_line1 text,
  address_line2 text,
  city text,
  state text,
  pincode text,
  country text default 'India',
  gstin text,
  email text,
  phone text,
  location_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_clients_company_id on clients(company_id);

create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  company_master_id uuid not null references company_masters(id),
  client_id uuid references clients(id),
  invoice_number text not null,
  status text not null default 'draft' check (status in ('draft', 'finalized', 'paid', 'cancelled')),
  invoice_date date not null default current_date,
  due_date date,
  place_of_supply text,
  seller_snapshot jsonb not null default '{}'::jsonb,
  buyer_snapshot jsonb not null default '{}'::jsonb,
  gst_mode text not null default 'standard' check (gst_mode in ('standard', 'custom')),
  gst_rate numeric(5,2) not null default 0,
  tax_type text not null default 'cgst_sgst' check (tax_type in ('cgst_sgst', 'igst')),
  cgst_rate numeric(5,2) not null default 0,
  sgst_rate numeric(5,2) not null default 0,
  igst_rate numeric(5,2) not null default 0,
  subtotal numeric(12,2) not null default 0,
  cgst_amount numeric(12,2) not null default 0,
  sgst_amount numeric(12,2) not null default 0,
  igst_amount numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  amount_in_words text,
  currency text not null default 'INR',
  notes text,
  terms text,
  html_content text,
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (company_id, invoice_number)
);

create index if not exists idx_invoices_company_id on invoices(company_id);
create index if not exists idx_invoices_status on invoices(status);
create index if not exists idx_invoices_client_id on invoices(client_id);
create index if not exists idx_invoices_deleted_at on invoices(deleted_at);
create index if not exists idx_invoices_created_by on invoices(created_by);

-- Normalized line items (replaces the old opaque data_json blob so audits can
-- actually query/report on line items).
create table if not exists invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  sr_no integer not null,
  description text not null,
  hsn_code text,
  unit text,
  quantity numeric(12,2) not null default 1,
  rate numeric(12,2) not null default 0,
  amount numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_invoice_items_invoice_id on invoice_items(invoice_id);
create index if not exists idx_invoice_items_company_id on invoice_items(company_id);

-- Full snapshot on every create/edit — powers the version history / audit view.
create table if not exists invoice_versions (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  version_number integer not null,
  data_json jsonb not null,
  html_content text,
  edited_by uuid not null references profiles(id),
  edited_at timestamptz not null default now(),
  change_description text
);

create index if not exists idx_invoice_versions_invoice_id on invoice_versions(invoice_id);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  company_id uuid not null references companies(id) on delete cascade,
  invoice_id uuid references invoices(id) on delete set null,
  action text not null,
  details text,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_company_id on audit_logs(company_id);
create index if not exists idx_audit_logs_invoice_id on audit_logs(invoice_id);
create index if not exists idx_audit_logs_created_at on audit_logs(created_at);

-- ============================================================================
-- updated_at trigger
-- ============================================================================
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_companies_updated_at before update on companies
  for each row execute function update_updated_at_column();
create trigger update_profiles_updated_at before update on profiles
  for each row execute function update_updated_at_column();
create trigger update_company_masters_updated_at before update on company_masters
  for each row execute function update_updated_at_column();
create trigger update_clients_updated_at before update on clients
  for each row execute function update_updated_at_column();
create trigger update_invoices_updated_at before update on invoices
  for each row execute function update_updated_at_column();

-- ============================================================================
-- New-user hook: auto-create a profile row when someone signs up via Supabase Auth.
-- If the signup was created via an admin invite (inviteUserByEmail with
-- invited_company_id/invited_role in user metadata), the new profile is
-- attached straight to that company with the invited role. Otherwise the
-- profile starts with no company — the onboarding flow creates one.
-- ============================================================================
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invited_company_id uuid;
  v_invited_role text;
begin
  v_invited_company_id := nullif(new.raw_user_meta_data->>'invited_company_id', '')::uuid;
  v_invited_role := new.raw_user_meta_data->>'invited_role';

  insert into public.profiles (id, name, role, company_id)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data->>'name', ''),
      nullif(split_part(new.email, '@', 1), ''),
      new.phone,
      'User'
    ),
    case
      when v_invited_company_id is not null and v_invited_role in ('admin', 'member')
        then v_invited_role
      else 'admin'
    end,
    v_invited_company_id
  );

  if v_invited_company_id is not null then
    insert into audit_logs (user_id, company_id, action, details)
    values (new.id, v_invited_company_id, 'user_invited_joined', 'User ' || coalesce(new.email, new.phone, 'unknown') || ' joined via invite as ' || coalesce(v_invited_role, 'member'));
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================================
-- Helper functions for RLS (SECURITY DEFINER to avoid recursive RLS lookups)
-- ============================================================================
create or replace function get_my_company_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select company_id from profiles where id = auth.uid();
$$;

create or replace function get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from profiles where id = auth.uid();
$$;

create or replace function is_superuser()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select p.is_superuser from profiles p where p.id = auth.uid()), false);
$$;

-- ============================================================================
-- Onboarding RPC — creates a company + its first master, links the caller
-- ============================================================================
create or replace function create_company_and_master(
  p_company_name text,
  p_master jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_master_id uuid;
begin
  if (select company_id from profiles where id = auth.uid()) is not null then
    raise exception 'User already belongs to a company';
  end if;

  insert into companies (name) values (p_company_name) returning id into v_company_id;

  update profiles set company_id = v_company_id, role = 'admin' where id = auth.uid();

  insert into company_masters (
    company_id, business_name, tagline, address_line1, address_line2, city, state, pincode, country,
    phone, alt_phone, email, gstin, pan, logo_url,
    bank_name, bank_account_no, bank_ifsc, bank_branch,
    signatory_name, signatory_designation, is_default
  ) values (
    v_company_id,
    p_master->>'business_name', p_master->>'tagline', p_master->>'address_line1', p_master->>'address_line2',
    p_master->>'city', p_master->>'state', p_master->>'pincode', coalesce(p_master->>'country', 'India'),
    p_master->>'phone', p_master->>'alt_phone', p_master->>'email', p_master->>'gstin', p_master->>'pan', p_master->>'logo_url',
    p_master->>'bank_name', p_master->>'bank_account_no', p_master->>'bank_ifsc', p_master->>'bank_branch',
    p_master->>'signatory_name', p_master->>'signatory_designation', true
  ) returning id into v_master_id;

  insert into audit_logs (user_id, company_id, action, details)
  values (auth.uid(), v_company_id, 'company_created', 'Company and first master created during onboarding');

  return jsonb_build_object('company_id', v_company_id, 'master_id', v_master_id);
end;
$$;

-- ============================================================================
-- Invoice RPCs — atomic create/update (invoice + items + version + audit log)
-- ============================================================================
create or replace function create_invoice(p_invoice jsonb, p_items jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_seq integer;
  v_invoice_number text;
  v_invoice_id uuid;
  v_item jsonb;
  v_sr integer := 1;
begin
  v_company_id := get_my_company_id();

  if v_company_id is null then
    raise exception 'User has no company';
  end if;

  update companies set next_invoice_seq = next_invoice_seq + 1
  where id = v_company_id
  returning next_invoice_seq into v_seq;

  v_invoice_number := 'INV-' || lpad(v_seq::text, 4, '0');

  insert into invoices (
    company_id, company_master_id, client_id, invoice_number, status,
    invoice_date, due_date, place_of_supply,
    seller_snapshot, buyer_snapshot,
    gst_mode, gst_rate, tax_type, cgst_rate, sgst_rate, igst_rate,
    subtotal, cgst_amount, sgst_amount, igst_amount, discount, total,
    amount_in_words, currency, notes, terms, html_content, created_by
  ) values (
    v_company_id,
    (p_invoice->>'company_master_id')::uuid,
    nullif(p_invoice->>'client_id', '')::uuid,
    v_invoice_number,
    coalesce(p_invoice->>'status', 'draft'),
    coalesce((p_invoice->>'invoice_date')::date, current_date),
    nullif(p_invoice->>'due_date', '')::date,
    p_invoice->>'place_of_supply',
    coalesce(p_invoice->'seller_snapshot', '{}'::jsonb),
    coalesce(p_invoice->'buyer_snapshot', '{}'::jsonb),
    coalesce(p_invoice->>'gst_mode', 'standard'),
    coalesce((p_invoice->>'gst_rate')::numeric, 0),
    coalesce(p_invoice->>'tax_type', 'cgst_sgst'),
    coalesce((p_invoice->>'cgst_rate')::numeric, 0),
    coalesce((p_invoice->>'sgst_rate')::numeric, 0),
    coalesce((p_invoice->>'igst_rate')::numeric, 0),
    coalesce((p_invoice->>'subtotal')::numeric, 0),
    coalesce((p_invoice->>'cgst_amount')::numeric, 0),
    coalesce((p_invoice->>'sgst_amount')::numeric, 0),
    coalesce((p_invoice->>'igst_amount')::numeric, 0),
    coalesce((p_invoice->>'discount')::numeric, 0),
    coalesce((p_invoice->>'total')::numeric, 0),
    p_invoice->>'amount_in_words',
    coalesce(p_invoice->>'currency', 'INR'),
    p_invoice->>'notes',
    p_invoice->>'terms',
    p_invoice->>'html_content',
    auth.uid()
  ) returning id into v_invoice_id;

  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb))
  loop
    insert into invoice_items (invoice_id, company_id, sr_no, description, hsn_code, unit, quantity, rate, amount)
    values (
      v_invoice_id, v_company_id, v_sr,
      v_item->>'description', v_item->>'hsn_code', v_item->>'unit',
      coalesce((v_item->>'quantity')::numeric, 0), coalesce((v_item->>'rate')::numeric, 0),
      coalesce((v_item->>'quantity')::numeric, 0) * coalesce((v_item->>'rate')::numeric, 0)
    );
    v_sr := v_sr + 1;
  end loop;

  insert into invoice_versions (invoice_id, company_id, version_number, data_json, html_content, edited_by, change_description)
  values (
    v_invoice_id, v_company_id, 1,
    p_invoice || jsonb_build_object('items', p_items),
    p_invoice->>'html_content', auth.uid(), 'Invoice created'
  );

  insert into audit_logs (user_id, company_id, invoice_id, action, details)
  values (auth.uid(), v_company_id, v_invoice_id, 'invoice_created', 'Invoice ' || v_invoice_number || ' created');

  return v_invoice_id;
end;
$$;

create or replace function update_invoice(
  p_invoice_id uuid,
  p_invoice jsonb,
  p_items jsonb,
  p_change_description text default 'Invoice updated'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_next_version integer;
  v_sr integer := 1;
  v_item jsonb;
begin
  v_company_id := get_my_company_id();

  if not exists (select 1 from invoices where id = p_invoice_id and company_id = v_company_id) then
    raise exception 'Invoice not found';
  end if;

  update invoices set
    company_master_id = coalesce((p_invoice->>'company_master_id')::uuid, company_master_id),
    client_id = nullif(p_invoice->>'client_id', '')::uuid,
    status = coalesce(p_invoice->>'status', status),
    invoice_date = coalesce((p_invoice->>'invoice_date')::date, invoice_date),
    due_date = nullif(p_invoice->>'due_date', '')::date,
    place_of_supply = coalesce(p_invoice->>'place_of_supply', place_of_supply),
    seller_snapshot = coalesce(p_invoice->'seller_snapshot', seller_snapshot),
    buyer_snapshot = coalesce(p_invoice->'buyer_snapshot', buyer_snapshot),
    gst_mode = coalesce(p_invoice->>'gst_mode', gst_mode),
    gst_rate = coalesce((p_invoice->>'gst_rate')::numeric, gst_rate),
    tax_type = coalesce(p_invoice->>'tax_type', tax_type),
    cgst_rate = coalesce((p_invoice->>'cgst_rate')::numeric, cgst_rate),
    sgst_rate = coalesce((p_invoice->>'sgst_rate')::numeric, sgst_rate),
    igst_rate = coalesce((p_invoice->>'igst_rate')::numeric, igst_rate),
    subtotal = coalesce((p_invoice->>'subtotal')::numeric, subtotal),
    cgst_amount = coalesce((p_invoice->>'cgst_amount')::numeric, cgst_amount),
    sgst_amount = coalesce((p_invoice->>'sgst_amount')::numeric, sgst_amount),
    igst_amount = coalesce((p_invoice->>'igst_amount')::numeric, igst_amount),
    discount = coalesce((p_invoice->>'discount')::numeric, discount),
    total = coalesce((p_invoice->>'total')::numeric, total),
    amount_in_words = coalesce(p_invoice->>'amount_in_words', amount_in_words),
    notes = coalesce(p_invoice->>'notes', notes),
    terms = coalesce(p_invoice->>'terms', terms),
    html_content = coalesce(p_invoice->>'html_content', html_content),
    updated_at = now()
  where id = p_invoice_id;

  delete from invoice_items where invoice_id = p_invoice_id;

  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb))
  loop
    insert into invoice_items (invoice_id, company_id, sr_no, description, hsn_code, unit, quantity, rate, amount)
    values (
      p_invoice_id, v_company_id, v_sr,
      v_item->>'description', v_item->>'hsn_code', v_item->>'unit',
      coalesce((v_item->>'quantity')::numeric, 0), coalesce((v_item->>'rate')::numeric, 0),
      coalesce((v_item->>'quantity')::numeric, 0) * coalesce((v_item->>'rate')::numeric, 0)
    );
    v_sr := v_sr + 1;
  end loop;

  select coalesce(max(version_number), 0) + 1 into v_next_version from invoice_versions where invoice_id = p_invoice_id;

  insert into invoice_versions (invoice_id, company_id, version_number, data_json, html_content, edited_by, change_description)
  values (
    p_invoice_id, v_company_id, v_next_version,
    p_invoice || jsonb_build_object('items', p_items),
    p_invoice->>'html_content', auth.uid(), p_change_description
  );

  insert into audit_logs (user_id, company_id, invoice_id, action, details)
  values (auth.uid(), v_company_id, p_invoice_id, 'invoice_updated', p_change_description);
end;
$$;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table companies enable row level security;
alter table profiles enable row level security;
alter table company_masters enable row level security;
alter table clients enable row level security;
alter table invoices enable row level security;
alter table invoice_items enable row level security;
alter table invoice_versions enable row level security;
alter table audit_logs enable row level security;

-- companies
create policy "Members can view their own company" on companies
  for select using (id = get_my_company_id() or is_superuser());
create policy "Admins can update their own company" on companies
  for update using ((id = get_my_company_id() and get_my_role() = 'admin') or is_superuser());

-- profiles
create policy "Members can view profiles in their company" on profiles
  for select using (company_id = get_my_company_id() or id = auth.uid() or is_superuser());
create policy "Users can update their own profile" on profiles
  for update using (id = auth.uid() or is_superuser());
create policy "Admins can manage members in their company" on profiles
  for update using ((company_id = get_my_company_id() and get_my_role() = 'admin') or is_superuser());

-- company_masters — any authenticated member of the company can manage masters
-- (the admin role is reserved for user/role management, not master gatekeeping)
create policy "Members can view their company's masters" on company_masters
  for select using (company_id = get_my_company_id() or is_superuser());
create policy "Members can create masters" on company_masters
  for insert with check (company_id = get_my_company_id() or is_superuser());
create policy "Members can update masters" on company_masters
  for update using (company_id = get_my_company_id() or is_superuser());
create policy "Members can delete masters" on company_masters
  for delete using (company_id = get_my_company_id() or is_superuser());

-- clients — any company member can manage (only Users/Audit Log are admin-only)
create policy "Members can view their company's clients" on clients
  for select using (company_id = get_my_company_id() or is_superuser());
create policy "Members can create clients" on clients
  for insert with check (company_id = get_my_company_id() or is_superuser());
create policy "Members can update clients" on clients
  for update using (company_id = get_my_company_id() or is_superuser());
create policy "Members can delete clients" on clients
  for delete using (company_id = get_my_company_id() or is_superuser());

-- invoices (writes go through the RPCs above, which run as SECURITY DEFINER;
-- these policies cover direct SELECT/status-update access from the app)
create policy "Members can view their company's invoices" on invoices
  for select using (company_id = get_my_company_id() or is_superuser());
create policy "Members can update invoices" on invoices
  for update using (company_id = get_my_company_id() or is_superuser());
create policy "Members can delete invoices" on invoices
  for delete using (company_id = get_my_company_id() or is_superuser());

-- invoice_items
create policy "Members can view their company's invoice items" on invoice_items
  for select using (company_id = get_my_company_id() or is_superuser());

-- invoice_versions
create policy "Members can view their company's invoice versions" on invoice_versions
  for select using (company_id = get_my_company_id() or is_superuser());

-- audit_logs
create policy "Members can view their company's audit logs" on audit_logs
  for select using (company_id = get_my_company_id() or is_superuser());

-- ============================================================================
-- Grants — the app runs entirely as `authenticated` (Supabase Auth session).
-- `anon` gets nothing; there is no public/unauthenticated data in this app.
-- ============================================================================
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

-- ============================================================================
-- Notes for migrating an EXISTING project that already ran the old schema:
-- run this first to drop the old MySQL-era tables before the CREATE TABLEs above:
--
--   drop table if exists invoice_versions cascade;
--   drop table if exists audit_logs cascade;
--   drop table if exists invoices cascade;
--   drop table if exists users cascade;
-- ============================================================================
