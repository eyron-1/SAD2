-- Allow deleting inactive/former official profiles (and auth.users) without
-- breaking historical financial, program, feedback, or handover records.
-- Any foreign key referencing public.profiles(id) is updated to ON DELETE SET NULL.

reset role;

do $$
declare
  fk record;
  col_list text;
  ref_col_list text;
begin
  for fk in
    select
      c.conname,
      n.nspname as schema_name,
      t.relname as table_name,
      c.conkey,
      c.confkey
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where c.contype = 'f'
      and c.confrelid = 'public.profiles'::regclass
      and c.confdeltype not in ('n', 'c')
  loop
    select string_agg(quote_ident(a.attname), ', ' order by u.ord)
      into col_list
      from unnest(fk.conkey) with ordinality as u(attnum, ord)
      join pg_attribute a on a.attrelid = (format('%I.%I', fk.schema_name, fk.table_name))::regclass
                         and a.attnum = u.attnum;

    select string_agg(quote_ident(a.attname), ', ' order by u.ord)
      into ref_col_list
      from unnest(fk.confkey) with ordinality as u(attnum, ord)
      join pg_attribute a on a.attrelid = 'public.profiles'::regclass
                         and a.attnum = u.attnum;

    execute format(
      'alter table %I.%I drop constraint %I',
      fk.schema_name,
      fk.table_name,
      fk.conname
    );

    execute format(
      'alter table %I.%I add constraint %I foreign key (%s) references public.profiles(%s) on delete set null',
      fk.schema_name,
      fk.table_name,
      fk.conname,
      col_list,
      ref_col_list
    );
  end loop;
end;
$$;
