/**
 * @license
 * Etotuku (এতটুকু) — Non-intrusive Centered Brand Logo Watermark Overlay
 */

import React from 'react';
import { BRAND_LOGO_IMAGE } from '../../utils/media';

interface LogoWatermarkProps {
  size?: 'sm' | 'md' | 'lg';
}

export const LogoWatermark: React.FC<LogoWatermarkProps> = ({ size = 'md' }) => {
  const sizeClass =
    size === 'sm'
      ? 'h-9 w-9 sm:h-11 sm:w-11'
      : size === 'lg'
      ? 'h-16 w-16 sm:h-20 sm:w-20'
      : 'h-12 w-12 sm:h-14 sm:w-14';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-10"
    >
      <div className="rounded-xl bg-white/45 p-1 backdrop-blur-[0.5px] shadow-sm opacity-45">
        <img
          src={BRAND_LOGO_IMAGE}
          alt=""
          data-no-watermark="true"
          className={`${sizeClass} object-contain`}
        />
      </div>
    </div>
  );
};
