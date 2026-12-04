import React from 'react';
import { Briefcase, Luggage, Plane, Sparkles, Utensils, Wifi } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAirportByCode } from '../data/airports';
import { FlightLeg, FlightOffer } from '../types';
import { formatDuration } from '../utils/flightGenerator';
import { AirlineEmblem } from './AirwayLogo';

interface FlightCardProps {
  offer: FlightOffer;
  onSelect: (offer: FlightOffer) => void;
}

const LegRow: React.FC<{ leg: FlightLeg; label?: string }> = ({ leg, label }) => {
  const { t, language } = useApp();
  const layoverAirport = leg.layoverCode ? getAirportByCode(leg.layoverCode) : null;

  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider opacity-70">
          <span>{label}</span>
          <span>{leg.flightNumber}</span>
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        {/* Departure */}
        <div className="min-w-[66px]">
          <div className="text-xl font-extrabold tracking-tight leading-none">
            {leg.departureTime}
          </div>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-xs font-bold" style={{ color: 'var(--aw-accent)' }}>
              {leg.fromCode}
            </span>
            <span className="text-[10px]" style={{ color: 'var(--aw-text-muted)' }}>
              {leg.fromTerminal}
            </span>
          </div>
        </div>

        {/* Route Timeline */}
        <div className="flex-1 flex flex-col items-center px-1">
          <span className="text-[11px] font-semibold mb-1" style={{ color: 'var(--aw-text-muted)' }}>
            {formatDuration(leg.durationMinutes, t.hoursShort, t.minsShort)}
          </span>
          <div className="relative w-full flex items-center">
            <div
              className="w-2 h-2 rounded-full border-2"
              style={{ borderColor: 'var(--aw-accent)', backgroundColor: 'var(--aw-surface)' }}
            />
            <div
              className="flex-1 h-[2px] mx-1 relative"
              style={{ backgroundColor: 'var(--aw-border)' }}
            >
              {leg.stops > 0 && (
                <div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2"
                  style={{
                    borderColor: 'var(--aw-gold)',
                    backgroundColor: 'var(--aw-surface)',
                  }}
                />
              )}
            </div>
            <Plane
              className="w-3.5 h-3.5 rtl-flip shrink-0"
              style={{ color: 'var(--aw-accent)' }}
            />
          </div>
          <span
            className="text-[11px] font-semibold mt-1 text-center"
            style={{
              color: leg.stops === 0 ? '#10B981' : 'var(--aw-gold)',
            }}
          >
            {leg.stops === 0
              ? t.directFlight
              : `${t.oneStop}${layoverAirport ? ` · ${layoverAirport.city[language]}` : ''}`}
          </span>
        </div>

        {/* Arrival */}
        <div className="min-w-[66px] text-end">
          <div className="text-xl font-extrabold tracking-tight leading-none inline-flex items-start justify-end gap-0.5">
            <span>{leg.arrivalTime}</span>
            {leg.nextDay && (
              <span className="text-[10px] font-bold" style={{ color: 'var(--aw-gold)' }}>
                +1
              </span>
            )}
          </div>
          <div className="flex items-center justify-end gap-1 mt-1">
            <span className="text-[10px]" style={{ color: 'var(--aw-text-muted)' }}>
              {leg.toTerminal}
            </span>
            <span className="text-xs font-bold" style={{ color: 'var(--aw-accent)' }}>
              {leg.toCode}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const FlightCard: React.FC<FlightCardProps> = ({ offer, onSelect }) => {
  const { t } = useApp();
  const { outbound, inbound } = offer;

  const badgeText =
    offer.badgeKey === 'bestValue'
      ? t.badgeBestValue
      : offer.badgeKey === 'fastest'
      ? t.badgeFastest
      : offer.badgeKey === 'luxury'
      ? t.badgeLuxury
      : null;

  const cabinLabel =
    offer.cabinClass === 'first'
      ? t.firstClass
      : offer.cabinClass === 'business'
      ? t.business
      : t.economy;

  return (
    <div
      onClick={() => onSelect(offer)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSelect(offer);
      }}
      className="aw-card p-4 cursor-pointer hover:translate-y-[-2px] active:scale-[0.99] transition-all"
    >
      {/* Top Row: Airline + Badge */}
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <AirlineEmblem airline={outbound.airline} size="md" />
          <div className="min-w-0">
            <div className="font-bold text-sm truncate">{outbound.airline.name}</div>
            <div className="text-[11px] truncate" style={{ color: 'var(--aw-text-muted)' }}>
              {outbound.flightNumber} · {outbound.aircraft}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {badgeText && (
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold"
              style={{
                backgroundColor:
                  offer.badgeKey === 'luxury'
                    ? 'rgba(212, 175, 55, 0.16)'
                    : 'var(--aw-accent-soft)',
                color: offer.badgeKey === 'luxury' ? 'var(--aw-gold)' : 'var(--aw-accent)',
              }}
            >
              <Sparkles className="w-3 h-3" />
              {badgeText}
            </span>
          )}
        </div>
      </div>

      {/* Outbound Leg */}
      <LegRow leg={outbound} label={inbound ? t.outbound : undefined} />

      {/* Inbound Leg if round-trip */}
      {inbound && (
        <div
          className="mt-3 pt-3 border-t border-dashed"
          style={{ borderColor: 'var(--aw-border)' }}
        >
          <LegRow leg={inbound} label={t.inbound} />
        </div>
      )}

      {/* Baggage & Amenities Chips */}
      <div
        className="mt-3.5 pt-3 border-t flex flex-wrap items-center gap-2 text-[11px]"
        style={{ borderColor: 'var(--aw-border)', color: 'var(--aw-text-muted)' }}
      >
        <span
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-medium"
          style={{ backgroundColor: 'var(--aw-surface-muted)' }}
        >
          <Briefcase className="w-3 h-3" />
          {t.carryOn}: {offer.carryOnKg} kg
        </span>

        <span
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-medium"
          style={{ backgroundColor: 'var(--aw-surface-muted)' }}
        >
          <Luggage className="w-3 h-3" />
          {offer.checkedBagCount > 0
            ? `${t.checkedBag}: ${offer.checkedBagCount}×${offer.checkedBagKg} kg`
            : t.noCheckedBag}
        </span>

        {offer.wifiIncluded && (
          <span
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-medium"
            style={{ backgroundColor: 'var(--aw-surface-muted)' }}
          >
            <Wifi className="w-3 h-3" />
            {t.wifi}
          </span>
        )}

        {offer.mealIncluded && (
          <span
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-medium"
            style={{ backgroundColor: 'var(--aw-surface-muted)' }}
          >
            <Utensils className="w-3 h-3" />
            {t.meal}
          </span>
        )}
      </div>

      {/* Bottom Price & CTA */}
      <div className="mt-3.5 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold" style={{ color: 'var(--aw-accent)' }}>
              ${offer.totalPrice.toLocaleString()}
            </span>
            <span className="text-[11px] font-medium" style={{ color: 'var(--aw-text-muted)' }}>
              {t.totalPrice}
            </span>
          </div>
          <div className="text-[11px]" style={{ color: 'var(--aw-text-muted)' }}>
            {cabinLabel} · {offer.seatsLeft} {t.seatsLeft}
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(offer);
          }}
          className="aw-btn aw-btn-primary px-4 py-2.5 text-xs font-bold cursor-pointer"
        >
          {t.selectFlight}
        </button>
      </div>
    </div>
  );
};
