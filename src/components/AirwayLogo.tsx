import React from 'react';
import { Airline } from '../types';

interface AirwayLogoProps {
  compact?: boolean;
  onLight?: boolean;
}

export const AirwayLogo: React.FC<AirwayLogoProps> = ({ compact = false, onLight = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className="relative flex items-center justify-center w-9 h-9 rounded-xl shadow-sm"
        style={{
          background: 'linear-gradient(135deg, var(--aw-accent), #0A1628)',
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="rtl-flip"
        >
          <path
            d="M3.5 14.5L10.2 11.6L14.8 4.2C15.2 3.6 16.1 3.7 16.3 4.4L17.4 8.8L20.8 7.5C21.6 7.2 22.3 8 21.9 8.8L19.4 13.5L21 17.5C21.3 18.2 20.6 18.9 19.9 18.7L15.1 17.2L10.4 20.2C9.8 20.6 9 20.1 9.1 19.4L9.7 15.6L4.1 16.5C3.2 16.6 2.7 14.9 3.5 14.5Z"
            fill="white"
          />
          <circle cx="19" cy="5" r="2" fill="#D4AF37" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1">
            <span
              className="text-lg font-extrabold tracking-wider"
              style={{ color: onLight ? '#0A1628' : 'var(--aw-text)' }}
            >
              AIRWAY
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: 'var(--aw-gold)' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

interface AirlineEmblemProps {
  airline: Airline;
  size?: 'sm' | 'md' | 'lg';
}

export const AirlineEmblem: React.FC<AirlineEmblemProps> = ({ airline, size = 'md' }) => {
  const dims =
    size === 'sm' ? 'w-8 h-8 text-[11px]' : size === 'lg' ? 'w-12 h-12 text-sm' : 'w-10 h-10 text-xs';

  return (
    <div
      className={`${dims} rounded-xl flex items-center justify-center font-extrabold text-white shrink-0 relative overflow-hidden shadow-sm`}
      style={{
        background: `linear-gradient(135deg, ${airline.primaryColor}, ${airline.secondaryColor})`,
      }}
    >
      <svg
        viewBox="0 0 40 40"
        className="absolute inset-0 w-full h-full opacity-20"
        fill="none"
      >
        <path d="M-4 30 C12 14, 24 14, 44 6" stroke="white" strokeWidth="3" />
        <path d="M-2 36 C16 20, 28 20, 44 14" stroke="white" strokeWidth="1.5" />
      </svg>
      <span className="relative z-10 tracking-tight">{airline.code}</span>
    </div>
  );
};
