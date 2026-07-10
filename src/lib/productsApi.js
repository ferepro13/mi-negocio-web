// se importa normalizeSupabaseError y SUPABASE_NOT_CONFIGURED de 'errorMessages.js'
import { supabase } from './supabase.js'
import { normalizeSupabaseError, SUPABASE_NOT_CONFIGURED } from './errorMessages.js'

export async function listProducts({ businessId, catalogId }) {
  if (!supabase) return { data: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  const query = await supabase
    .from('products')
    .select(
      'id,name,description,price,compare_at_price,image_path,is_active,in_stock,is_featured,category_id,sort_order,created_at'
    )
    .eq('business_id', businessId)
    .eq('catalog_id', catalogId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })

  // se normaliza el error en español
  if (query.error) {
    return { data: null, error: normalizeSupabaseError(query.error) }
  }
  return { data: query.data ?? [], error: null }
}

export async function createProduct(payload) {
  if (!supabase) return { data: null, error: new Error(SUPABASE_NOT_CONFIGURED) }
  const query = await supabase.from('products').insert(payload).select('*').single()

  // se normaliza el error en español
  if (query.error) {
    return { data: null, error: normalizeSupabaseError(query.error) }
  }
  return { data: query.data ?? null, error: null }
}

export async function updateProduct({ productId, patch }) {
  if (!supabase) return { data: null, error: new Error(SUPABASE_NOT_CONFIGURED) }
  const query = await supabase.from('products').update(patch).eq('id', productId).select('*').single()

  // se normaliza el error en español
  if (query.error) {
    return { data: null, error: normalizeSupabaseError(query.error) }
  }
  return { data: query.data ?? null, error: null }
}

export async function deleteProduct({ productId }) {
  if (!supabase) return { error: new Error(SUPABASE_NOT_CONFIGURED) }
  const query = await supabase.from('products').delete().eq('id', productId)

  // se normaliza el error en español
  if (query.error) {
    return { error: normalizeSupabaseError(query.error) }
  }
  return { error: null }
}

export async function uploadProductImage({ businessId, productId, file }) {
  if (!supabase) return { path: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  // En este SaaS las imágenes de producto deben subirse optimizadas como WebP (800px).
  // Esta validación hace que el upload falle si el frontend no pasó por la optimización.
  const MAX_SIZE = 300 * 1024 // 300KB de techo (ideal 50–75KB)
  if (file.size > MAX_SIZE) {
    return { path: null, error: new Error('La imagen optimizada no puede superar 300KB.') }
  }
  if ((file.type && file.type !== 'image/webp') || !file.name.toLowerCase().endsWith('.webp')) {
    return { path: null, error: new Error('La imagen debe subirse en formato .webp (optimizada).') }
  }

  const path = `${businessId}/${productId}/main.webp`
  const upload = await supabase.storage.from('product-images').upload(path, file, { upsert: true })

  // se normaliza el error en español
  if (upload.error) {
    return { path: null, error: normalizeSupabaseError(upload.error) }
  }
  return { path, error: null }
}
