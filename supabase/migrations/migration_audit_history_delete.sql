-- Allow scoped editors to delete audit history in their own barangay or SK portal.

revoke all on public.audit_logs from anon, authenticated;
grant select, delete on public.audit_logs to authenticated;

drop policy if exists "editors delete scoped audit logs" on public.audit_logs;
create policy "editors delete scoped audit logs" on public.audit_logs for delete
  using (
    belongs_to_barangay(auth.uid(), barangay_id)
    and (
      (scope = 'barangay' and is_barangay_editor(auth.uid()))
      or (scope = 'sk' and is_sk_editor(auth.uid()))
    )
  );
