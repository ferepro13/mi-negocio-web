import { supabase } from './supabase.js'

/**
 * Construye la URL pública de una imagen en Supabase Storage.
 * @param {string} bucket - Nombre del bucket (ej: 'product-images', 'business-assets')
 * @param {string} path - Path relativo dentro del bucket
 * @returns {string|null} URL pública o null si no hay cliente
 */
export function getPublicImageUrl(bucket, path) {
  if (!supabase || !path) return null
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}

/**
 * Construye la URL pública de una imagen de producto.
 * @param {string|null} imagePath - Path de la imagen en el bucket 'product-images'
 * @returns {string|null} URL pública o null
 */
export function getProductImageUrl(imagePath) {
  return getPublicImageUrl('product-images', imagePath)
}

/**
 * Construye la URL pública del logo de un negocio.
 * @param {string|null} logoPath - Path del logo en el bucket 'business-assets'
 * @returns {string|null} URL pública o null
 */
export function getBusinessLogoUrl(logoPath) {
  return getPublicImageUrl('business-assets', logoPath)
}

/**
 * Construye la URL pública de la imagen de portada de un negocio.
 * @param {string|null} coverPath - Path de la portada en el bucket 'business-assets'
 * @returns {string|null} URL pública o null
 */
export function getBusinessCoverUrl(coverPath) {
  return getPublicImageUrl('business-assets', coverPath)
}
