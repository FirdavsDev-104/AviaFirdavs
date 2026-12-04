import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Calendar,
  ChevronRight,
  Clock,
  Copy,
  PlaneTakeoff,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AIRLINES, getAirlineById } from '../data/airlines';
import { getAirportByCode } from '../data/airports';
import {
  POPULAR_DESTINATIONS,
  PROMO_BANNERS,
  RECOMMENDED_DESTINATIONS,
  SPECIAL_OFFERS,
} from '../data/destinations';
import { LANGUAGES } from '../i18n/translations';
import { AirlineEmblem, AirwayLogo } from './AirwayLogo';
import { AirportPickerModal, PassengerClassModal } from './SearchModals';

export const HomeScreen: React.FC = () => {
  const {
    t,
    language,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    recentSearches,
    clearRecentSearches,
    runSearchAndNavigate,
    showToast,
  } = useApp();

  const [pickerTarget, setPickerTarget] = useState<'from' | 'to' | null>(null);
  const [paxOpen, setPaxOpen] = useState(false);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? t.welcomeMorning : hour < 18 ? t.welcomeAfternoon : t.welcomeEvening;

  const fromAirport = getAirportByCode(searchQuery.fromCode);
  const toAirport = getAirportByCode(searchQuery.toCode);
  const currentLangObj = LANGUAGES.find((l) => l.code === language);

  const totalPax =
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
    setSearchQuery((prev) => ({
      ...prev,
      fromCode: prev.toCode,
      toCode: prev.fromCode,
    }));
  };

  const handleCopyPromo = (code: string) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // ignore clipboard permission errors
    }
    showToast(`${t.codeCopied} (${code})`);
  };

  const getTagLabel = (tagKey: 'popular' | 'trending' | 'luxury' | 'cultural') => {
    switch (tagKey) {
      case 'popular':
        return t.tagPopular;
      case 'trending':
        return t.tagTrending;
      case 'luxury':
        return t.tagLuxury;
      case 'cultural':
        return t.tagCultural;
    }
  };

  return (
    <div className="pb-6 animate-fade-up">
      {/* Hero Banner with AIRWAY Logo & Welcome */}
      <div className="relative overflow-hidden rounded-b-[30px] shadow-lg">
        <img
          src="/images/hero-plane.jpg"
          alt="AIRWAY"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(8,18,36,0.82) 0%, rgba(10,22,40,0.68) 52%, rgba(10,22,40,0.94) 100%)',
          }}
        />

        <div className="relative z-10 px-4 pt-4 pb-6 text-white">
          {/* Top Bar */}
          <div className="flex items-center justify-between mb-5">
            <div className="inline-flex items-center gap-2.5">
              <AirwayLogo compact />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-extrabold tracking-wider text-white">AIRWAY</span>
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--aw-gold)' }}
                  />
                </div>
                <div className="text-[10px] text-white/70 tracking-wide">{t.tagline}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="px-3 py-1.5 rounded-full text-xs font-bold bg-white/15 backdrop-blur-md border border-white/20 text-white flex items-center gap-1.5 cursor-pointer hover:bg-white/25 transition"
            >
              <span>{currentLangObj?.flag}</span>
              <span>{language.toUpperCase()}</span>
            </button>
          </div>

          {/* Welcome Message */}
          <div className="mb-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 backdrop-blur-sm text-[11px] font-semibold text-amber-300 mb-2">
              <Sparkles className="w-3 h-3" />
              <span>{greeting}</span>
            </div>
            <h1 className="text-[22px] font-extrabold leading-tight tracking-tight">
              {t.heroTitle}
            </h1>
            <p className="text-xs text-white/75 mt-1 leading-relaxed">{t.heroSubtitle}</p>
          </div>

          {/* Embedded Quick Flight Search Card */}
          <div
            className="aw-card p-3.5 text-start"
            style={{
              backgroundColor: 'var(--aw-surface)',
              color: 'var(--aw-text)',
            }}
          >
            {/* Trip Type Pills */}
            <div
              className="inline-flex p-1 rounded-full mb-3"
              style={{ backgroundColor: 'var(--aw-surface-muted)' }}
            >
              {(['round-trip', 'one-way'] as const).map((type) => {
                const active = searchQuery.tripType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSearchQuery((p) => ({ ...p, tripType: type }))}
                    className="px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--aw-accent)' : 'transparent',
                      color: active ? '#FFFFFF' : 'var(--aw-text-muted)',
                    }}
                  >
                    {type === 'round-trip' ? t.roundTrip : t.oneWay}
                  </button>
                );
              })}
            </div>

            {/* From / To with Swap */}
            <div className="relative space-y-2">
              <button
                type="button"
                onClick={() => setPickerTarget('from')}
                className="w-full p-2.5 rounded-2xl border flex items-center justify-between text-start cursor-pointer"
                style={{
                  backgroundColor: 'var(--aw-bg)',
                  borderColor: 'var(--aw-border)',
                }}
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--aw-text-muted)' }}>
                    {t.fromLabel}
                  </div>
                  <div className="font-extrabold text-sm truncate">
                    {fromAirport.city[language]}{' '}
                    <span style={{ color: 'var(--aw-accent)' }}>({fromAirport.code})</span>
                  </div>
                </div>
                <PlaneTakeoff className="w-4 h-4 shrink-0 rtl-flip" style={{ color: 'var(--aw-accent)' }} />
              </button>

              {/* Floating Swap Button */}
              <button
                type="button"
                onClick={handleSwap}
                aria-label={t.swapCities}
                className="absolute end-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full border shadow-md flex items-center justify-center cursor-pointer transition-transform active:rotate-180"
                style={{
                  backgroundColor: 'var(--aw-surface)',
                  borderColor: 'var(--aw-border)',
                  color: 'var(--aw-accent)',
                }}
              >
                <ArrowLeftRight className="w-3.5 h-3.5 rotate-90" />
              </button>

              <button
                type="button"
                onClick={() => setPickerTarget('to')}
                className="w-full p-2.5 rounded-2xl border flex items-center justify-between text-start cursor-pointer"
                style={{
                  backgroundColor: 'var(--aw-bg)',
                  borderColor: 'var(--aw-border)',
                }}
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--aw-text-muted)' }}>
                    {t.toLabel}
                  </div>
                  <div className="font-extrabold text-sm truncate">
                    {toAirport.city[language]}{' '}
                    <span style={{ color: 'var(--aw-accent)' }}>({toAirport.code})</span>
                  </div>
                </div>
              </button>
            </div>

            {/* Date + Pax Row */}
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div
                className="p-2.5 rounded-2xl border"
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
                  className="w-full bg-transparent text-xs font-bold outline-none mt-0.5"
                  style={{ color: 'var(--aw-text)' }}
                />
              </div>

              <button
                type="button"
                onClick={() => setPaxOpen(true)}
                className="p-2.5 rounded-2xl border text-start cursor-pointer"
                style={{
                  backgroundColor: 'var(--aw-bg)',
                  borderColor: 'var(--aw-border)',
                }}
              >
                <div
                  className="text-[10px] font-bold uppercase flex items-center gap-1"
                  style={{ color: 'var(--aw-text-muted)' }}
                >
                  <Users className="w-3 h-3" />
                  {t.passengersLabel}
                </div>
                <div className="text-xs font-bold truncate mt-0.5">
                  {totalPax} · {cabinLabel}
                </div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => runSearchAndNavigate({}, true)}
              className="aw-btn aw-btn-primary w-full py-3 mt-3 text-sm font-extrabold cursor-pointer"
            >
              {t.quickSearchCta}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="px-4 mt-6 space-y-7">
        {/* Discount Banners */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold">{t.discountBanners}</h2>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
            {PROMO_BANNERS.map((banner) => (
              <div
                key={banner.id}
                className="snap-start shrink-0 w-[86%] relative h-38 rounded-[22px] overflow-hidden shadow-md border"
                style={{ borderColor: 'var(--aw-border)' }}
              >
                <img
                  src={banner.image}
                  alt={t[banner.titleKey]}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(8,18,36,0.92) 0%, rgba(8,18,36,0.68) 65%, rgba(8,18,36,0.35) 100%)',
                  }}
                />
                <div className="relative z-10 h-full p-4 flex flex-col justify-between text-white">
                  <div>
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold text-slate-950 mb-1.5"
                      style={{ backgroundColor: 'var(--aw-gold)' }}
                    >
                      <Tag className="w-2.5 h-2.5" />
                      {banner.discountPercent}% {t.offBadge}
                    </span>
                    <h3 className="text-sm font-extrabold leading-snug">{t[banner.titleKey]}</h3>
                    <p className="text-[11px] text-white/80 line-clamp-2 mt-0.5">
                      {t[banner.subtitleKey]}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-sm text-xs font-mono font-bold tracking-wider">
                      {banner.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyPromo(banner.code)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-slate-900 text-[11px] font-bold cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      {t.applyCode}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Popular Destinations */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold">{t.popularDestinations}</h2>
            <button
              type="button"
              onClick={() => setActiveTab('search')}
              className="text-xs font-bold inline-flex items-center gap-0.5 cursor-pointer"
              style={{ color: 'var(--aw-accent)' }}
            >
              {t.seeAll}
              <ChevronRight className="w-3.5 h-3.5 rtl-flip" />
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
            {POPULAR_DESTINATIONS.map((dest) => {
              const airport = getAirportByCode(dest.airportCode);
              return (
                <div
                  key={dest.id}
                  onClick={() =>
                    runSearchAndNavigate({
                      fromCode: dest.airportCode === 'TAS' ? 'IST' : 'TAS',
                      toCode: dest.airportCode,
                    })
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      runSearchAndNavigate({
                        fromCode: dest.airportCode === 'TAS' ? 'IST' : 'TAS',
                        toCode: dest.airportCode,
                      });
                    }
                  }}
                  className="snap-start shrink-0 w-44 aw-card overflow-hidden cursor-pointer group"
                >
                  <div className="relative h-28 overflow-hidden">
                    <img
                      src={dest.image}
                      alt={airport.city[language]}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {dest.discountPercent && (
                      <span className="absolute top-2 start-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-600 text-white">
                        -{dest.discountPercent}%
                      </span>
                    )}
                    <span className="absolute bottom-2 end-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/55 text-white backdrop-blur-xs flex items-center gap-1">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      {dest.rating}
                    </span>
                  </div>
                  <div className="p-3">
                    <div className="font-extrabold text-sm truncate">
                      {airport.city[language]}
                    </div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--aw-text-muted)' }}>
                      {airport.country[language]} · {dest.flightHours}
                      {t.hoursShort} {t.flightTimeShort}
                    </div>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="text-[10px]" style={{ color: 'var(--aw-text-muted)' }}>
                        {t.fromPrice}
                      </span>
                      <span className="text-sm font-extrabold" style={{ color: 'var(--aw-accent)' }}>
                        ${dest.priceFrom}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recently Searched Flights */}
        {recentSearches.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-extrabold">{t.recentlySearched}</h2>
              <button
                type="button"
                onClick={clearRecentSearches}
                className="text-xs font-semibold inline-flex items-center gap-1 opacity-75 hover:opacity-100 cursor-pointer"
                style={{ color: 'var(--aw-text-muted)' }}
              >
                <Trash2 className="w-3 h-3" />
                {t.clearHistory}
              </button>
            </div>
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {recentSearches.map((item) => {
                const from = getAirportByCode(item.fromCode);
                const to = getAirportByCode(item.toCode);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => runSearchAndNavigate(item, true)}
                    className="aw-card shrink-0 px-3.5 py-2.5 text-start cursor-pointer min-w-[185px]"
                  >
                    <div className="flex items-center gap-1.5 font-extrabold text-xs">
                      <span>{from.code}</span>
                      <span style={{ color: 'var(--aw-accent)' }}>→</span>
                      <span>{to.code}</span>
                    </div>
                    <div
                      className="text-[11px] truncate mt-0.5"
                      style={{ color: 'var(--aw-text-muted)' }}
                    >
                      {from.city[language]} → {to.city[language]}
                    </div>
                    <div
                      className="flex items-center gap-1 text-[10px] mt-1.5 font-medium"
                      style={{ color: 'var(--aw-text-muted)' }}
                    >
                      <Clock className="w-3 h-3" />
                      <span>{item.departureDate}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Special Flight Offers */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold">{t.specialOffers}</h2>
          </div>
          <div className="space-y-3">
            {SPECIAL_OFFERS.map((offer) => {
              const from = getAirportByCode(offer.fromCode);
              const to = getAirportByCode(offer.toCode);
              const airline = getAirlineById(offer.airlineId);
              const cabin =
                offer.cabinClass === 'business'
                  ? t.business
                  : offer.cabinClass === 'first'
                  ? t.firstClass
                  : t.economy;

              return (
                <div
                  key={offer.id}
                  onClick={() =>
                    runSearchAndNavigate({
                      fromCode: offer.fromCode,
                      toCode: offer.toCode,
                      cabinClass: offer.cabinClass,
                      preferredAirlineId: offer.airlineId,
                    })
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      runSearchAndNavigate({
                        fromCode: offer.fromCode,
                        toCode: offer.toCode,
                        cabinClass: offer.cabinClass,
                        preferredAirlineId: offer.airlineId,
                      });
                    }
                  }}
                  className="aw-card p-3 flex items-center gap-3 cursor-pointer"
                >
                  <div className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0">
                    <img
                      src={offer.image}
                      alt={to.city[language]}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-extrabold">
                      -{offer.discountPercent}%
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <AirlineEmblem airline={airline} size="sm" />
                      <span className="text-[11px] font-bold truncate" style={{ color: 'var(--aw-text-muted)' }}>
                        {airline.name}
                      </span>
                    </div>
                    <div className="font-extrabold text-sm mt-1 truncate">
                      {from.city[language]} ({from.code}) → {to.city[language]} ({to.code})
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                        style={{
                          backgroundColor: 'var(--aw-accent-soft)',
                          color: 'var(--aw-accent)',
                        }}
                      >
                        {cabin}
                      </span>
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className="text-xs line-through opacity-55"
                          style={{ color: 'var(--aw-text-muted)' }}
                        >
                          ${offer.originalPrice}
                        </span>
                        <span className="text-base font-extrabold" style={{ color: 'var(--aw-accent)' }}>
                          ${offer.discountedPrice}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recommended Destinations */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold">{t.recommendedDestinations}</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {RECOMMENDED_DESTINATIONS.map((dest) => {
              const airport = getAirportByCode(dest.airportCode);
              return (
                <div
                  key={dest.id}
                  onClick={() =>
                    runSearchAndNavigate({
                      fromCode: dest.airportCode === 'TAS' ? 'DXB' : 'TAS',
                      toCode: dest.airportCode,
                    })
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      runSearchAndNavigate({
                        fromCode: dest.airportCode === 'TAS' ? 'DXB' : 'TAS',
                        toCode: dest.airportCode,
                      });
                    }
                  }}
                  className="aw-card overflow-hidden cursor-pointer"
                >
                  <div className="relative h-28">
                    <img
                      src={dest.image}
                      alt={airport.city[language]}
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, transparent 35%, rgba(8,18,36,0.85) 100%)',
                      }}
                    />
                    <span className="absolute top-2 start-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/90 text-slate-900">
                      {getTagLabel(dest.tagKey)}
                    </span>
                    <div className="absolute bottom-2 start-2.5 end-2.5 text-white">
                      <div className="font-extrabold text-sm leading-tight truncate">
                        {airport.city[language]}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-white/85">
                        <span className="truncate">{airport.country[language]}</span>
                        <span className="font-bold text-amber-300">${dest.priceFrom}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Popular Airlines */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold">{t.popularAirlines}</h2>
          </div>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {AIRLINES.map((airline) => (
              <button
                key={airline.id}
                type="button"
                onClick={() =>
                  runSearchAndNavigate({ preferredAirlineId: airline.id }, true)
                }
                className="aw-card shrink-0 p-3 w-36 text-start cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <AirlineEmblem airline={airline} size="md" />
                  <span className="text-[11px] font-bold inline-flex items-center gap-0.5">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {airline.rating}
                  </span>
                </div>
                <div className="font-bold text-xs truncate">{airline.name}</div>
                <div className="text-[10px] truncate mt-0.5" style={{ color: 'var(--aw-text-muted)' }}>
                  {airline.aircraft}
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Airport Picker Sheet */}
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

      {/* Passenger & Cabin Sheet */}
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
