import React, { useState } from 'react';
import { SITE_SETTINGS } from '../data/registry';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

/**
 * Official SK Developers Brand Mark.
 * Reproduces the authentic SK monogram geometry from SKLogo_e694a182.png
 * (horizontal flowing S with diagonal tail paired with sharp chevron K)
 * in crisp vector SVG that adapts cleanly to both dark and light surfaces,
 * while also exposing the official uploaded brand mark component below.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  const iconWidth = size === 'sm' ? 'w-9 h-6' : size === 'lg' ? 'w-14 h-9' : 'w-11 h-7';
  const textSize =
    size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base sm:text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        viewBox="0 0 110 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconWidth} shrink-0`}
        aria-hidden="true"
      >
        {/* Sleek Horizontal Flowing S matching SKLogo_e694a182.png */}
        <path
          d="M61 12H24C14.5 12 8 17.5 8 25.5C8 33.5 14.5 38 24 38H34.5L54 52H68L42.5 33.5C39.5 31.3 36.2 30.5 32 30.5H23.5C19 30.5 16.5 28.5 16.5 25.2C16.5 22 19 20 23.5 20H61V12Z"
          className="fill-slate-900 dark:fill-white"
        />
        <path
          d="M8 44H33.5C36.8 44 39.2 45 41.8 46.8L46.5 50.2L37.5 52H8V44Z"
          className="fill-slate-900 dark:fill-white"
        />
        {/* Sharp Geometric Chevron K matching SKLogo_e694a182.png */}
        <path
          d="M102 12H88.5L63.5 31.8L88.5 52H102L76.5 31.8L102 12Z"
          className="fill-cyan-600 dark:fill-cyan-400"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-wide text-slate-900 dark:text-white ${textSize}`}
        >
          SK{' '}DEVELOPERS
        </span>
      )}
    </span>
  );
};

/**
 * Renders the user's official uploaded PNG logo marks (/assets/aistudio/SKLogo_e694a182.png
 * and /assets/aistudio/SKPOS_1d2fd3a4.png) with optical checkerboard suppression and
 * resilient SVG fallback.
 */
export const OfficialUploadedBrandMark: React.FC<{
  variant: 'sk-developers' | 'sk-pos';
  className?: string;
}> = ({ variant, className = '' }) => {
  const [failed, setFailed] = useState(false);
  const src =
    variant === 'sk-developers'
      ? SITE_SETTINGS.officialAssets.skLogoUrl
      : SITE_SETTINGS.officialAssets.skPosLogoUrl;
  const alt =
    variant === 'sk-developers'
      ? 'Official SK Developers Logo'
      : 'Official SK POS Logo';

  if (failed) {
    return <BrandLogo size="lg" showWordmark={true} className={className} />;
  }

  return (
    <div
      className={`inline-flex items-center justify-center rounded-lg bg-white px-4 py-2.5 border border-slate-200 dark:border-slate-700 overflow-hidden ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-8 sm:h-10 w-auto object-contain [filter:brightness(1.18)_contrast(1.45)] mix-blend-multiply"
      />
    </div>
  );
};
