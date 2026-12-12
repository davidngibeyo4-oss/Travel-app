import { Dumbbell } from 'lucide-react';
import { useState } from 'react';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function MediaImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`bg-gradient-to-br from-[#0F2447] via-[#0B1933] to-[#071121] flex flex-col items-center justify-center gap-2 text-slate-300 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Dumbbell className="w-7 h-7 text-emerald-400" strokeWidth={1.75} />
        {fallbackLabel && (
          <span className="text-xs font-medium text-slate-400 px-3 text-center">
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
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
