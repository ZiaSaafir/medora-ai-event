import { getSupabaseClient } from './supabaseClient.js'

const storageBucket = 'medora-medical-records'
const recordColumns =
  'id, title, record_type, document_date, storage_bucket, storage_path, content_type, file_size_bytes, created_at'
const allowedTypes = new Set(['application/pdf', 'image/jpeg', 'image/png'])

async function getAuthenticatedUser(client) {
  const {
    data: { user },
    error,
  } = await client.auth.getUser()

  if (error) throw error
  if (!user) throw new Error('Your session could not be verified. Please sign in again.')
  return user
}

export async function listMyMedicalRecords() {
  const client = getSupabaseClient()
  const user = await getAuthenticatedUser(client)
  const { count, data, error } = await client
    .from('medical_records')
    .select(recordColumns, { count: 'exact' })
    .eq('patient_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5)

  if (error) throw error
  return { records: data, totalCount: count ?? data.length }
}

export async function listMyAuditEvents() {
  const client = getSupabaseClient()
  const user = await getAuthenticatedUser(client)
  const { data, error } = await client
    .from('access_audit_logs')
    .select(
      'id, event_type, medical_record_id, medical_summary_id, access_grant_id, created_at',
    )
    .eq('patient_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5)

  if (error) throw error
  return data
}

export async function uploadMedicalRecord({
  documentDate,
  file,
  recordType,
  title,
}) {
  if (!(file instanceof File)) {
    throw new Error('Choose a PDF, JPEG, or PNG document to upload.')
  }
  if (file.size === 0) {
    throw new Error('The selected document is empty.')
  }
  if (!allowedTypes.has(file.type)) {
    throw new Error('Only PDF, JPEG, and PNG documents are accepted.')
  }

  const normalizedTitle = title.trim()
  if (!normalizedTitle || normalizedTitle.length > 200) {
    throw new Error('Enter a document title between 1 and 200 characters.')
  }

  const client = getSupabaseClient()
  const user = await getAuthenticatedUser(client)
  const recordId = crypto.randomUUID()
  const safeFileName =
    file.name
      .replace(/[^A-Za-z0-9._-]/g, '_')
      .replace(/^\.+/, 'document')
      .slice(0, 180) || 'document'
  const storagePath = `${user.id}/${recordId}/${safeFileName}`
  const { error: uploadError } = await client.storage
    .from(storageBucket)
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    })

  if (uploadError) throw uploadError

  const { data, error: insertError } = await client
    .from('medical_records')
    .insert({
      id: recordId,
      patient_id: user.id,
      uploaded_by: user.id,
      title: normalizedTitle,
      record_type: recordType,
      document_date: documentDate || null,
      storage_bucket: storageBucket,
      storage_path: storagePath,
      content_type: file.type,
      file_size_bytes: file.size,
    })
    .select(recordColumns)
    .single()

  if (insertError) {
    const { error: cleanupError } = await client.storage
      .from(storageBucket)
      .remove([storagePath])

    if (cleanupError) {
      throw new Error(
        `The record details could not be saved (${insertError.message}), and the uploaded file could not be cleaned up (${cleanupError.message}).`,
      )
    }
    throw insertError
  }

  return data
}

export async function createMedicalRecordLink(storagePath) {
  const client = getSupabaseClient()
  await getAuthenticatedUser(client)

  const { data, error } = await client.storage
    .from(storageBucket)
    .createSignedUrl(storagePath, 60, { download: true })

  if (error) throw error
  return data.signedUrl
}
