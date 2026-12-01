import React, { useState } from 'react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-primary/15 via-secondary-fixed/30 to-surface-container flex flex-col items-center justify-center p-3 text-center`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-primary/70 text-[28px]">checkroom</span>
        {fallbackLabel && (
          <span className="mt-1 text-[11px] font-semibold text-on-surface-variant line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setHasError(true)}
    />
  );
};
