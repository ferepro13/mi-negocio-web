// se importa normalizeSupabaseError y SUPABASE_NOT_CONFIGURED de 'errorMessages.js'
import { supabase } from './supabase.js'
import { normalizeSupabaseError, SUPABASE_NOT_CONFIGURED } from './errorMessages.js'

export async function getMyBusiness(ownerId) {
  if (!supabase) return { data: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  const query = await supabase
    .from('businesses')
    .select('id,name,slug,whatsapp,is_active')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  // se normaliza el error en español
  if (query.error) {
    return { data: null, error: normalizeSupabaseError(query.error) }
  }
  return { data: query.data ?? null, error: null }
}

export async function createBusinessWithCatalog({ ownerId, name, slug, whatsapp }) {
  if (!supabase) return { data: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  const businessInsert = await supabase
    .from('businesses')
    .insert({
      owner_id: ownerId,
      name,
      slug,
      whatsapp,
      is_active: true,
    })
    .select('id,name,slug')
    .single()

  // se normaliza el error en español
  if (businessInsert.error) {
    return { data: null, error: normalizeSupabaseError(businessInsert.error) }
  }

  const business = businessInsert.data
  const catalogInsert = await supabase
    .from('catalogs')
    .insert({
      business_id: business.id,
      name: 'Catálogo Principal',
      description: 'Catálogo inicial del negocio',
      is_public: true,
      sort_order: 0,
    })
    .select('id,name')
    .single()

  // se normaliza el error en español
  if (catalogInsert.error) {
    // Rollback: eliminar negocio creado
    await supabase.from('businesses').delete().eq('id', business.id)
    return { data: null, error: normalizeSupabaseError(catalogInsert.error) }
  }

  return {
    data: {
      business,
      catalog: catalogInsert.data,
    },
    error: null,
  }
}

export async function getPrimaryCatalog(businessId) {
  if (!supabase) return { data: null, error: new Error(SUPABASE_NOT_CONFIGURED) }

  const query = await supabase
    .from('catalogs')
    .select('id,name,business_id,is_public')
    .eq('business_id', businessId)
    .order('sort_order', { ascending: true })
    .limit(1)
    .maybeSingle()

  // se normaliza el error en español
  if (query.error) {
    return { data: null, error: normalizeSupabaseError(query.error) }
  }
  return { data: query.data ?? null, error: null }
}
