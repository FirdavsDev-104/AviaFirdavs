import React, { useMemo, useState } from 'react';
import { Check, MapPin, Minus, Plus, Search, ShieldCheck, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AIRPORTS } from '../data/airports';
import { Airport, CabinClass, PassengerCounts } from '../types';

interface AirportPickerModalProps {
  open: boolean;
  title: string;
  selectedCode: string;
  excludeCode?: string;
  onSelect: (airport: Airport) => void;
  onClose: () => void;
}

export const AirportPickerModal: React.FC<AirportPickerModalProps> = ({
  open,
  title,
  selectedCode,
  excludeCode,
  onSelect,
  onClose,
}) => {
  const { t, language } = useApp();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AIRPORTS.filter((a) => {
      if (!q) return true;
      return (
        a.code.toLowerCase().includes(q) ||
        a.city[language].toLowerCase().includes(q) ||
        a.city.en.toLowerCase().includes(q) ||
        a.country[language].toLowerCase().includes(q) ||
        a.airportName[language].toLowerCase().includes(q)
      );
    });
  }, [query, language]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs">
      <div
        className="w-full max-w-[440px] max-h-[86dvh] flex flex-col rounded-t-3xl sm:rounded-3xl overflow-hidden animate-sheet-up border"
        style={{
          backgroundColor: 'var(--aw-surface)',
          borderColor: 'var(--aw-border)',
          color: 'var(--aw-text)',
        }}
      >
        {/* Header */}
        <div
          className="px-5 pt-4 pb-3 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--aw-border)' }}
        >
          <h3 className="text-base font-extrabold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--aw-surface-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 pb-2">
          <div
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border"
            style={{
              backgroundColor: 'var(--aw-bg)',
              borderColor: 'var(--aw-border)',
            }}
          >
            <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--aw-accent)' }} />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchAirportPlaceholder}
              className="w-full bg-transparent text-sm outline-none"
              style={{ color: 'var(--aw-text)' }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs opacity-60 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-4 pb-5 space-y-2">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm" style={{ color: 'var(--aw-text-muted)' }}>
              {t.noAirportsFound}
            </div>
          ) : (
            filtered.map((airport) => {
              const isSelected = airport.code === selectedCode;
              const isExcluded = airport.code === excludeCode;
              return (
                <button
                  key={airport.code}
                  type="button"
                  disabled={isExcluded}
                  onClick={() => {
                    onSelect(airport);
                    setQuery('');
                    onClose();
                  }}
                  className={`w-full text-start p-3 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                    isExcluded ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:translate-x-0.5'
                  }`}
                  style={{
                    backgroundColor: isSelected ? 'var(--aw-accent-soft)' : 'var(--aw-bg)',
                    borderColor: isSelected ? 'var(--aw-accent)' : 'var(--aw-border)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-extrabold text-xs"
                      style={{
                        backgroundColor: isSelected ? 'var(--aw-accent)' : 'var(--aw-surface)',
                        color: isSelected ? '#FFFFFF' : 'var(--aw-accent)',
                      }}
                    >
                      {airport.code}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate">
                        {airport.city[language]}, {airport.country[language]}
                      </div>
                      <div
                        className="text-xs truncate flex items-center gap-1"
                        style={{ color: 'var(--aw-text-muted)' }}
                      >
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{airport.airportName[language]}</span>
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--aw-accent)' }} />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

interface PassengerClassModalProps {
  open: boolean;
  passengers: PassengerCounts;
  cabinClass: CabinClass;
  onApply: (passengers: PassengerCounts, cabinClass: CabinClass) => void;
  onClose: () => void;
}

export const PassengerClassModal: React.FC<PassengerClassModalProps> = ({
  open,
  passengers,
  cabinClass,
  onApply,
  onClose,
}) => {
  const { t, showToast } = useApp();
  const [draftPax, setDraftPax] = useState<PassengerCounts>(passengers);
  const [draftCabin, setDraftCabin] = useState<CabinClass>(cabinClass);

  React.useEffect(() => {
    if (open) {
      setDraftPax(passengers);
      setDraftCabin(cabinClass);
    }
  }, [open, passengers, cabinClass]);

  if (!open) return null;

  const updateCount = (key: keyof PassengerCounts, delta: number) => {
    setDraftPax((prev) => {
      const next = { ...prev };
      if (key === 'adults') {
        const val = Math.max(1, Math.min(9, prev.adults + delta));
        next.adults = val;
        if (next.infants > val) {
          next.infants = val;
        }
      } else if (key === 'children') {
        next.children = Math.max(0, Math.min(8, prev.children + delta));
      } else {
        const val = prev.infants + delta;
        if (val > prev.adults) {
          showToast(t.infantLimitError);
          return prev;
        }
        next.infants = Math.max(0, val);
      }
      return next;
    });
  };

  const cabinOptions: { id: CabinClass; label: string; badge: string }[] = [
    { id: 'economy', label: t.economy, badge: '1×' },
    { id: 'business', label: t.business, badge: 'VIP' },
    { id: 'first', label: t.firstClass, badge: 'LUX' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs">
      <div
        className="w-full max-w-[440px] rounded-t-3xl sm:rounded-3xl overflow-hidden animate-sheet-up border"
        style={{
          backgroundColor: 'var(--aw-surface)',
          borderColor: 'var(--aw-border)',
          color: 'var(--aw-text)',
        }}
      >
        {/* Header */}
        <div
          className="px-5 pt-4 pb-3 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--aw-border)' }}
        >
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" style={{ color: 'var(--aw-accent)' }} />
            <h3 className="text-base font-extrabold">{t.passengersAndClass}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--aw-surface-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Passengers */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--aw-text-muted)' }}>
              {t.passengersLabel}
            </div>

            {(
              [
                { key: 'adults', title: t.adults, sub: t.adultsAge, min: 1 },
                { key: 'children', title: t.children, sub: t.childrenAge, min: 0 },
                { key: 'infants', title: t.infants, sub: t.infantsAge, min: 0 },
              ] as const
            ).map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between p-3 rounded-2xl border"
                style={{
                  backgroundColor: 'var(--aw-bg)',
                  borderColor: 'var(--aw-border)',
                }}
              >
                <div>
                  <div className="font-bold text-sm">{row.title}</div>
                  <div className="text-xs" style={{ color: 'var(--aw-text-muted)' }}>
                    {row.sub}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={draftPax[row.key] <= row.min}
                    onClick={() => updateCount(row.key, -1)}
                    className="w-8 h-8 rounded-full flex items-center justify-center border disabled:opacity-35 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--aw-surface)',
                      borderColor: 'var(--aw-border)',
                    }}
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-5 text-center font-extrabold text-sm">
                    {draftPax[row.key]}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCount(row.key, 1)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white cursor-pointer"
                    style={{ backgroundColor: 'var(--aw-accent)' }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Cabin Class */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--aw-text-muted)' }}>
              {t.cabinClassLabel}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {cabinOptions.map((c) => {
                const active = draftCabin === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setDraftCabin(c.id)}
                    className="p-3 rounded-2xl border text-center transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--aw-accent-soft)' : 'var(--aw-bg)',
                      borderColor: active ? 'var(--aw-accent)' : 'var(--aw-border)',
                      color: active ? 'var(--aw-accent)' : 'var(--aw-text)',
                    }}
                  >
                    <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase mb-1 opacity-80">
                      <ShieldCheck className="w-3 h-3" />
                      {c.badge}
                    </div>
                    <div className="text-xs font-bold leading-tight">{c.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onApply(draftPax, draftCabin);
              onClose();
            }}
            className="aw-btn aw-btn-primary w-full py-3.5 text-sm font-bold cursor-pointer"
          >
            {t.done}
          </button>
        </div>
      </div>
    </div>
  );
};
