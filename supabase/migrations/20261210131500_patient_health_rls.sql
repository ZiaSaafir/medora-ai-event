alter table public.patient_profiles enable row level security;
alter table public.doctor_profiles enable row level security;
alter table public.medical_records enable row level security;
alter table public.medical_summaries enable row level security;
alter table public.medical_summary_sources enable row level security;
alter table public.patient_doctor_access enable row level security;
alter table public.access_audit_logs enable row level security;

revoke all on public.profiles from public, anon, authenticated;
revoke all on public.doctor_access_requests from public, anon, authenticated;
revoke all on public.patient_profiles from public, anon, authenticated;
revoke all on public.doctor_profiles from public, anon, authenticated;
revoke all on public.medical_records from public, anon, authenticated;
revoke all on public.medical_summaries from public, anon, authenticated;
revoke all on public.medical_summary_sources from public, anon, authenticated;
revoke all on public.patient_doctor_access from public, anon, authenticated;
revoke all on public.access_audit_logs from public, anon, authenticated;

grant select on public.profiles to authenticated;
grant select on public.doctor_access_requests to authenticated;
grant select on public.patient_profiles to authenticated;
grant select on public.doctor_profiles to authenticated;
grant select on public.medical_records to authenticated;
grant insert (
  id,
  patient_id,
  uploaded_by,
  title,
  record_type,
  document_date,
  storage_bucket,
  storage_path,
  content_type,
  file_size_bytes
) on public.medical_records to authenticated;
grant update (title, record_type, document_date)
  on public.medical_records to authenticated;
grant select on public.medical_summaries to authenticated;
grant select on public.medical_summary_sources to authenticated;
grant select on public.patient_doctor_access to authenticated;
grant insert (
  patient_id,
  doctor_id,
  can_view_records,
  can_view_summaries,
  can_view_originals,
  expires_at
) on public.patient_doctor_access to authenticated;
grant update (
  can_view_records,
  can_view_summaries,
  can_view_originals,
  expires_at,
  revoked_at
) on public.patient_doctor_access to authenticated;
grant select on public.access_audit_logs to authenticated;

create or replace function public.is_current_patient()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles as profile
    join public.patient_profiles as patient
      on patient.user_id = profile.id
    where profile.id = (select auth.uid())
      and profile.role = 'patient'
  );
$$;

