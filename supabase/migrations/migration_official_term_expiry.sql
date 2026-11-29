-- Automatically deactivate officials when their recorded term end date is reached.
-- Also prevents an expired term from being activated during handover.

create extension if not exists pg_cron;

create or replace function public.sync_official_term_expiry()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  today date := (now() at time zone 'Asia/Manila')::date;
begin
  update public.profiles
     set is_active = false
   where is_active = true
     and term_end is not null
     and term_end < today;
end;
$$;

create or replace function public.enforce_official_term_expiry()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  today date := (now() at time zone 'Asia/Manila')::date;
begin
  if new.term_end is not null and new.term_end < today then
    new.is_active := false;
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_official_term_expiry on public.profiles;
create trigger enforce_official_term_expiry
before insert or update of is_active, term_end on public.profiles
for each row execute function public.enforce_official_term_expiry();

revoke all on function public.sync_official_term_expiry() from public, anon, authenticated;

do $$
begin
  perform public.sync_official_term_expiry();
end;
$$;

do $$
declare
  existing_job_id bigint;
begin
  select jobid
    into existing_job_id
    from cron.job
   where jobname = 'sync-official-term-expiry'
   limit 1;

  if existing_job_id is not null then
    perform cron.unschedule(existing_job_id);
  end if;

  perform cron.schedule(
    'sync-official-term-expiry',
    '*/5 * * * *',
    'select public.sync_official_term_expiry();'
  );
end;
$$;
