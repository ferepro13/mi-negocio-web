import { supabase } from './supabase.js'

export async function fetchPublicCatalogBySlug(slug) {
  if (!supabase) {
    return { data: null, error: new Error('Supabase no configurado') }
  }

  const businessQuery = await supabase
    .from('businesses')
    .select('id,slug,name,description,whatsapp,logo_path,cover_path,is_active')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle()

  if (businessQuery.error) return { data: null, error: businessQuery.error }
  if (!businessQuery.data) return { data: null, error: null }

  const catalogQuery = await supabase
    .from('catalogs')
    .select('id,name,description,is_public,business_id')
    .eq('business_id', businessQuery.data.id)
    .eq('is_public', true)
    .order('sort_order', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (catalogQuery.error) return { data: null, error: catalogQuery.error }
  if (!catalogQuery.data) {
    return {
      data: {
        business: businessQuery.data,
        catalog: null,
        categories: [],
        products: [],
      },
      error: null,
    }
  }

  const [categoriesQuery, productsQuery] = await Promise.all([
    supabase
      .from('categories')
      .select('id,name,sort_order')
      .eq('business_id', businessQuery.data.id)
      .eq('catalog_id', catalogQuery.data.id)
      .order('sort_order', { ascending: true }),
    supabase
      .from('products')
      .select(
        'id,name,description,price,compare_at_price,image_path,is_active,in_stock,is_featured,category_id,sort_order'
      )
      .eq('business_id', businessQuery.data.id)
      .eq('catalog_id', catalogQuery.data.id)
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
  ])

  if (categoriesQuery.error) return { data: null, error: categoriesQuery.error }
  if (productsQuery.error) return { data: null, error: productsQuery.error }

  return {
    data: {
      business: businessQuery.data,
      catalog: catalogQuery.data,
      categories: categoriesQuery.data ?? [],
      products: productsQuery.data ?? [],
    },
    error: null,
  }
}

export async function fetchPublicProductBySlugAndId({ slug, productId }) {
  if (!supabase) {
    return { data: null, error: new Error('Supabase no configurado') }
  }

  const catalogData = await fetchPublicCatalogBySlug(slug)
  if (catalogData.error || !catalogData.data) return catalogData
  if (!catalogData.data.catalog) return { data: null, error: null }

  const productQuery = await supabase
    .from('products')
    .select(
      'id,name,description,price,compare_at_price,image_path,in_stock,is_active,is_featured,category_id,catalog_id,business_id'
    )
    .eq('id', productId)
    .eq('business_id', catalogData.data.business.id)
    .eq('catalog_id', catalogData.data.catalog.id)
    .eq('is_active', true)
    .maybeSingle()

  if (productQuery.error) return { data: null, error: productQuery.error }
  if (!productQuery.data) return { data: null, error: null }

  const category = catalogData.data.categories.find((item) => item.id === productQuery.data.category_id) ?? null

  return {
    data: {
      business: catalogData.data.business,
      catalog: catalogData.data.catalog,
      category,
      product: productQuery.data,
    },
    error: null,
  }
}
