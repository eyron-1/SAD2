-- Clear scoped handover history and permanently delete inactive former official accounts.

create or replace function public.clear_official_handover_history(
  p_barangay_id uuid,
  p_scope text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication is required';
  end if;

  if p_scope = 'sk' then
    if not exists (
      select 1
        from public.profiles
       where id = auth.uid()
         and barangay_id = p_barangay_id
         and role in ('sk_chairperson', 'sk_treasurer')
         and is_active
    ) then
      raise exception 'Only active SK editors can clear SK handover records';
    end if;

    delete from public.officials_transitions
     where barangay_id = p_barangay_id
       and position_title like 'SK %';
  elsif p_scope = 'barangay' then
    if not exists (
      select 1
        from public.profiles
       where id = auth.uid()
         and barangay_id = p_barangay_id
         and role in ('captain', 'secretary', 'treasurer', 'staff')
         and is_active
    ) then
      raise exception 'Only active Barangay editors or Staff can clear Barangay handover records';
    end if;

    delete from public.officials_transitions
     where barangay_id = p_barangay_id
       and position_title not like 'SK %';
  else
    raise exception 'Invalid handover scope';
  end if;
end;
$$;

revoke all on function public.clear_official_handover_history(uuid, text) from public, anon;
grant execute on function public.clear_official_handover_history(uuid, text) to authenticated;

create or replace function public.delete_inactive_official_account(
  p_barangay_id uuid,
  p_official_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_profile public.profiles%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required';
  end if;

  if p_official_id = auth.uid() then
    raise exception 'You cannot delete your own account';
  end if;

  select *
    into target_profile
    from public.profiles
   where id = p_official_id
     and barangay_id = p_barangay_id
     and is_active = false;

  if not found then
    raise exception 'Only inactive former officials can be deleted';
  end if;

  if target_profile.role in ('sk_chairperson', 'sk_treasurer', 'sk_kagawad') then
    if not exists (
      select 1
        from public.profiles
       where id = auth.uid()
         and barangay_id = p_barangay_id
         and role in ('sk_chairperson', 'sk_treasurer')
         and is_active
    ) then
      raise exception 'Only active SK editors can delete former SK accounts';
    end if;
  else
    if not exists (
      select 1
        from public.profiles
       where id = auth.uid()
         and barangay_id = p_barangay_id
         and role in ('captain', 'secretary', 'treasurer', 'staff')
         and is_active
    ) then
      raise exception 'Only active Barangay editors or Staff can delete former Barangay accounts';
    end if;
  end if;

  delete from public.profiles where id = p_official_id;
  delete from auth.users where id = p_official_id;
end;
$$;

revoke all on function public.delete_inactive_official_account(uuid, uuid) from public, anon;
grant execute on function public.delete_inactive_official_account(uuid, uuid) to authenticated;