create or replace function public.can_grant_doctor(p_doctor_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    public.is_current_patient()
    and exists (
      select 1
      from public.profiles as profile
      join public.doctor_profiles as doctor
        on doctor.user_id = profile.id
      where profile.id = p_doctor_id
        and profile.role = 'doctor'
        and profile.doctor_verified_at is not null
        and doctor.verification_status = 'verified'
        and doctor.verified_at is not null
    );
$$;

create or replace function public.has_patient_access(
  p_patient_id uuid,
  p_permission text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.patient_doctor_access as access_grant
    join public.profiles as doctor_profile
      on doctor_profile.id = access_grant.doctor_id
    join public.doctor_profiles as doctor
      on doctor.user_id = doctor_profile.id
    where access_grant.patient_id = p_patient_id
      and access_grant.doctor_id = (select auth.uid())
      and access_grant.revoked_at is null
      and (
        access_grant.expires_at is null
        or access_grant.expires_at > pg_catalog.statement_timestamp()
      )
      and doctor_profile.role = 'doctor'
      and doctor_profile.doctor_verified_at is not null
      and doctor.verification_status = 'verified'
      and doctor.verified_at is not null
      and case p_permission
        when 'records' then access_grant.can_view_records
        when 'summaries' then access_grant.can_view_summaries
        when 'originals' then access_grant.can_view_originals
        else false
      end
  );
$$;

create or replace function public.owns_medical_storage_object(
  p_bucket_id text,
  p_object_name text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    p_bucket_id = 'medora-medical-records'
    and public.is_current_patient()
    and p_object_name like ((select auth.uid())::text || '/%')
    and exists (
      select 1
      from storage.objects as object
      where object.bucket_id = p_bucket_id
        and object.name = p_object_name
    );
$$;

revoke all on function public.is_current_patient() from public, anon;
revoke all on function public.can_grant_doctor(uuid) from public, anon;
revoke all on function public.has_patient_access(uuid, text) from public, anon;
revoke all on function public.owns_medical_storage_object(text, text)
  from public, anon;

grant execute on function public.is_current_patient() to authenticated;
grant execute on function public.can_grant_doctor(uuid) to authenticated;
grant execute on function public.has_patient_access(uuid, text)
  to authenticated;
grant execute on function public.owns_medical_storage_object(text, text)
  to authenticated;

create policy "Patients can read their patient profile"
  on public.patient_profiles
  for select
  to authenticated
  using (user_id = (select auth.uid()) and public.is_current_patient());

create policy "Doctors can read their doctor profile"
  on public.doctor_profiles
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "Patients and authorized doctors can read medical records"
  on public.medical_records
  for select
  to authenticated
  using (
    (
      patient_id = (select auth.uid())
      and public.is_current_patient()
    )
    or public.has_patient_access(patient_id, 'records')
  );

create policy "Patients can add their own uploaded records"
  on public.medical_records
  for insert
  to authenticated
  with check (
    patient_id = (select auth.uid())
    and uploaded_by = (select auth.uid())
    and public.is_current_patient()
    and public.owns_medical_storage_object(storage_bucket, storage_path)
  );

create policy "Patients can update their own record details"
  on public.medical_records
  for update
  to authenticated
  using (
    patient_id = (select auth.uid())
    and public.is_current_patient()
  )
  with check (
    patient_id = (select auth.uid())
    and public.is_current_patient()
  );

create policy "Patients and authorized doctors can read medical summaries"
  on public.medical_summaries
  for select
  to authenticated
  using (
    (
      patient_id = (select auth.uid())
      and public.is_current_patient()
    )
    or public.has_patient_access(patient_id, 'summaries')
  );

create policy "Patients and authorized doctors can read summary sources"
  on public.medical_summary_sources
  for select
  to authenticated
  using (
    (
      patient_id = (select auth.uid())
      and public.is_current_patient()
    )
    or (
      public.has_patient_access(patient_id, 'summaries')
      and public.has_patient_access(patient_id, 'records')
    )
  );

create policy "Patients can manage their doctor access grants"
  on public.patient_doctor_access
  for select
  to authenticated
  using (
    patient_id = (select auth.uid())
    and public.is_current_patient()
  );

create policy "Doctors can see their current patient grants"
  on public.patient_doctor_access
  for select
  to authenticated
  using (
    doctor_id = (select auth.uid())
    and (
      public.has_patient_access(patient_id, 'records')
      or public.has_patient_access(patient_id, 'summaries')
    )
  );

create policy "Patients can grant access to verified doctors"
  on public.patient_doctor_access
  for insert
  to authenticated
  with check (
    patient_id = (select auth.uid())
    and public.is_current_patient()
    and (
      revoked_at is not null
      or public.can_grant_doctor(doctor_id)
    )
    and (expires_at is null or expires_at > pg_catalog.statement_timestamp())
  );

create policy "Patients can update their active grants"
  on public.patient_doctor_access
  for update
  to authenticated
  using (
    patient_id = (select auth.uid())
    and public.is_current_patient()
    and revoked_at is null
  )
  with check (
    patient_id = (select auth.uid())
    and public.is_current_patient()
    and public.can_grant_doctor(doctor_id)
  );

create policy "Patients can read their access audit logs"
  on public.access_audit_logs
  for select
  to authenticated
  using (patient_id = (select auth.uid()));

create or replace function public.stamp_access_revocation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.revoked_at is null and new.revoked_at is not null then
    new.revoked_at := pg_catalog.now();
  end if;
  return new;
end;
$$;

revoke all on function public.stamp_access_revocation()
  from public, anon, authenticated;

create trigger patient_doctor_access_stamp_revocation
  before update on public.patient_doctor_access
  for each row execute function public.stamp_access_revocation();

create or replace function public.log_medora_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_patient_id uuid;
  v_doctor_id uuid;
  v_actor_id uuid;
  v_record_id uuid;
  v_summary_id uuid;
  v_access_grant_id uuid;
  v_event_type text;
begin
  if tg_table_name = 'medical_records' then
    v_patient_id := new.patient_id;
    v_actor_id := coalesce((select auth.uid()), new.uploaded_by);
    v_record_id := new.id;
    v_event_type := case when tg_op = 'INSERT'
      then 'record_created'
      else 'record_updated'
    end;
  elsif tg_table_name = 'medical_summaries' then
    v_patient_id := new.patient_id;
    v_actor_id := coalesce((select auth.uid()), new.created_by);
    v_summary_id := new.id;
    v_event_type := 'summary_created';
  elsif tg_table_name = 'patient_doctor_access' then
    v_patient_id := new.patient_id;
    v_doctor_id := new.doctor_id;
    v_actor_id := coalesce((select auth.uid()), new.patient_id);
    v_access_grant_id := new.id;
    if tg_op = 'INSERT' then
      v_event_type := 'access_granted';
    elsif old.revoked_at is null and new.revoked_at is not null then
      v_event_type := 'access_revoked';
    else
      v_event_type := 'access_updated';
    end if;
  else
    raise exception 'Unsupported audit trigger table: %', tg_table_name;
  end if;

  insert into public.access_audit_logs (
    patient_id,
    doctor_id,
    actor_user_id,
    medical_record_id,
    medical_summary_id,
    access_grant_id,
    event_type
  )
  values (
    v_patient_id,
    v_doctor_id,
    v_actor_id,
    v_record_id,
    v_summary_id,
    v_access_grant_id,
    v_event_type
  );

  return new;
end;
$$;

revoke all on function public.log_medora_row_change()
  from public, anon, authenticated;

create trigger medical_records_audit_changes
  after insert or update on public.medical_records
  for each row execute function public.log_medora_row_change();

create trigger medical_summaries_audit_create
  after insert on public.medical_summaries
  for each row execute function public.log_medora_row_change();

create trigger patient_doctor_access_audit_changes
  after insert or update on public.patient_doctor_access
  for each row execute function public.log_medora_row_change();

insert into storage.buckets (id, name, public)
values (
  'medora-medical-records',
  'medora-medical-records',
  false
)
on conflict (id) do nothing;

do $$
begin
  if exists (
    select 1
    from storage.buckets
    where id = 'medora-medical-records'
      and public is distinct from false
  ) then
    raise exception 'The medora-medical-records bucket must remain private.';
  end if;
end;
$$;

create policy "Patients upload only into their private folder"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'medora-medical-records'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.is_current_patient()
  );

create policy "Patients remove only unattached upload objects"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'medora-medical-records'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.is_current_patient()
    and not exists (
      select 1
      from public.medical_records as record
      where record.storage_bucket = storage.objects.bucket_id
        and record.storage_path = storage.objects.name
    )
  );

create policy "Patients and authorized doctors read medical files"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'medora-medical-records'
    and exists (
      select 1
      from public.medical_records as record
      where record.storage_bucket = storage.objects.bucket_id
        and record.storage_path = storage.objects.name
        and (
          (
            record.patient_id = (select auth.uid())
            and public.is_current_patient()
          )
          or public.has_patient_access(record.patient_id, 'originals')
        )
    )
  );
