# RLS access scenarios

Run these checks against a disposable local Supabase project or a dedicated
non-production project after applying all migrations. Use synthetic accounts,
synthetic UUIDs, and non-medical placeholder files only. Do not run write tests
against production data.

## Fixture setup

Create two patient accounts, one pending doctor account, and one verified
doctor account through Supabase Auth. Record their Auth UUIDs. Verify the
doctor using the trusted-administrator process in the README. As each patient,
upload a harmless test file to their own private bucket folder and create the
matching `medical_records` row through the authenticated API. Use a summary
fixture only if testing with the SQL Editor or trusted server role.

For SQL Editor checks, simulate a signed-in role only in the disposable test
project:

```sql
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', '<synthetic-user-uuid>', true);
-- Run one scenario query here.
rollback;
```

Replace placeholders with synthetic UUIDs from the test accounts. The expected
result for a forbidden `SELECT` is no visible rows; forbidden writes should
raise a permission/RLS error. PostgREST requests authenticated as each test
user are preferable for checking Storage policies.

## Scenarios

| Actor and attempt | Expected result |
| --- | --- |
| Anonymous user selects any medical record, summary, grant, or audit row | No access; tables have no `anon` grant or public policy. |
| Patient A selects Patient B's record or summary | No visible rows. |
| Pending or unverified doctor selects Patient A's record, summary, or object | No visible rows / Storage denial, even if an access row is manually inserted by an administrator. |
| Verified doctor without a grant selects Patient A's data | No visible rows and no object download. |
| Patient A creates a grant for a verified doctor with records permission | Grant succeeds; that doctor can read Patient A's record metadata only while the grant is active. |
| That doctor requests an original file when `can_view_originals` is false | Storage denies the object read. |
| Patient A grants summary permission but not record permission | The doctor can read summaries; source-record links and records remain hidden. |
| Patient A revokes a grant or its expiry passes | Doctor record, summary, source, and object access is denied immediately on subsequent requests. |
| Patient B tries to create or alter a grant for Patient A | RLS rejects the write. |
| A doctor tries to create or alter a patient grant | The database grants no doctor write privilege; the write is rejected. |
| Patient updates another patient's record or changes its owner/uploader/storage path | No row is updated; those columns are not granted for client update. |
| Authenticated client inserts/updates a summary or writes/deletes an audit event | Rejected; summaries are server-created and audit rows are trigger-created. |
| Patient uploads into another user's Storage folder | Storage insert policy denies the upload. |
| Patient deletes a Storage object already linked to a medical record | Storage delete policy denies the deletion. |

RLS cannot produce a database audit event for a `SELECT`. The migration audits
record/summary mutations and grant lifecycle changes. If read/download auditing
is mandatory, expose those reads through a server-side function that verifies
the caller and writes the audit event in the same trusted operation.
