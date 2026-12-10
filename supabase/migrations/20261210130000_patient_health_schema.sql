alter table public.profiles
  add column if not exists updated_at timestamptz not null default now();

create table public.patient_profiles (
  user_id uuid primary key
    references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.doctor_profiles (
  user_id uuid primary key
    references public.profiles (id) on delete cascade,
  license_number text
    check (license_number is null or char_length(license_number) <= 100),
  license_jurisdiction text
    check (
      license_jurisdiction is null
      or char_length(license_jurisdiction) <= 100
    ),
  specialty text check (specialty is null or char_length(specialty) <= 120),
  verification_status text not null default 'pending'
    check (
      verification_status in ('pending', 'verified', 'rejected', 'revoked')
    ),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint doctor_profiles_verified_at_check check (
    verification_status <> 'verified' or verified_at is not null
  ),
  constraint doctor_profiles_pending_at_check check (
    verification_status <> 'pending' or verified_at is null
  )
);

create table public.medical_records (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null
    references public.patient_profiles (user_id) on delete restrict,
  uploaded_by uuid not null
    references public.profiles (id) on delete restrict,
  title text not null
    check (
      char_length(btrim(title)) between 1 and 200
      and title = btrim(title)
    ),
  record_type text not null default 'other'
    check (
      record_type in (
        'lab_result',
        'imaging',
        'prescription',
        'visit_note',
        'discharge_summary',
        'vaccination',
        'other'
      )
    ),
  document_date date,
  storage_bucket text not null default 'medora-medical-records'
    check (storage_bucket = 'medora-medical-records'),
  storage_path text not null
    check (
      char_length(storage_path) <= 1024
      and storage_path like patient_id::text || '/' || id::text || '/%'
      and storage_path !~ '(^|/)\.\.?(/|$)'
      and storage_path not like '%//%'
    ),
  content_type text
    check (content_type is null or char_length(content_type) <= 128),
  file_size_bytes bigint
    check (file_size_bytes is null or file_size_bytes > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint medical_records_id_patient_id_key unique (id, patient_id),
  constraint medical_records_storage_object_key
    unique (storage_bucket, storage_path)
);

create table public.medical_summaries (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null
    references public.patient_profiles (user_id) on delete restrict,
  created_by uuid not null
    references public.profiles (id) on delete restrict,
  summary_text text not null
    check (char_length(btrim(summary_text)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint medical_summaries_id_patient_id_key unique (id, patient_id)
);

create table public.medical_summary_sources (
  summary_id uuid not null,
  medical_record_id uuid not null,
  patient_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (summary_id, medical_record_id),
  constraint medical_summary_sources_summary_patient_fkey
    foreign key (summary_id, patient_id)
    references public.medical_summaries (id, patient_id)
    on delete cascade,
  constraint medical_summary_sources_record_patient_fkey
    foreign key (medical_record_id, patient_id)
    references public.medical_records (id, patient_id)
    on delete restrict
);

create table public.patient_doctor_access (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null
    references public.patient_profiles (user_id) on delete cascade,
  doctor_id uuid not null
    references public.doctor_profiles (user_id) on delete cascade,
  can_view_records boolean not null default true,
  can_view_summaries boolean not null default false,
  can_view_originals boolean not null default false,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint patient_doctor_access_permission_check check (
    can_view_records or can_view_summaries
  ),
  constraint patient_doctor_access_originals_require_records_check check (
    not can_view_originals or can_view_records
  )
);

create table public.access_audit_logs (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.profiles (id) on delete set null,
  doctor_id uuid references public.profiles (id) on delete set null,
  actor_user_id uuid references public.profiles (id) on delete set null,
  medical_record_id uuid
    references public.medical_records (id) on delete set null,
  medical_summary_id uuid
    references public.medical_summaries (id) on delete set null,
  access_grant_id uuid
    references public.patient_doctor_access (id) on delete set null,
  event_type text not null
    check (
      event_type in (
        'record_created',
        'record_updated',
        'summary_created',
        'access_granted',
        'access_updated',
        'access_revoked'
      )
    ),
  created_at timestamptz not null default now()
);

create index profiles_verified_doctors_idx
  on public.profiles (id)
  where role = 'doctor' and doctor_verified_at is not null;

create index doctor_profiles_verified_idx
  on public.doctor_profiles (user_id)
  where verification_status = 'verified';

create index medical_records_patient_created_idx
  on public.medical_records (patient_id, created_at desc);

create index medical_records_uploaded_by_created_idx
  on public.medical_records (uploaded_by, created_at desc);

create index medical_summaries_patient_created_idx
  on public.medical_summaries (patient_id, created_at desc);

create index medical_summaries_created_by_idx
  on public.medical_summaries (created_by, created_at desc);

create index medical_summary_sources_record_idx
  on public.medical_summary_sources (medical_record_id, summary_id);

create index patient_doctor_access_patient_doctor_idx
  on public.patient_doctor_access (patient_id, doctor_id);

create unique index patient_doctor_access_one_unrevoked_idx
  on public.patient_doctor_access (patient_id, doctor_id)
  where revoked_at is null;

create index patient_doctor_access_doctor_active_idx
  on public.patient_doctor_access (doctor_id, expires_at)
  where revoked_at is null;

create index access_audit_logs_patient_created_idx
  on public.access_audit_logs (patient_id, created_at desc);

create index access_audit_logs_doctor_created_idx
  on public.access_audit_logs (doctor_id, created_at desc);

create index access_audit_logs_actor_created_idx
  on public.access_audit_logs (actor_user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger patient_profiles_set_updated_at
  before update on public.patient_profiles
  for each row execute function public.set_updated_at();

create trigger doctor_profiles_set_updated_at
  before update on public.doctor_profiles
  for each row execute function public.set_updated_at();

create trigger medical_records_set_updated_at
  before update on public.medical_records
  for each row execute function public.set_updated_at();

create trigger medical_summaries_set_updated_at
  before update on public.medical_summaries
  for each row execute function public.set_updated_at();

create trigger patient_doctor_access_set_updated_at
  before update on public.patient_doctor_access
  for each row execute function public.set_updated_at();

insert into public.patient_profiles (user_id)
select profile.id
from public.profiles as profile
where profile.role = 'patient'
  and not exists (
    select 1
    from public.doctor_access_requests as request
    where request.user_id = profile.id
      and request.status = 'pending'
  )
on conflict (user_id) do nothing;

insert into public.doctor_profiles (
  user_id,
  verification_status,
  verified_at
)
select
  profile.id,
  case
    when profile.role = 'doctor' then 'verified'
    when request.status = 'rejected' then 'rejected'
    else 'pending'
  end,
  profile.doctor_verified_at
from public.profiles as profile
left join public.doctor_access_requests as request
  on request.user_id = profile.id
where profile.role = 'doctor'
  or request.user_id is not null
on conflict (user_id) do nothing;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 100),
    'patient'
  );

  if new.raw_user_meta_data ->> 'requested_account_type' = 'doctor' then
    insert into public.doctor_access_requests (user_id)
    values (new.id);

    insert into public.doctor_profiles (user_id)
    values (new.id);
  else
    insert into public.patient_profiles (user_id)
    values (new.id);
  end if;

  return new;
end;
$$;
