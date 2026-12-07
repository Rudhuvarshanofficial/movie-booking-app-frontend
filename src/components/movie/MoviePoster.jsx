import { useState } from 'react';
import { Clapperboard } from 'lucide-react';
import { getImageUrl } from '../../services/api';

export default function MoviePoster({
  posterUrl,
  title,
  language,
  duration,
  className = 'aspect-[2/3]',
}) {
  const [imgError, setImgError] = useState(false);
  const resolvedUrl = getImageUrl(posterUrl);
  const showImage = Boolean(resolvedUrl && !imgError);

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-900 text-white flex flex-col justify-between select-none ${className}`}
    >
      {showImage ? (
        <>
          <img
            src={resolvedUrl}
            alt={title || 'Movie poster'}
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="relative z-10 flex items-center justify-between gap-2 p-3 bg-gradient-to-b from-black/70 via-black/30 to-transparent">
            {language ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/90 text-zinc-900 text-[11px] font-bold tracking-wide uppercase">
                {language}
              </span>
            ) : <span />}
            {duration > 0 && (
              <span className="text-[11px] font-semibold text-white/90 bg-black/50 px-2 py-0.5 rounded-md">
                {duration}m
              </span>
            )}
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            {language && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/10 text-[11px] font-semibold tracking-wide uppercase text-zinc-200">
                {language}
              </span>
            )}
            {duration > 0 && (
              <span className="text-[11px] font-medium text-zinc-400">{duration}m</span>
            )}
          </div>

          <div className="my-auto flex items-center justify-center opacity-20">
            <Clapperboard className="w-12 h-12" />
          </div>

          <div>
            <div className="w-6 h-0.5 bg-[#5815FD] mb-2 rounded-full" />
            <h3 className="font-bold text-sm sm:text-base leading-snug tracking-tight text-white line-clamp-2">
              {title}
            </h3>
          </div>
        </div>
      )}
    </div>
  );
}
