export function slugify(value = '') {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function isValidSlug(slug) {
  return /^[a-z0-9][a-z0-9-]{2,48}[a-z0-9]$/.test(slug)
}
