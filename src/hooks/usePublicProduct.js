import { useEffect, useState } from 'react'
import { fetchPublicProductBySlugAndId } from '../lib/publicCatalogApi.js'

export function usePublicProduct({ slug, productId }) {
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [data, setData] = useState(null)

  useEffect(() => {
    let active = true

    async function load() {
      setStatus('loading')
      setError(null)

      const result = await fetchPublicProductBySlugAndId({ slug, productId })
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

      setData(result.data)
      setStatus('success')
    }

    if (slug && productId) load()

    return () => {
      active = false
    }
  }, [slug, productId])

  return {
    status,
    error,
    data,
  }
}
