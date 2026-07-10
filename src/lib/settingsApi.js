// se importa normalizeSupabaseError y SUPABASE_NOT_CONFIGURED de 'errorMessages.js'
import { supabase } from './supabase.js'
import { normalizeSupabaseError, SUPABASE_NOT_CONFIGURED } from './errorMessages.js'

export async function getBusinessDetails(businessId) {
  if (!supabase) return { data: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  const query = await supabase
    .from('businesses')
    .select('id,name,slug,description,whatsapp,logo_path,cover_path,is_active,currency')
    .eq('id', businessId)
    .maybeSingle()

  // se normaliza el error en español
  if (query.error) {
    return { data: null, error: normalizeSupabaseError(query.error) }
  }
  return { data: query.data ?? null, error: null }
}

export async function updateBusiness({ businessId, patch }) {
  if (!supabase) return { data: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  const query = await supabase
    .from('businesses')
    .update(patch)
    .eq('id', businessId)
    .select('id,name,slug,description,whatsapp,logo_path,cover_path,is_active,currency')
    .single()

  // se normaliza el error en español
  if (query.error) {
    return { data: null, error: normalizeSupabaseError(query.error) }
  }
  return { data: query.data ?? null, error: null }
}

export async function uploadBusinessLogo({ businessId, file }) {
  if (!supabase) return { path: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  // Validación de tamaño de archivo (2MB máximo)
  const MAX_SIZE = 2 * 1024 * 1024
  if (file.size > MAX_SIZE) {
    return { path: null, error: new Error('La imagen no puede superar 2MB.') }
  }

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `${businessId}/logo.${extension}`
  const upload = await supabase.storage.from('business-assets').upload(path, file, { upsert: true })

  // se normaliza el error en español
  if (upload.error) {
    return { path: null, error: normalizeSupabaseError(upload.error) }
  }
  return { path, error: null }
}

export async function uploadBusinessCover({ businessId, file }) {
  if (!supabase) return { path: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  // Validación de tamaño de archivo (2MB máximo)
  const MAX_SIZE = 2 * 1024 * 1024
  if (file.size > MAX_SIZE) {
    return { path: null, error: new Error('La imagen no puede superar 2MB.') }
  }

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `${businessId}/cover.${extension}`
  const upload = await supabase.storage.from('business-assets').upload(path, file, { upsert: true })

  // se normaliza el error en español
  if (upload.error) {
    return { path: null, error: normalizeSupabaseError(upload.error) }
  }
  return { path, error: null }
}
