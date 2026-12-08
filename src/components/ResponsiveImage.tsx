import React from 'react';

export interface ResponsiveImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'loading' | 'decoding'> {
  src: string;
  alt: string;
  width: number;
  height: number;
  /**
   * Mark true only for above-the-fold LCP hero images.
   * Sets loading="eager", fetchPriority="high", decoding="sync".
   */
  priority?: boolean;
  /**
   * Responsive sizes hint for WebP srcSet selection.
   */
  sizes?: string;
}

function getWebpSources(src: string): { srcSet: string } | null {
  if (!src.startsWith('/src/assets/images/') || !src.endsWith('.jpg')) {
    return null;
  }
  const base = src.slice(0, -4);
  return {
    srcSet: `${base}-480w.webp 480w, ${base}-960w.webp 960w`,
  };
}

export function ResponsiveImage({
  src,
  alt,
  width,
  height,
  priority = false,
  sizes = '(max-width: 640px) 92vw, (max-width: 1024px) 48vw, 560px',
  className = '',
  referrerPolicy,
  ...rest
}: ResponsiveImageProps) {
  const webp = getWebpSources(src);
  const loading = priority ? 'eager' : 'lazy';
  const decoding = priority ? 'sync' : 'async';
  const fetchPriority = priority ? 'high' : 'low';

  const imgElement = (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy={referrerPolicy}
      className={className}
      {...rest}
    />
  );

  if (!webp) {
    return imgElement;
  }

  return (
    <picture className="contents">
      <source type="image/webp" srcSet={webp.srcSet} sizes={sizes} />
      {imgElement}
    </picture>
  );
}
