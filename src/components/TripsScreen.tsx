import React, { useState } from 'react';
import { Calendar, Plane, QrCode, Ticket, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAirportByCode } from '../data/airports';
import { AirlineEmblem } from './AirwayLogo';

export const TripsScreen: React.FC = () => {
  const { t, language, bookings, cancelBooking, setActiveTab } = useApp();
  const [filter, setFilter] = useState<'confirmed' | 'cancelled'>('confirmed');

  const visibleBookings = bookings.filter((b) => b.status === filter);

  return (
    <div className="px-4 pt-4 pb-6 space-y-4 animate-fade-up">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold tracking-tight">{t.myTripsTitle}</h1>
        <Ticket className="w-5 h-5" style={{ color: 'var(--aw-accent)' }} />
      </div>

      {/* Filter Tabs */}
      <div
        className="grid grid-cols-2 p-1 rounded-2xl"
        style={{ backgroundColor: 'var(--aw-surface-muted)' }}
      >
        {(['confirmed', 'cancelled'] as const).map((status) => {
          const active = filter === status;
          const count = bookings.filter((b) => b.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className="py-2 rounded-xl text-xs font-bold transition cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--aw-surface)' : 'transparent',
                color: active ? 'var(--aw-accent)' : 'var(--aw-text-muted)',
              }}
            >
              {status === 'confirmed' ? t.upcomingTrips : t.cancelledTrips} ({count})
            </button>
          );
        })}
      </div>

      {visibleBookings.length === 0 ? (
        <div className="aw-card p-8 text-center space-y-3 mt-4">
          <div
            className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
            style={{ backgroundColor: 'var(--aw-accent-soft)', color: 'var(--aw-accent)' }}
          >
            <Plane className="w-7 h-7 rtl-flip" />
          </div>
          <div className="font-extrabold text-base">{t.noTripsTitle}</div>
          <p className="text-xs max-w-xs mx-auto" style={{ color: 'var(--aw-text-muted)' }}>
            {t.noTripsSub}
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('search')}
            className="aw-btn aw-btn-primary px-5 py-2.5 text-xs font-extrabold cursor-pointer"
          >
            {t.findFlightsBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleBookings.map((booking) => {
            const { flight, query } = booking;
            const from = getAirportByCode(flight.outbound.fromCode);
            const to = getAirportByCode(flight.outbound.toCode);
            const cabin =
              flight.cabinClass === 'first'
                ? t.firstClass
                : flight.cabinClass === 'business'
                ? t.business
                : t.economy;

            return (
              <div key={booking.id} className="aw-card overflow-hidden">
                {/* Top Navy Header */}
                <div
                  className="p-4 text-white flex items-center justify-between"
                  style={{
                    background: `linear-gradient(135deg, ${flight.outbound.airline.primaryColor}, #0A1628)`,
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <AirlineEmblem airline={flight.outbound.airline} size="md" />
                    <div>
                      <div className="text-xs font-extrabold">{t.boardingPass}</div>
                      <div className="text-[11px] text-white/75">
                        {flight.outbound.airline.name} · {flight.outbound.flightNumber}
                      </div>
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="text-[10px] uppercase text-white/70">{t.pnrCode}</div>
                    <div className="font-mono text-sm font-extrabold tracking-widest text-amber-300">
                      {booking.pnr}
                    </div>
                  </div>
                </div>

                {/* Route Body */}
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-extrabold">{from.code}</div>
                      <div className="text-xs font-semibold" style={{ color: 'var(--aw-text-muted)' }}>
                        {from.city[language]}
                      </div>
                      <div className="text-xs font-bold mt-0.5">{flight.outbound.departureTime}</div>
                    </div>

                    <div className="flex-1 px-3 flex flex-col items-center">
                      <Plane className="w-5 h-5 rtl-flip" style={{ color: 'var(--aw-accent)' }} />
                      <div className="w-full h-[1px] my-1.5 border-b border-dashed" style={{ borderColor: 'var(--aw-border)' }} />
                      <span className="text-[11px] font-semibold flex items-center gap-1" style={{ color: 'var(--aw-text-muted)' }}>
                        <Calendar className="w-3 h-3" />
                        {query.departureDate}
                      </span>
                    </div>

                    <div className="text-end">
                      <div className="text-2xl font-extrabold">{to.code}</div>
                      <div className="text-xs font-semibold" style={{ color: 'var(--aw-text-muted)' }}>
                        {to.city[language]}
                      </div>
                      <div className="text-xs font-bold mt-0.5">{flight.outbound.arrivalTime}</div>
                    </div>
                  </div>

                  {/* Metadata Grid */}
                  <div
                    className="grid grid-cols-3 gap-2 p-3 rounded-2xl border text-xs"
                    style={{
                      backgroundColor: 'var(--aw-bg)',
                      borderColor: 'var(--aw-border)',
                    }}
                  >
                    <div>
                      <div className="text-[10px]" style={{ color: 'var(--aw-text-muted)' }}>
                        {t.passengerLabel}
                      </div>
                      <div className="font-bold truncate">{booking.passenger.fullName}</div>
                    </div>
                    <div>
                      <div className="text-[10px]" style={{ color: 'var(--aw-text-muted)' }}>
                        {t.seatLabel}
                      </div>
                      <div className="font-extrabold" style={{ color: 'var(--aw-accent)' }}>
                        {booking.seats.join(', ')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px]" style={{ color: 'var(--aw-text-muted)' }}>
                        {t.classLabel}
                      </div>
                      <div className="font-bold truncate">{cabin}</div>
                    </div>
                  </div>

                  {/* Barcode & Status Footer */}
                  <div
                    className="pt-3 border-t border-dashed flex items-center justify-between"
                    style={{ borderColor: 'var(--aw-border)' }}
                  >
                    <div className="flex items-center gap-2">
                      <QrCode className="w-8 h-8 opacity-80" />
                      <div>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            booking.status === 'confirmed'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-rose-500/15 text-rose-500'
                          }`}
                        >
                          {booking.status === 'confirmed'
                            ? t.statusConfirmed
                            : t.statusCancelled}
                        </span>
                        <div className="text-xs font-extrabold mt-0.5">
                          ${booking.finalPrice}
                        </div>
                      </div>
                    </div>

                    {booking.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => cancelBooking(booking.id)}
                        className="px-3 py-1.5 rounded-full text-xs font-bold text-rose-500 bg-rose-500/10 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {t.cancelBooking}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
