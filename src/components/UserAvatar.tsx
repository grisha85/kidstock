import React, { useMemo } from 'react';

interface UserAvatarProps {
  seed: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const PALETTES = [
  ['#2563EB', '#38BDF8'], // Blue -> Sky
  ['#7C3AED', '#EC4899'], // Violet -> Pink
  ['#059669', '#34D399'], // Emerald -> Mint
  ['#D97706', '#FBBF24'], // Amber -> Gold
  ['#E11D48', '#FB7185'], // Rose -> Coral
  ['#4F46E5', '#818CF8'], // Indigo -> Periwinkle
  ['#0D9488', '#2DD4BF'], // Teal -> Aqua
];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps['size']>, string> = {
  sm: 'w-7 h-7 rounded-lg',
  md: 'w-9 h-9 rounded-xl',
  lg: 'w-12 h-12 rounded-2xl',
  xl: 'w-14 h-14 rounded-2xl',
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  seed,
  name,
  size = 'md',
  className = '',
}) => {
  const { bg1, bg2, cells } = useMemo(() => {
    const cleanSeed = (seed || name || 'kidstock').trim().toLowerCase();
    const h = hashString(cleanSeed);
    const palette = PALETTES[h % PALETTES.length];

    // 5x5 symmetric identicon grid (only 15 bits needed: 3 columns x 5 rows)
    const grid: boolean[][] = [];
    for (let r = 0; r < 5; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < 3; c++) {
        const bitIndex = r * 3 + c;
        const bit = ((h >> (bitIndex + 4)) & 1) === 1;
        row.push(bit);
      }
      // Mirror columns 1 and 0 to columns 3 and 4
      grid.push([row[0], row[1], row[2], row[1], row[0]]);
    }

    return {
      bg1: palette[0],
      bg2: palette[1],
      cells: grid,
    };
  }, [seed, name]);

  const gradId = useMemo(
    () => `av_${hashString((seed || name || 'k').toLowerCase())}`,
    [seed, name]
  );

  return (
    <div
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 shadow-xs border border-white/40 ${SIZE_CLASSES[size]} ${className}`}
      title={name || seed}
    >
      <svg viewBox="0 0 25 25" className="w-full h-full">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={bg1} />
            <stop offset="100%" stopColor={bg2} />
          </linearGradient>
        </defs>
        <rect width="25" height="25" fill={`url(#${gradId})`} />
        {cells.map((row, r) =>
          row.map((active, c) =>
            active ? (
              <rect
                key={`${r}-${c}`}
                x={2.5 + c * 4}
                y={2.5 + r * 4}
                width="4"
                height="4"
                rx="1"
                fill="rgba(255,255,255,0.88)"
              />
            ) : null
          )
        )}
      </svg>
    </div>
  );
};
