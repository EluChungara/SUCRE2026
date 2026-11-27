import { useState } from 'react'

interface ImageWithSkeletonProps {
  src: string
  alt: string
  className?: string
  skeletonClassName?: string
}

/**
 * Imagen con carga diferida (`loading="lazy"`) y skeleton cálido mientras descarga.
 */
export function ImageWithSkeleton({
  src,
  alt,
  className = 'h-full w-full object-cover',
  skeletonClassName = 'bg-blanco-cal-calido',
}: ImageWithSkeletonProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className={`relative h-full w-full overflow-hidden ${skeletonClassName}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-r from-blanco-cal-calido via-blanco-cal to-blanco-cal-calido"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`${className} transition-opacity duration-200 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
