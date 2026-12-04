import React from 'react';
import { AppTheme, BeadMaterial } from '../services/storage';

interface TasbihSVGProps {
  count: number;
  beadAngle: number;
  beadMaterial: BeadMaterial;
  theme: AppTheme;
}

export const TasbihSVG: React.FC<TasbihSVGProps> = ({
  count,
  beadAngle,
  beadMaterial,
  theme
}) => {
  const totalBeads = 33;
  const centerX = 170;
  const centerY = 155;
  const rx = 108;
  const ry = 130;

  const beadList = [];
  for (let i = 0; i < totalBeads; i++) {
    const progress = i / totalBeads + beadAngle / 360;
    const t = (progress % 1) * Math.PI * 2;
    const teardropFactor = 0.75 + 0.25 * Math.cos(t / 2);
    const x = centerX + rx * Math.sin(t) * teardropFactor;
    const y = centerY - ry * Math.cos(t);
    const isCurrentBead = i === Math.floor(count % totalBeads);
    beadList.push({ id: i, x, y, isCurrentBead });
  }

  const stringPathPoints: string[] = [];
  for (let step = 0; step <= 60; step++) {
    const t = (step / 60) * Math.PI * 2;
    const teardropFactor = 0.75 + 0.25 * Math.cos(t / 2);
    const sx = centerX + rx * Math.sin(t) * teardropFactor;
    const sy = centerY - ry * Math.cos(t);
    stringPathPoints.push(`${step === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
  }
  const stringPathD = stringPathPoints.join(' ') + ' Z';

  const gradId = `beadGrad_${beadMaterial}`;
  let strokeColor = '#d3c9b7';
  if (beadMaterial === 'ivory') strokeColor = '#e5dec9';
  if (beadMaterial === 'terracotta') strokeColor = '#b88168';

  return (
    <svg className="w-full h-full select-none overflow-visible" viewBox="0 0 340 460">
      <defs>
        <radialGradient id="beadGrad_beige" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#f3efe6" />
          <stop offset="75%" stopColor="#dbd1bd" />
          <stop offset="100%" stopColor="#b3a58e" />
        </radialGradient>
        <radialGradient id="beadGrad_ivory" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#faf6eb" />
          <stop offset="85%" stopColor="#e8dfcb" />
          <stop offset="100%" stopColor="#c7bfa9" />
        </radialGradient>
        <radialGradient id="beadGrad_terracotta" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#f7d0c1" />
          <stop offset="35%" stopColor="#d9997f" />
          <stop offset="80%" stopColor="#aa6246" />
          <stop offset="100%" stopColor="#753922" />
        </radialGradient>
        <linearGradient id="imamGrad_beige" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={beadMaterial === 'terracotta' ? '#f7d0c1' : '#ffffff'} />
          <stop offset="50%" stopColor={beadMaterial === 'terracotta' ? '#d9997f' : '#e6decb'} />
          <stop offset="100%" stopColor={beadMaterial === 'terracotta' ? '#753922' : '#9c8e77'} />
        </linearGradient>
        <filter id="beadShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="3"
            floodColor={theme === 'oled' ? '#000000' : '#706251'}
            floodOpacity={theme === 'oled' ? '1' : '0.12'}
          />
        </filter>
      </defs>

      <path
        d={stringPathD}
        fill="none"
        stroke={beadMaterial === 'terracotta' ? '#aa6246' : '#b8a992'}
        strokeWidth="2"
        strokeDasharray="3 2"
        className={theme === 'oled' ? 'opacity-30' : 'opacity-70'}
      />

      {beadList.map((b) => (
        <g key={b.id} filter="url(#beadShadow)">
          <circle
            cx={b.x}
            cy={b.y}
            r={b.isCurrentBead ? 11.5 : 9.5}
            fill={`url(#${gradId})`}
            stroke={b.isCurrentBead ? '#8c7355' : strokeColor}
            strokeWidth={b.isCurrentBead ? 2 : 0.8}
            className="transition-all duration-200"
          />
          <circle
            cx={b.x - 3}
            cy={b.y - 3}
            r={b.isCurrentBead ? 3.5 : 2.5}
            fill="#ffffff"
            opacity={b.isCurrentBead ? 0.85 : 0.55}
          />
        </g>
      ))}

      <g filter="url(#beadShadow)" transform={`translate(${centerX}, ${centerY + ry - 2})`}>
        <circle cx="0" cy="0" r="5.5" fill={`url(#${gradId})`} stroke={strokeColor} strokeWidth="1" />
        <path
          d="M -4.5 5 C -5.5 15, -8 26, -5 38 C -3 46, -1.5 52, 0 58 C 1.5 52, 3 46, 5 38 C 8 26, 5.5 15, 4.5 5 Z"
          fill="url(#imamGrad_beige)"
          stroke={strokeColor}
          strokeWidth="0.8"
        />
        <ellipse cx="0" cy="18" rx="5.5" ry="2.5" fill={`url(#${gradId})`} />
        <ellipse cx="0" cy="36" rx="4.5" ry="2" fill={`url(#${gradId})`} />
        <circle cx="0" cy="58" r="4" fill={`url(#${gradId})`} />
        <g transform="translate(0, 62)">
          <path d="M -5 0 C -5 5, 5 5, 5 0 Z" fill={`url(#${gradId})`} />
          {[-5, -1.5, 1.5, 5].map((xOffset, idx) => (
            <g key={idx}>
              <path
                d={`M ${xOffset / 2} 4 Q ${xOffset} 20, ${xOffset * 1.4} 36`}
                fill="none"
                stroke={beadMaterial === 'terracotta' ? '#aa6246' : '#b3a38d'}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle
                cx={xOffset * 1.4}
                cy={40}
                r="2.8"
                fill={`url(#${gradId})`}
                stroke={strokeColor}
                strokeWidth="0.5"
              />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
};
