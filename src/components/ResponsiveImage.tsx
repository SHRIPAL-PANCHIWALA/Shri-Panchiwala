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

const LEGACY_WEBP_MAP: Record<string, { src: string; srcSet?: string }> = {
  '/assets/aistudio/image_59957de9.png': {
    src: '/assets/aistudio/logo_shri.webp',
  },
  '/assets/aistudio/a318bf11-4270-4b57-a820-72b84f3c4f7f_86801301.JPG': {
    src: '/assets/aistudio/shripal_portrait-960w.webp',
    srcSet:
      '/assets/aistudio/shripal_portrait-480w.webp 480w, /assets/aistudio/shripal_portrait-960w.webp 960w',
  },
  '/assets/aistudio/shripal_portrait-960w.webp': {
    src: '/assets/aistudio/shripal_portrait-960w.webp',
    srcSet:
      '/assets/aistudio/shripal_portrait-480w.webp 480w, /assets/aistudio/shripal_portrait-960w.webp 960w',
  },
};

export function toOptimizedAssetSrc(src: string): string {
  const mapped = LEGACY_WEBP_MAP[src];
  if (mapped) return mapped.src;
  if (src.startsWith('/src/assets/images/') && src.endsWith('.jpg')) {
    return `${src.slice(0, -4)}-960w.webp`;
  }
  return src;
}

function getWebpSources(src: string): { primarySrc: string; srcSet?: string } | null {
  const mapped = LEGACY_WEBP_MAP[src];
  if (mapped) {
    return { primarySrc: mapped.src, srcSet: mapped.srcSet };
  }
  if (src.startsWith('/src/assets/images/') && src.endsWith('.jpg')) {
    const base = src.slice(0, -4);
    return {
      primarySrc: `${base}-960w.webp`,
      srcSet: `${base}-480w.webp 480w, ${base}-960w.webp 960w`,
    };
  }
  return null;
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
  const resolvedSrc = webp?.primarySrc ?? src;
  const loading = priority ? 'eager' : 'lazy';
  const decoding = priority ? 'sync' : 'async';
  const fetchPriority = priority ? 'high' : 'low';

  const imgElement = (
    <img
      src={resolvedSrc}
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

  if (!webp?.srcSet) {
    return imgElement;
  }

  return (
    <picture className="contents">
      <source type="image/webp" srcSet={webp.srcSet} sizes={sizes} />
      {imgElement}
    </picture>
  );
}
