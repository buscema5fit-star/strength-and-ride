-- Strength & Ride 3.0: isolated per-user JSON state with revision control.
-- Run in Supabase SQL Editor only after backing up and reviewing. Does not alter v2 tables or sr_sync.
begin;
create table if not exists public.sr3_user_state (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null default 0 check (revision >= 0),
 state jsonb not null default '{}'::jsonb check (jsonb_typeof(state) = 'object'),
 updated_at timestamptz not null default now()
);
alter table public.sr3_user_state enable row level security;
revoke all on public.sr3_user_state from anon, authenticated;
-- The only client interface is this RPC; authentication and row ownership are enforced here.
create or replace function public.sr3_sync(p_expected bigint default null,p_state jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); v_rev bigint; v_state jsonb; accepted boolean := false;
begin
 if u is null then raise exception 'Authentication required' using errcode='28000'; end if;
 insert into public.sr3_user_state(user_id) values(u) on conflict(user_id) do nothing;
 select s.revision,s.state into v_rev,v_state from public.sr3_user_state s where s.user_id=u for update;
 if p_state is not null then
   if jsonb_typeof(p_state) <> 'object' or p_state->>'schema' is distinct from '3'
      or jsonb_typeof(p_state->'runs') is distinct from 'array'
      or jsonb_typeof(p_state->'profile') is distinct from 'object'
      or octet_length(p_state::text)>5000000
   then raise exception 'Invalid 3.0 state'; end if;
   if p_expected is not null and p_expected=v_rev then
      update public.sr3_user_state set revision=revision+1,state=p_state,updated_at=now()
      where user_id=u returning revision,state into v_rev,v_state;
      accepted:=true;
   end if;
 else accepted:=true;
 end if;
 return jsonb_build_object('revision',v_rev,'accepted',accepted,'state',case when v_rev=0 then null else v_state end);
end;
$$;
revoke all on function public.sr3_sync(bigint,jsonb) from public,anon;
grant execute on function public.sr3_sync(bigint,jsonb) to authenticated;
commit;