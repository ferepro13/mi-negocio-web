import { useEffect, useMemo, useState } from 'react'
import { fetchPublicCatalogBySlug } from '../lib/publicCatalogApi.js'

export function usePublicCatalog(slug) {
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [catalogData, setCatalogData] = useState(null)

  useEffect(() => {
    let active = true

    async function load() {
      setStatus('loading')
      setError(null)

      const result = await fetchPublicCatalogBySlug(slug)
      if (!active) return

      if (result.error) {
        setStatus('error')
        setError(result.error)
        return
      }

      if (!result.data) {
        setStatus('not-found')
        return
      }

      setCatalogData(result.data)
      setStatus('success')
    }

    if (slug) load()

    return () => {
      active = false
    }
  }, [slug])

  const computed = useMemo(
    () => ({
      business: catalogData?.business ?? null,
      categories: catalogData?.categories ?? [],
      products: catalogData?.products ?? [],
      catalog: catalogData?.catalog ?? null,
    }),
    [catalogData]
  )

  return {
    ...computed,
    status,
    error,
  }
}
