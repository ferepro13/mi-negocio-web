// se importa de 'storage.js' getBusinessLogoUrl y getBusinessCoverUrl
import { getBusinessLogoUrl, getBusinessCoverUrl } from '../../lib/storage.js'

export function CatalogHeader({ business }) {
  // se usa getBusinessCoverUrl para obtener la URL del cover
  const coverUrl = getBusinessCoverUrl(business.cover_path)
  // se usa getBusinessLogoUrl para obtener la URL del logo
  const logoUrl = getBusinessLogoUrl(business.logo_path)

  return (
    <header className="relative overflow-hidden rounded-[var(--radius-lg)] bg-[var(--primary)] px-5 py-8 text-[var(--primary-foreground)]">
      {/* se muestra imagen de cover como fondo si existe */}
      {coverUrl && (
        <img
          src={coverUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
      )}
      <div className="relative z-10 flex items-center gap-4">
        {/* se muestra logo si existe */}
        {logoUrl && (
          <img
            src={logoUrl}
            alt={`Logo de ${business.name}`}
            className="h-16 w-16 rounded-full border-2 border-white object-cover"
          />
        )}
        <div>
          <p className="font-display text-3xl">{business.name}</p>
          {business.description ? (
            <p className="mt-1 max-w-2xl text-sm text-white/80">{business.description}</p>
          ) : null}
          <p className="mt-2 text-xs text-white/70">/{business.slug}</p>
        </div>
      </div>
    </header>
  )
}
