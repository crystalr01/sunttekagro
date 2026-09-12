import { useId } from 'react';

export const INSTAGRAM_URL = 'https://www.instagram.com/sunttekagricultureproducts?igsi=MW1raGN1bGVrZjBzaA==';

const InstagramLogo = ({ size = 24, className = '', style = {} }) => {
  const gradientId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
    >
      <defs>
        <radialGradient id={gradientId} cx="20%" cy="110%" r="130%" fx="20%" fy="110%">
          <stop offset="0%" stopColor="#FFDC80" />
          <stop offset="10%" stopColor="#FCAF45" />
          <stop offset="40%" stopColor="#F77737" />
          <stop offset="60%" stopColor="#F56040" />
          <stop offset="75%" stopColor="#FD1D1D" />
          <stop offset="85%" stopColor="#E1306C" />
          <stop offset="92%" stopColor="#C13584" />
          <stop offset="100%" stopColor="#833AB4" />
        </radialGradient>
      </defs>
      {/* Official Instagram Camera Shape Background */}
      <rect x="1" y="1" width="22" height="22" rx="5.5" fill={`url(#${gradientId})`} />
      {/* Camera Body Outline */}
      <rect x="4.5" y="4.5" width="15" height="15" rx="4" stroke="#FFFFFF" strokeWidth="1.6" fill="none" />
      {/* Camera Lens */}
      <circle cx="12" cy="12" r="3.7" stroke="#FFFFFF" strokeWidth="1.6" fill="none" />
      {/* Flash Dot */}
      <circle cx="16.3" cy="7.7" r="1.1" fill="#FFFFFF" />
    </svg>
  );
};

export default InstagramLogo;
