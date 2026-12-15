create table public.immobrain_property_invoices (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 property_key text not null check(length(property_key) between 3 and 300),
 property_label text not null check(length(property_label) between 1 and 300),
 document_key text not null check(length(document_key) between 1 and 300),
 metadata jsonb not null check(jsonb_typeof(metadata)='object' and octet_length(metadata::text)<=100000),
 created_at timestamptz not null default now(),
 unique(user_id,property_key,document_key)
);
alter table public.immobrain_property_invoices enable row level security;
revoke all on table public.immobrain_property_invoices from public,anon,authenticated;
grant select on table public.immobrain_property_invoices to authenticated;
grant update(metadata) on table public.immobrain_property_invoices to authenticated;
create policy property_invoices_owner_read on public.immobrain_property_invoices for select to authenticated using ((select auth.uid())=user_id);
create policy property_invoices_owner_update on public.immobrain_property_invoices for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
grant all on table public.immobrain_property_invoices to service_role;
