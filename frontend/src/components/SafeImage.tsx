import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { resolveApiAssetUrl } from '../api/client';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

export function SafeImage({ src, alt, className = '', eager = false }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const [usingPlaceholder, setUsingPlaceholder] = useState(false);
  const resolvedSrc = resolveApiAssetUrl(src);

  useEffect(() => {
    setFailed(false);
    setUsingPlaceholder(false);
  }, [resolvedSrc]);

  if (failed || !resolvedSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#E7F5EE] text-[#1B7A56] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-10 w-10 opacity-80" aria-hidden="true" />
        <span className="text-[14px] font-medium text-[#123326]">
          Property photograph unavailable
        </span>
      </div>
    );
  }

  return (
    <img
      src={usingPlaceholder ? '/images/plot-bama.svg' : resolvedSrc}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      onError={() => {
        if (!usingPlaceholder && resolvedSrc !== '/images/plot-bama.svg') {
          setUsingPlaceholder(true);
        } else {
          setFailed(true);
        }
      }}
      className={className}
    />
  );
}
