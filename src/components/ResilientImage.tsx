import { useState } from 'react';
import { Heart } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#F7EFF2] border border-[rgba(138,43,72,0.12)] text-center p-8 ${className}`}
      >
        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center border border-[rgba(138,43,72,0.16)] mb-4">
          <Heart className="w-5 h-5 text-[#B8254E]" />
        </div>
        <p className="font-editorial text-2xl font-semibold text-[#23141A]">
          {fallbackTitle}
        </p>
        {fallbackSubtitle && (
          <p className="text-sm text-[#68525A] mt-1 max-w-xs">{fallbackSubtitle}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
