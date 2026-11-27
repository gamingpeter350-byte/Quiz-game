import React from 'react';

export function QuizIllustration() {
  return (
    <svg viewBox="0 0 240 136" className="w-full h-full" aria-hidden="true">
      <rect width="240" height="136" fill="#EEF2FF" />
      <rect x="24" y="20" width="192" height="28" rx="6" fill="#FFFFFF" stroke="#C7D2FE" strokeWidth="1.5" />
      <rect x="36" y="30" width="96" height="8" rx="4" fill="#1E293B" />
      <rect x="24" y="58" width="90" height="26" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="38" cy="71" r="6" fill="#E2E8F0" />
      <rect x="50" y="68" width="46" height="6" rx="3" fill="#64748B" />
      <rect x="126" y="58" width="90" height="26" rx="6" fill="#2563EB" />
      <circle cx="140" cy="71" r="6" fill="#FFFFFF" fillOpacity="0.25" />
      <path d="M137 71l2 2 4-4" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x="152" y="68" width="48" height="6" rx="3" fill="#FFFFFF" />
      <rect x="24" y="92" width="90" height="26" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="38" cy="105" r="6" fill="#E2E8F0" />
      <rect x="50" y="102" width="38" height="6" rx="3" fill="#64748B" />
      <rect x="126" y="92" width="90" height="26" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="140" cy="105" r="6" fill="#E2E8F0" />
      <rect x="152" y="102" width="44" height="6" rx="3" fill="#64748B" />
    </svg>
  );
}

export function TicTacToeIllustration() {
  return (
    <svg viewBox="0 0 240 136" className="w-full h-full" aria-hidden="true">
      <rect width="240" height="136" fill="#FEF3C7" fillOpacity="0.55" />
      <g transform="translate(66, 14)">
        <rect width="108" height="108" rx="10" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
        <line x1="36" y1="10" x2="36" y2="98" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
        <line x1="72" y1="10" x2="72" y2="98" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
        <line x1="10" y1="36" x2="98" y2="36" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
        <line x1="10" y1="72" x2="98" y2="72" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
        {/* X marks */}
        <path d="M12 12l14 14M26 12L12 26" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M47 47l14 14M61 47L47 61" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M82 82l14 14M96 82L82 96" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
        {/* O marks */}
        <circle cx="90" cy="19" r="8" stroke="#DC2626" strokeWidth="3.2" fill="none" />
        <circle cx="19" cy="90" r="8" stroke="#DC2626" strokeWidth="3.2" fill="none" />
        {/* Winning diagonal */}
        <line x1="14" y1="14" x2="94" y2="94" stroke="#2563EB" strokeWidth="2" strokeOpacity="0.35" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function SnakeIllustration() {
  return (
    <svg viewBox="0 0 240 136" className="w-full h-full" aria-hidden="true">
      <rect width="240" height="136" fill="#14191F" />
      {/* Subtle grid lines */}
      <g stroke="#1E293B" strokeWidth="1">
        <line x1="40" y1="0" x2="40" y2="136" />
        <line x1="80" y1="0" x2="80" y2="136" />
        <line x1="120" y1="0" x2="120" y2="136" />
        <line x1="160" y1="0" x2="160" y2="136" />
        <line x1="200" y1="0" x2="200" y2="136" />
        <line x1="0" y1="34" x2="240" y2="34" />
        <line x1="0" y1="68" x2="240" y2="68" />
        <line x1="0" y1="102" x2="240" y2="102" />
      </g>
      {/* Snake body segments */}
      <rect x="44" y="72" width="16" height="16" rx="4" fill="#059669" />
      <rect x="64" y="72" width="16" height="16" rx="4" fill="#059669" />
      <rect x="84" y="72" width="16" height="16" rx="4" fill="#10B981" />
      <rect x="84" y="52" width="16" height="16" rx="4" fill="#10B981" />
      <rect x="84" y="32" width="16" height="16" rx="4" fill="#10B981" />
      <rect x="104" y="32" width="16" height="16" rx="4" fill="#10B981" />
      <rect x="124" y="32" width="16" height="16" rx="4" fill="#34D399" />
      {/* Eyes on head */}
      <circle cx="135" cy="37" r="2" fill="#0F172A" />
      <circle cx="135" cy="43" r="2" fill="#0F172A" />
      {/* Apple */}
      <circle cx="182" cy="40" r="8" fill="#F43F5E" />
      <path d="M182 31l3-4" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function NumberGuessIllustration() {
  return (
    <svg viewBox="0 0 240 136" className="w-full h-full" aria-hidden="true">
      <rect width="240" height="136" fill="#ECFDF5" />
      {/* Number line */}
      <rect x="24" y="42" width="192" height="12" rx="6" fill="#D1FAE5" />
      <rect x="24" y="42" width="52" height="12" rx="6" fill="#CBD5E1" />
      <rect x="158" y="42" width="58" height="12" rx="6" fill="#CBD5E1" />
      <rect x="72" y="42" width="90" height="12" rx="3" fill="#059669" />
      {/* Marker cards */}
      <rect x="58" y="72" width="38" height="34" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="77" y="94" textAnchor="middle" fill="#64748B" fontSize="14" fontFamily="monospace" fontWeight="600">
        32
      </text>
      <rect x="102" y="68" width="42" height="40" rx="6" fill="#18181B" />
      <text x="123" y="94" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontFamily="monospace" fontWeight="700">
        ?
      </text>
      <rect x="150" y="72" width="38" height="34" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="169" y="94" textAnchor="middle" fill="#64748B" fontSize="14" fontFamily="monospace" fontWeight="600">
        64
      </text>
    </svg>
  );
}
