import { useState } from 'react';
import Avatar, { initials } from './Avatar';
import { doctorPhoto } from '../../utils/medical';

// Round doctor photo. Falls back to initials when the photo file is missing.
export default function DoctorAvatar({ name = '', size = 'md', className = '' }) {
  const [failed, setFailed] = useState(false);
  const src = doctorPhoto(name);
  const sizes = { xs: 'size-7', sm: 'size-9', md: 'size-11', lg: 'size-14', xl: 'size-24' };

  if (!src || failed) return <Avatar name={name} size={size === 'xl' ? 'xl' : size} className={className} />;
  return (
    <img
      src={src}
      alt=""
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-full bg-brand-50 object-cover object-top ${sizes[size]} ${className}`}
    />
  );
}

// Large portrait used on doctor choice cards. Same fallback, bigger frame.
export function DoctorPortrait({ name = '', className = '' }) {
  const [failed, setFailed] = useState(false);
  const src = doctorPhoto(name);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-b from-brand-50 to-brand-100 ${className}`}>
      {!src || failed ? (
        <span className="absolute inset-0 grid place-items-center font-serif text-4xl font-semibold text-brand-700/70">
          {initials(name)}
        </span>
      ) : (
        <img src={src} alt="" onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover object-top" />
      )}
    </div>
  );
}
