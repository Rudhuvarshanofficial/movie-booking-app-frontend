import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { getImageUrl } from '../../services/api';

const SIZE_CLASSES = {
  sm: 'w-10 h-10 rounded-lg',
  md: 'w-14 h-14 rounded-xl',
  lg: 'w-20 h-20 rounded-2xl',
};

export default function TheatreLogo({ logoUrl, name, size = 'md' }) {
  const [imgError, setImgError] = useState(false);
  const resolved = getImageUrl(logoUrl);
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (resolved && !imgError) {
    return (
      <div className={`${sizeCls} overflow-hidden border border-zinc-200 bg-white shrink-0`}>
        <img
          src={resolved}
          alt={name ? `${name} logo` : 'Theatre logo'}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeCls} border border-zinc-200 bg-[#5815FD]/10 text-[#5815FD] flex items-center justify-center shrink-0`}
    >
      <Building2 className={size === 'lg' ? 'w-8 h-8' : size === 'sm' ? 'w-4 h-4' : 'w-6 h-6'} />
    </div>
  );
}
