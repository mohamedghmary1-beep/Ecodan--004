-- ============================================================
-- group_performance : data typed by admins in pages/performance.html
-- (Edit Data). Single row (id = 1) holding one JSON document.
-- Safe to run more than once. Run in Supabase -> SQL Editor.
-- Requires the helpers from sql/security_migration.sql
-- (public.can_edit(), public.is_active_user()).
-- ============================================================

create table if not exists public.group_performance (
    id         integer primary key,
    data       jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

alter table public.group_performance enable row level security;

drop policy if exists "group_performance_read"  on public.group_performance;
drop policy if exists "group_performance_write" on public.group_performance;

-- any active signed-in user can view the dashboard
create policy "group_performance_read" on public.group_performance
    for select to authenticated
    using (public.is_active_user());

-- only admins can insert / update / delete (upsert needs insert + update)
create policy "group_performance_write" on public.group_performance
    for all to authenticated
    using (public.can_edit())
    with check (public.can_edit());

grant select, insert, update, delete on public.group_performance to authenticated;
