// se importa normalizeSupabaseError y SUPABASE_NOT_CONFIGURED de 'errorMessages.js'
import { supabase } from './supabase.js'
import { normalizeSupabaseError, SUPABASE_NOT_CONFIGURED } from './errorMessages.js'

export async function listCategories({ businessId, catalogId }) {
  if (!supabase) return { data: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  const query = await supabase
    .from('categories')
    .select('id,name,sort_order,created_at')
    .eq('business_id', businessId)
    .eq('catalog_id', catalogId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })

  // se normaliza el error en español
  if (query.error) {
    return { data: null, error: normalizeSupabaseError(query.error) }
  }
  return { data: query.data ?? [], error: null }
}

export async function createCategory({ businessId, catalogId, name, sortOrder }) {
  if (!supabase) return { data: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  const query = await supabase
    .from('categories')
    .insert({
      business_id: businessId,
      catalog_id: catalogId,
      name,
      sort_order: sortOrder,
    })
    .select('id,name,sort_order')
    .single()

  // se normaliza el error en español
  if (query.error) {
    return { data: null, error: normalizeSupabaseError(query.error) }
  }
  return { data: query.data ?? null, error: null }
}

export async function updateCategoryName({ categoryId, name }) {
  if (!supabase) return { data: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  const query = await supabase
    .from('categories')
    .update({ name })
    .eq('id', categoryId)
    .select('id,name,sort_order')
    .single()

  // se normaliza el error en español
  if (query.error) {
    return { data: null, error: normalizeSupabaseError(query.error) }
  }
  return { data: query.data ?? null, error: null }
}

export async function removeCategory({ categoryId }) {
  if (!supabase) return { error: new Error(SUPABASE_NOT_CONFIGURED) }

  const query = await supabase.from('categories').delete().eq('id', categoryId)

  // se normaliza el error en español
  if (query.error) {
    return { error: normalizeSupabaseError(query.error) }
  }
  return { error: null }
}
