import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Filter,
  PlaneLanding,
  PlaneTakeoff,
  Search,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AIRLINES } from '../data/airlines';
import { getAirportByCode } from '../data/airports';
import { FlightOffer } from '../types';
import { generateFlightsForQuery } from '../utils/flightGenerator';
import { FlightCard } from './FlightCard';
import { AirportPickerModal, PassengerClassModal } from './SearchModals';

interface FlightSearchScreenProps {
  onSelectOffer: (offer: FlightOffer) => void;
}

type SortMode = 'cheapest' | 'fastest' | 'earliest';

export const FlightSearchScreen: React.FC<FlightSearchScreenProps> = ({ onSelectOffer }) => {
  const {
    t,
    language,
    searchQuery,
    setSearchQuery,
    hasSearched,
    setHasSearched,
    addRecentSearch,
    showToast,
  } = useApp();

  const [formExpanded, setFormExpanded] = useState(!hasSearched);
  const [pickerTarget, setPickerTarget] = useState<'from' | 'to' | null>(null);
  const [paxOpen, setPaxOpen] = useState(false);
  const [swapSpin, setSwapSpin] = useState(false);

  const [sortBy, setSortBy] = useState<SortMode>('cheapest');
  const [directOnly, setDirectOnly] = useState(false);

  const fromAirport = getAirportByCode(searchQuery.fromCode);
  const toAirport = getAirportByCode(searchQuery.toCode);

  const totalPassengers =
    searchQuery.passengers.adults +
    searchQuery.passengers.children +
    searchQuery.passengers.infants;

  const cabinLabel =
    searchQuery.cabinClass === 'first'
      ? t.firstClass
      : searchQuery.cabinClass === 'business'
      ? t.business
      : t.economy;

  const handleSwap = () => {
    setSwapSpin((s) => !s);
    setSearchQuery((p) => ({
      ...p,
      fromCode: p.toCode,
      toCode: p.fromCode,
    }));
  };

  const handleRunSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchQuery.fromCode === searchQuery.toCode) {
      showToast(t.sameCityError);
      return;
    }
    if (
      searchQuery.tripType === 'round-trip' &&
      searchQuery.returnDate < searchQuery.departureDate
    ) {
      showToast(t.invalidDatesError);
      return;
    }
    if (searchQuery.passengers.infants > searchQuery.passengers.adults) {
      showToast(t.infantLimitError);
      return;
    }
    addRecentSearch(searchQuery);
    setHasSearched(true);
    setFormExpanded(false);
  };

  const rawOffers = useMemo(
    () => generateFlightsForQuery(searchQuery),
    [searchQuery]
  );

  const filteredOffers = useMemo(() => {
    let list = [...rawOffers];
    if (directOnly) {
      list = list.filter((o) => o.outbound.stops === 0);
    }
    if (searchQuery.preferredAirlineId) {
      list = list.filter((o) => o.outbound.airline.id === searchQuery.preferredAirlineId);
    }
    list.sort((a, b) => {
      if (sortBy === 'cheapest') return a.totalPrice - b.totalPrice;
      if (sortBy === 'fastest')
        return a.outbound.durationMinutes - b.outbound.durationMinutes;
      return a.outbound.departureTime.localeCompare(b.outbound.departureTime);
    });
    return list;
  }, [rawOffers, directOnly, searchQuery.preferredAirlineId, sortBy]);

  return (
    <div className="px-4 pt-4 pb-6 space-y-4 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">{t.searchFlightsTitle}</h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--aw-text-muted)' }}>
            {fromAirport.city[language]} ({fromAirport.code}) → {toAirport.city[language]} (
            {toAirport.code})
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormExpanded((v) => !v)}
          className="px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: 'var(--aw-surface)',
            borderColor: 'var(--aw-border)',
            color: 'var(--aw-accent)',
          }}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{t.modifySearch}</span>
          {formExpanded ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Collapsible Full Search Form */}
      {formExpanded && (
        <form onSubmit={handleRunSearch} className="aw-card p-4 space-y-3 animate-sheet-up">
          {/* Trip Type */}
          <div
            className="grid grid-cols-2 p-1 rounded-2xl"
            style={{ backgroundColor: 'var(--aw-surface-muted)' }}
          >
            {(['round-trip', 'one-way'] as const).map((type) => {
              const active = searchQuery.tripType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSearchQuery((p) => ({ ...p, tripType: type }))}
                  className="py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--aw-surface)' : 'transparent',
                    color: active ? 'var(--aw-accent)' : 'var(--aw-text-muted)',
                    boxShadow: active ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  }}
                >
                  {type === 'round-trip' ? t.roundTrip : t.oneWay}
                </button>
              );
            })}
          </div>

          {/* From & To with Swap Button */}
          <div className="relative space-y-2.5">
            <button
              type="button"
              onClick={() => setPickerTarget('from')}
              className="w-full p-3 rounded-2xl border flex items-center gap-3 text-start cursor-pointer"
              style={{
                backgroundColor: 'var(--aw-bg)',
                borderColor: 'var(--aw-border)',
              }}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--aw-accent-soft)', color: 'var(--aw-accent)' }}
              >
                <PlaneTakeoff className="w-4 h-4 rtl-flip" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--aw-text-muted)' }}>
                  {t.fromLabel}
                </div>
                <div className="font-extrabold text-sm truncate">
                  {fromAirport.city[language]} ({fromAirport.code})
                </div>
                <div className="text-[11px] truncate" style={{ color: 'var(--aw-text-muted)' }}>
                  {fromAirport.airportName[language]}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={handleSwap}
              aria-label={t.swapCities}
              className="absolute end-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full border shadow-md flex items-center justify-center cursor-pointer transition-transform duration-300"
              style={{
                backgroundColor: 'var(--aw-surface)',
                borderColor: 'var(--aw-border)',
                color: 'var(--aw-accent)',
                transform: `translateY(-50%) rotate(${swapSpin ? 180 : 0}deg)`,
              }}
            >
              <ArrowLeftRight className="w-4 h-4 rotate-90" />
            </button>

            <button
              type="button"
              onClick={() => setPickerTarget('to')}
              className="w-full p-3 rounded-2xl border flex items-center gap-3 text-start cursor-pointer"
              style={{
                backgroundColor: 'var(--aw-bg)',
                borderColor: 'var(--aw-border)',
              }}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--aw-accent-soft)', color: 'var(--aw-accent)' }}
              >
                <PlaneLanding className="w-4 h-4 rtl-flip" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--aw-text-muted)' }}>
                  {t.toLabel}
                </div>
                <div className="font-extrabold text-sm truncate">
                  {toAirport.city[language]} ({toAirport.code})
                </div>
                <div className="text-[11px] truncate" style={{ color: 'var(--aw-text-muted)' }}>
                  {toAirport.airportName[language]}
                </div>
              </div>
            </button>
          </div>

          {/* Dates */}
          <div
            className={`grid gap-2.5 ${
              searchQuery.tripType === 'round-trip' ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            <div
              className="p-3 rounded-2xl border"
              style={{
                backgroundColor: 'var(--aw-bg)',
                borderColor: 'var(--aw-border)',
              }}
            >
              <div
                className="text-[10px] font-bold uppercase flex items-center gap-1"
                style={{ color: 'var(--aw-text-muted)' }}
              >
                <Calendar className="w-3 h-3" />
                {t.departureDate}
              </div>
              <input
                type="date"
                value={searchQuery.departureDate}
                onChange={(e) =>
                  setSearchQuery((p) => ({
                    ...p,
                    departureDate: e.target.value,
                    returnDate:
                      p.returnDate < e.target.value ? e.target.value : p.returnDate,
                  }))
                }
                className="w-full bg-transparent text-xs font-extrabold outline-none mt-1"
                style={{ color: 'var(--aw-text)' }}
              />
            </div>

            {searchQuery.tripType === 'round-trip' && (
              <div
                className="p-3 rounded-2xl border"
                style={{
                  backgroundColor: 'var(--aw-bg)',
                  borderColor: 'var(--aw-border)',
                }}
              >
                <div
                  className="text-[10px] font-bold uppercase flex items-center gap-1"
                  style={{ color: 'var(--aw-text-muted)' }}
                >
                  <Calendar className="w-3 h-3" />
                  {t.returnDate}
                </div>
                <input
                  type="date"
                  min={searchQuery.departureDate}
                  value={searchQuery.returnDate}
                  onChange={(e) =>
                    setSearchQuery((p) => ({ ...p, returnDate: e.target.value }))
                  }
                  className="w-full bg-transparent text-xs font-extrabold outline-none mt-1"
                  style={{ color: 'var(--aw-text)' }}
                />
              </div>
            )}
          </div>

          {/* Passengers & Cabin */}
          <button
            type="button"
            onClick={() => setPaxOpen(true)}
            className="w-full p-3 rounded-2xl border flex items-center justify-between text-start cursor-pointer"
            style={{
              backgroundColor: 'var(--aw-bg)',
              borderColor: 'var(--aw-border)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--aw-accent-soft)', color: 'var(--aw-accent)' }}
              >
                <Users className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--aw-text-muted)' }}>
                  {t.passengersAndClass}
                </div>
                <div className="text-xs font-extrabold truncate">
                  {totalPassengers}{' '}
                  {totalPassengers === 1 ? t.passengerShort : t.passengersPlural} · {cabinLabel}
                </div>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 opacity-50" />
          </button>

          <button
            type="submit"
            className="aw-btn aw-btn-primary w-full py-3.5 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>{t.searchButton}</span>
          </button>
        </form>
      )}

      {/* Results Header + Sort / Filter Bar */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold" style={{ color: 'var(--aw-text-muted)' }}>
            {t.availableFlights}:{' '}
            <span style={{ color: 'var(--aw-text)' }}>
              {filteredOffers.length} {t.flightsFound}
            </span>
          </div>
          <div className="text-[11px] font-semibold" style={{ color: 'var(--aw-accent)' }}>
            {searchQuery.departureDate}
            {searchQuery.tripType === 'round-trip' ? ` · ${searchQuery.returnDate}` : ''}
          </div>
        </div>

        {/* Sort & Direct Filter Chips */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {(
            [
              { id: 'cheapest', label: t.sortCheapest },
              { id: 'fastest', label: t.sortFastest },
              { id: 'earliest', label: t.sortEarliest },
            ] as const
          ).map((s) => {
            const active = sortBy === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortBy(s.id)}
                className="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--aw-accent)' : 'var(--aw-surface)',
                  borderColor: active ? 'var(--aw-accent)' : 'var(--aw-border)',
                  color: active ? '#FFFFFF' : 'var(--aw-text)',
                }}
              >
                {s.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setDirectOnly((d) => !d)}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1 transition cursor-pointer"
            style={{
              backgroundColor: directOnly ? 'var(--aw-accent-soft)' : 'var(--aw-surface)',
              borderColor: directOnly ? 'var(--aw-accent)' : 'var(--aw-border)',
              color: directOnly ? 'var(--aw-accent)' : 'var(--aw-text)',
            }}
          >
            <Filter className="w-3 h-3" />
            {t.directOnly}
          </button>
        </div>

        {/* Airline Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSearchQuery((p) => ({ ...p, preferredAirlineId: undefined }))}
            className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer"
            style={{
              backgroundColor: !searchQuery.preferredAirlineId
                ? 'var(--aw-navy)'
                : 'var(--aw-surface)',
              borderColor: 'var(--aw-border)',
              color: !searchQuery.preferredAirlineId ? '#FFFFFF' : 'var(--aw-text-muted)',
            }}
          >
            {t.allAirlines}
          </button>
          {AIRLINES.map((airline) => {
            const active = searchQuery.preferredAirlineId === airline.id;
            return (
              <button
                key={airline.id}
                type="button"
                onClick={() =>
                  setSearchQuery((p) => ({
                    ...p,
                    preferredAirlineId: active ? undefined : airline.id,
                  }))
                }
                className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer"
                style={{
                  backgroundColor: active ? airline.primaryColor : 'var(--aw-surface)',
                  borderColor: active ? airline.primaryColor : 'var(--aw-border)',
                  color: active ? '#FFFFFF' : 'var(--aw-text-muted)',
                }}
              >
                {airline.code} · {airline.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results List */}
      {filteredOffers.length === 0 ? (
        <div className="aw-card p-8 text-center space-y-3">
          <div className="text-sm font-bold">{t.noFlightsFound}</div>
          <button
            type="button"
            onClick={() => {
              setDirectOnly(false);
              setSearchQuery((p) => ({ ...p, preferredAirlineId: undefined }));
            }}
            className="aw-btn aw-btn-primary px-4 py-2 text-xs font-bold cursor-pointer"
          >
            {t.resetFilters}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOffers.map((offer) => (
            <FlightCard key={offer.id} offer={offer} onSelect={onSelectOffer} />
          ))}
        </div>
      )}

      {/* Modals */}
      <AirportPickerModal
        open={pickerTarget !== null}
        title={pickerTarget === 'from' ? t.fromLabel : t.toLabel}
        selectedCode={pickerTarget === 'from' ? searchQuery.fromCode : searchQuery.toCode}
        excludeCode={pickerTarget === 'from' ? searchQuery.toCode : searchQuery.fromCode}
        onSelect={(airport) => {
          if (pickerTarget === 'from') {
            setSearchQuery((p) => ({ ...p, fromCode: airport.code }));
          } else if (pickerTarget === 'to') {
            setSearchQuery((p) => ({ ...p, toCode: airport.code }));
          }
        }}
        onClose={() => setPickerTarget(null)}
      />

      <PassengerClassModal
        open={paxOpen}
        passengers={searchQuery.passengers}
        cabinClass={searchQuery.cabinClass}
        onApply={(passengers, cabinClass) =>
          setSearchQuery((p) => ({ ...p, passengers, cabinClass }))
        }
        onClose={() => setPaxOpen(false)}
      />
    </div>
  );
};
