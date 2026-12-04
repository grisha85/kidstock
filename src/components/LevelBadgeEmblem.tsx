import React from 'react';
import { BadgeIconKey } from '../data/milestoneLevels';

interface LevelBadgeEmblemProps {
  icon: BadgeIconKey;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-20 h-20',
};

const BADGE_FILE_MAP: Record<BadgeIconKey, string> = {
  compass: 'badge-1.jpg',
  pie: 'badge-2.jpg',
  clock: 'badge-3.jpg',
  bar: 'badge-4.jpg',
  award: 'badge-5.jpg',
};

export const LevelBadgeEmblem: React.FC<LevelBadgeEmblemProps> = ({
  icon,
  size = 'md',
  className = '',
}) => {
  const dim = SIZE_MAP[size];
  const file = BADGE_FILE_MAP[icon];

  return (
    <img
      src={`${import.meta.env.BASE_URL}badges/${file}`}
      alt=""
      aria-hidden="true"
      className={`${dim} rounded-full object-cover shrink-0 shadow-xs border border-slate-200/80 bg-white ${className}`}
    />
  );
};
