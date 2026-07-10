/**
 * Mapa de errores comunes de Supabase con mensajes en español.
 * @type {Record<string, string>}
 */
const SUPABASE_ERROR_MAP = {
  // Errores de autenticación
  'invalid_credentials': 'Credenciales incorrectas. Verifica tu email y contraseña.',
  'invalid_grant': 'Sesión expirada. Por favor, inicia sesión nuevamente.',
  'user_already_exists': 'Ya existe una cuenta con este email.',
  'signup_disabled': 'El registro está deshabilitado.',
  'link_expired': 'El enlace ha expirado. Solicita uno nuevo.',
  'link_invalid': 'El enlace no es válido o ya fue usado.',
  'email_not_confirmed': 'Confirma tu email antes de iniciar sesión.',
  'weak_password': 'La contraseña es muy débil. Usa al menos 6 caracteres.',
  'phone_number_exists': 'Este número de teléfono ya está registrado.',

  // Errores de base de datos
  '23505': 'Este dato ya existe. Elige otro nombre o valor único.',
  '23503': 'No se puede modificar este elemento porque está relacionado con otros.',
  '23502': 'Falta completar un campo requerido.',
  '23514': 'Los datos no cumplen con las restricciones del sistema.',
  '42P01': 'Error interno. Contacta al soporte.',
  '42501': 'No tienes permisos para realizar esta acción.',

  // Errores de storage
  'storage:bucket-not-found': 'El almacenamiento no está configurado correctamente.',
  'storage:size-limit-exceeded': 'El archivo es demasiado grande. Máximo 2MB.',
  'storage:invalid-path': 'La ruta del archivo no es válida.',
  'storage:not-allowed': 'Tipo de archivo no permitido. Usa JPG, PNG o WebP.',

  // Errores de red y servidor
  'network_error': 'Error de conexión. Verifica tu internet.',
  'fetch-error': 'No se pudo conectar con el servidor.',
  'timeout': 'La solicitud tardó demasiado. Intenta de nuevo.',
}

/**
 * Mensaje genérico cuando Supabase no está configurado.
 */
export const SUPABASE_NOT_CONFIGURED = 'El sistema no está configurado correctamente. Contacta al administrador.'

/**
 * Normaliza un error de Supabase a un mensaje legible en español.
 * @param {Error|object|null} error - Error de Supabase o null
 * @param {string} [fallback='Ocurrió un error inesperado. Intenta de nuevo.'] - Mensaje por defecto
 * @returns {string} Mensaje en español
 */
export function normalizeSupabaseError(error, fallback = 'Ocurrió un error inesperado. Intenta de nuevo.') {
  if (!error) return fallback

  // Si no es un objeto error válido
  if (typeof error !== 'object') return fallback

  // Error de Supabase tiene la estructura { code, message }
  const code = error.code
  const message = error.message

  // Prioridad 1: buscar por código
  if (code && SUPABASE_ERROR_MAP[code]) {
    return SUPABASE_ERROR_MAP[code]
  }

  // Prioridad 2: buscar por mensaje parcial
  if (message) {
    const lowerMessage = message.toLowerCase()

    if (lowerMessage.includes('duplicate') || lowerMessage.includes('unique')) {
      return SUPABASE_ERROR_MAP['23505']
    }
    if (lowerMessage.includes('foreign key') || lowerMessage.includes('violates')) {
      return SUPABASE_ERROR_MAP['23503']
    }
    if (lowerMessage.includes('not null')) {
      return SUPABASE_ERROR_MAP['23502']
    }
    if (lowerMessage.includes('permission')) {
      return SUPABASE_ERROR_MAP['42501']
    }
    if (lowerMessage.includes('size') || lowerMessage.includes('limit')) {
      return SUPABASE_ERROR_MAP['storage:size-limit-exceeded']
    }
    if (lowerMessage.includes('invalid') || lowerMessage.includes('malformed')) {
      return SUPABASE_ERROR_MAP['storage:invalid-path']
    }
  }

  // Si no se encuentra, devolver el mensaje original o el fallback
  return message || fallback
}

/**
 * Verifica si un error es recuperable (se puede reintentar).
 * @param {Error|object|null} error - Error a evaluar
 * @returns {boolean} true si se puede reintentar
 */
export function isRetryableError(error) {
  if (!error) return true

  const code = error.code
  const message = error?.message?.toLowerCase() || ''

  // Errores no recuperables
  if (code === '23505') return false // Duplicate key
  if (code === '23503') return false // Foreign key violation
  if (code === '42501') return false // Permission denied
  if (message.includes('duplicate')) return false
  if (message.includes('unique constraint')) return false
  if (message.includes('already exists')) return false
  if (message.includes('no tiene permisos')) return false

  // Errores de red son recuperables
  if (code === 'network_error' || code === 'fetch-error') return true

  // Por defecto, es recuperable
  return true
}
