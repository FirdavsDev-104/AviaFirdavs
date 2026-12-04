import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Luggage,
  Plane,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAirportByCode } from '../data/airports';
import {
  buildOrderNotificationPayload,
  resolvePaymentMethodLabel,
  sendOrderNotification,
} from '../services/orderNotification';
import {
  BookingRecord,
  FlightOffer,
  PassengerDetails,
  PaymentMethodType,
} from '../types';
import { formatDuration } from '../utils/flightGenerator';
import { AirlineEmblem } from './AirwayLogo';

interface BookingModalProps {
  offer: FlightOffer | null;
  onClose: () => void;
  onBookingCompleted: () => void;
}

const SEAT_ROWS = [1, 2, 3, 4, 5, 6, 7, 8];
const SEAT_COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
const OCCUPIED_SEATS = new Set(['1B', '2D', '2E', '3C', '4A', '5F', '6B', '7E']);

export const BookingModal: React.FC<BookingModalProps> = ({
  offer,
  onClose,
  onBookingCompleted,
}) => {
  const { t, language, searchQuery, addBooking, showToast } = useApp();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const requiredSeats = Math.max(
    1,
    searchQuery.passengers.adults + searchQuery.passengers.children
  );

  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passenger, setPassenger] = useState<PassengerDetails>({
    fullName: '',
    passportNumber: '',
    dateOfBirth: '1995-05-18',
    email: '',
    phone: '',
    deliveryAddress: '',
  });

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; percent: number } | null>(
    null
  );
  const [paymentMethodType, setPaymentMethodType] = useState<PaymentMethodType>('card');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8910');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('418');
  const [confirmedPnr, setConfirmedPnr] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notificationStatus, setNotificationStatus] = useState<'idle' | 'sent' | 'error'>(
    'idle'
  );

  React.useEffect(() => {
    if (offer) {
      setStep(1);
      setSelectedSeats([]);
      setAppliedPromo(null);
      setPromoInput('');
      setPaymentMethodType('card');
      setIsSubmitting(false);
      setNotificationStatus('idle');
    }
  }, [offer]);

  const fareBreakdown = useMemo(() => {
    if (!offer) return { base: 0, taxes: 0, discount: 0, final: 0 };
    const taxes = Math.round(offer.totalPrice * 0.14);
    const base = offer.totalPrice - taxes;
    const discount = appliedPromo
      ? Math.round((offer.totalPrice * appliedPromo.percent) / 100)
      : 0;
    return {
      base,
      taxes,
      discount,
      final: Math.max(50, offer.totalPrice - discount),
    };
  }, [offer, appliedPromo]);

  if (!offer) return null;

  const fromAirport = getAirportByCode(offer.outbound.fromCode);
  const toAirport = getAirportByCode(offer.outbound.toCode);

  const toggleSeat = (seatId: string) => {
    if (OCCUPIED_SEATS.has(seatId)) return;
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((s) => s !== seatId);
      }
      if (prev.length >= requiredSeats) {
        return [...prev.slice(1), seatId];
      }
      return [...prev, seatId];
    });
  };

  const handleApplyPromo = () => {
    const clean = promoInput.trim().toUpperCase();
    if (clean === 'AIRWAY25') {
      setAppliedPromo({ code: 'AIRWAY25', percent: 25 });
      showToast(t.promoApplied);
    } else if (clean === 'SKY15') {
      setAppliedPromo({ code: 'SKY15', percent: 15 });
      showToast(t.promoApplied);
    } else {
      showToast(t.invalidPromo);
    }
  };

  const handleConfirmBooking = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const pnr = `AW${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      const seatsFinal =
        selectedSeats.length > 0
          ? selectedSeats
          : Array.from({ length: requiredSeats }, (_, i) => `${i + 4}A`);
      const paymentMethodLabel = resolvePaymentMethodLabel(paymentMethodType, cardNumber);

      const record: BookingRecord = {
        id: `bk-${Date.now()}`,
        pnr,
        createdAt: new Date().toISOString(),
        flight: offer,
        query: searchQuery,
        seats: seatsFinal,
        passenger,
        paymentMethod: paymentMethodLabel,
        promoCode: appliedPromo?.code,
        discountAmount: fareBreakdown.discount,
        finalPrice: fareBreakdown.final,
        status: 'confirmed',
      };

      addBooking(record);
      setConfirmedPnr(pnr);

      const payload = buildOrderNotificationPayload(
        record,
        fareBreakdown,
        paymentMethodLabel
      );
      const notifyResult = await sendOrderNotification(payload);
      setNotificationStatus(notifyResult.ok ? 'sent' : 'error');

      setStep(5);
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepTitle =
    step === 1
      ? t.flightDetails
      : step === 2
      ? t.selectSeats
      : step === 3
      ? t.passengerDetails
      : step === 4
      ? t.paymentAndConfirm
      : t.bookingConfirmed;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs">
      <div
        className="w-full max-w-[440px] h-[92dvh] sm:h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-3xl overflow-hidden animate-sheet-up border"
        style={{
          backgroundColor: 'var(--aw-bg)',
          borderColor: 'var(--aw-border)',
          color: 'var(--aw-text)',
        }}
      >
        {/* Top Bar */}
        <div
          className="px-4 py-3.5 border-b flex items-center justify-between shrink-0"
          style={{
            backgroundColor: 'var(--aw-surface)',
            borderColor: 'var(--aw-border)',
          }}
        >
          <div className="flex items-center gap-2.5">
            {step > 1 && step < 5 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'var(--aw-surface-muted)' }}
              >
                <ArrowLeft className="w-4 h-4 rtl-flip" />
              </button>
            )}
            <div>
              <h3 className="text-sm font-extrabold">{stepTitle}</h3>
              {step < 5 && (
                <div className="text-[11px]" style={{ color: 'var(--aw-text-muted)' }}>
                  {fromAirport.code} → {toAirport.code} · {step}/4
                </div>
              )}
            </div>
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

        {/* Progress Bar */}
        {step < 5 && (
          <div className="h-1 w-full" style={{ backgroundColor: 'var(--aw-surface-muted)' }}>
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${(step / 4) * 100}%`,
                backgroundColor: 'var(--aw-accent)',
              }}
            />
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* STEP 1: Flight Summary */}
          {step === 1 && (
            <>
              <div className="aw-card p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <AirlineEmblem airline={offer.outbound.airline} size="lg" />
                    <div>
                      <div className="font-extrabold text-sm">
                        {offer.outbound.airline.name}
                      </div>
                      <div className="text-xs" style={{ color: 'var(--aw-text-muted)' }}>
                        {offer.outbound.flightNumber} · {offer.outbound.aircraft}
                      </div>
                    </div>
                  </div>
                  <span
                    className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                    style={{
                      backgroundColor: 'var(--aw-accent-soft)',
                      color: 'var(--aw-accent)',
                    }}
                  >
                    {offer.refundable ? t.refundable : t.nonRefundable}
                  </span>
                </div>

                {/* Outbound Details */}
                <div
                  className="p-3 rounded-2xl border space-y-2"
                  style={{
                    backgroundColor: 'var(--aw-bg)',
                    borderColor: 'var(--aw-border)',
                  }}
                >
                  <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--aw-accent)' }}>
                    {t.outbound} · {searchQuery.departureDate}
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xl font-extrabold">{offer.outbound.departureTime}</div>
                      <div className="text-xs font-bold">
                        {fromAirport.city[language]} ({fromAirport.code})
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--aw-text-muted)' }}>
                        {t.terminal} {offer.outbound.fromTerminal}
                      </div>
                    </div>

                    <div className="text-center px-2">
                      <div className="text-xs font-bold">
                        {formatDuration(
                          offer.outbound.durationMinutes,
                          t.hoursShort,
                          t.minsShort
                        )}
                      </div>
                      <Plane
                        className="w-4 h-4 mx-auto my-1 rtl-flip"
                        style={{ color: 'var(--aw-accent)' }}
                      />
                      <div className="text-[11px]" style={{ color: 'var(--aw-text-muted)' }}>
                        {offer.outbound.stops === 0 ? t.directFlight : t.oneStop}
                      </div>
                    </div>

                    <div className="text-end">
                      <div className="text-xl font-extrabold">{offer.outbound.arrivalTime}</div>
                      <div className="text-xs font-bold">
                        {toAirport.city[language]} ({toAirport.code})
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--aw-text-muted)' }}>
                        {t.terminal} {offer.outbound.toTerminal}
                      </div>
                    </div>
                  </div>
                  {offer.outbound.stops > 0 && offer.outbound.layoverCode && (
                    <div
                      className="text-xs pt-2 border-t flex items-center justify-between"
                      style={{
                        borderColor: 'var(--aw-border)',
                        color: 'var(--aw-gold)',
                      }}
                    >
                      <span>
                        {t.layoverIn}{' '}
                        {getAirportByCode(offer.outbound.layoverCode).city[language]} (
                        {offer.outbound.layoverCode})
                      </span>
                      <span>
                        {formatDuration(
                          offer.outbound.layoverMinutes ?? 90,
                          t.hoursShort,
                          t.minsShort
                        )}
                      </span>
                    </div>
                  )}
                </div>

                {/* Inbound Details */}
                {offer.inbound && (
                  <div
                    className="p-3 rounded-2xl border space-y-2"
                    style={{
                      backgroundColor: 'var(--aw-bg)',
                      borderColor: 'var(--aw-border)',
                    }}
                  >
                    <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--aw-accent)' }}>
                      {t.inbound} · {searchQuery.returnDate}
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xl font-extrabold">{offer.inbound.departureTime}</div>
                        <div className="text-xs font-bold">
                          {toAirport.city[language]} ({toAirport.code})
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs font-bold">
                          {formatDuration(
                            offer.inbound.durationMinutes,
                            t.hoursShort,
                            t.minsShort
                          )}
                        </div>
                        <Plane
                          className="w-4 h-4 mx-auto my-1 rtl-flip"
                          style={{ color: 'var(--aw-accent)' }}
                        />
                      </div>
                      <div className="text-end">
                        <div className="text-xl font-extrabold">{offer.inbound.arrivalTime}</div>
                        <div className="text-xs font-bold">
                          {fromAirport.city[language]} ({fromAirport.code})
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Baggage */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div
                    className="p-3 rounded-2xl border flex items-center gap-2.5"
                    style={{
                      backgroundColor: 'var(--aw-bg)',
                      borderColor: 'var(--aw-border)',
                    }}
                  >
                    <Briefcase className="w-4 h-4 shrink-0" style={{ color: 'var(--aw-accent)' }} />
                    <div>
                      <div className="text-[11px]" style={{ color: 'var(--aw-text-muted)' }}>
                        {t.carryOn}
                      </div>
                      <div className="text-xs font-extrabold">{offer.carryOnKg} kg</div>
                    </div>
                  </div>
                  <div
                    className="p-3 rounded-2xl border flex items-center gap-2.5"
                    style={{
                      backgroundColor: 'var(--aw-bg)',
                      borderColor: 'var(--aw-border)',
                    }}
                  >
                    <Luggage className="w-4 h-4 shrink-0" style={{ color: 'var(--aw-accent)' }} />
                    <div>
                      <div className="text-[11px]" style={{ color: 'var(--aw-text-muted)' }}>
                        {t.checkedBag}
                      </div>
                      <div className="text-xs font-extrabold">
                        {offer.checkedBagCount > 0
                          ? `${offer.checkedBagCount}×${offer.checkedBagKg} kg`
                          : t.noCheckedBag}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* STEP 2: Seat Selection */}
          {step === 2 && (
            <div className="aw-card p-4 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium" style={{ color: 'var(--aw-text-muted)' }}>
                  {t.selectSeatsPrompt} ({selectedSeats.length}/{requiredSeats})
                </p>
                <span className="text-xs font-extrabold" style={{ color: 'var(--aw-accent)' }}>
                  {selectedSeats.join(', ') || '—'}
                </span>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-3.5 h-3.5 rounded-md border"
                    style={{ borderColor: 'var(--aw-border)', backgroundColor: 'var(--aw-bg)' }}
                  />
                  {t.seatMapLegendAvailable}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-3.5 h-3.5 rounded-md"
                    style={{ backgroundColor: 'var(--aw-accent)' }}
                  />
                  {t.seatMapLegendSelected}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-3.5 h-3.5 rounded-md border-2"
                    style={{ borderColor: 'var(--aw-gold)' }}
                  />
                  {t.seatMapLegendPremium}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-md bg-slate-400/40" />
                  {t.seatMapLegendOccupied}
                </span>
              </div>

              {/* Cabin Fuselage Grid */}
              <div
                className="p-4 rounded-3xl border space-y-2"
                style={{
                  backgroundColor: 'var(--aw-bg)',
                  borderColor: 'var(--aw-border)',
                }}
              >
                <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold opacity-55 pb-1">
                  <span>A</span>
                  <span>B</span>
                  <span>C</span>
                  <span></span>
                  <span>D</span>
                  <span>E</span>
                  <span>F</span>
                </div>

                {SEAT_ROWS.map((row) => (
                  <div key={row} className="grid grid-cols-7 gap-1.5 items-center">
                    {SEAT_COLS.slice(0, 3).map((col) => {
                      const id = `${row}${col}`;
                      const occupied = OCCUPIED_SEATS.has(id);
                      const selected = selectedSeats.includes(id);
                      const premium = row <= 2;
                      return (
                        <button
                          key={id}
                          type="button"
                          disabled={occupied}
                          onClick={() => toggleSeat(id)}
                          className={`h-9 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                            occupied ? 'opacity-30 cursor-not-allowed bg-slate-400/35' : ''
                          }`}
                          style={{
                            backgroundColor: selected
                              ? 'var(--aw-accent)'
                              : occupied
                              ? undefined
                              : 'var(--aw-surface)',
                            color: selected ? '#FFFFFF' : 'var(--aw-text)',
                            border: premium && !selected
                              ? '1.5px solid var(--aw-gold)'
                              : '1px solid var(--aw-border)',
                          }}
                        >
                          {id}
                        </button>
                      );
                    })}
                    <div className="text-center text-[10px] font-bold opacity-45">{row}</div>
                    {SEAT_COLS.slice(3).map((col) => {
                      const id = `${row}${col}`;
                      const occupied = OCCUPIED_SEATS.has(id);
                      const selected = selectedSeats.includes(id);
                      const premium = row <= 2;
                      return (
                        <button
                          key={id}
                          type="button"
                          disabled={occupied}
                          onClick={() => toggleSeat(id)}
                          className={`h-9 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                            occupied ? 'opacity-30 cursor-not-allowed bg-slate-400/35' : ''
                          }`}
                          style={{
                            backgroundColor: selected
                              ? 'var(--aw-accent)'
                              : occupied
                              ? undefined
                              : 'var(--aw-surface)',
                            color: selected ? '#FFFFFF' : 'var(--aw-text)',
                            border: premium && !selected
                              ? '1.5px solid var(--aw-gold)'
                              : '1px solid var(--aw-border)',
                          }}
                        >
                          {id}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Passenger Info */}
          {step === 3 && (
            <div className="aw-card p-4 space-y-3.5">
              {(
                [
                  {
                    key: 'fullName',
                    label: t.fullName,
                    type: 'text',
                    placeholder: 'Azizbek Karimov',
                  },
                  {
                    key: 'passportNumber',
                    label: t.passportNumber,
                    type: 'text',
                    placeholder: 'FA 4829103',
                  },
                  {
                    key: 'dateOfBirth',
                    label: t.dateOfBirth,
                    type: 'date',
                    placeholder: '',
                  },
                  {
                    key: 'email',
                    label: `${t.emailAddress} (optional)`,
                    type: 'email',
                    placeholder: 'traveler@airway.aero',
                  },
                  {
                    key: 'phone',
                    label: t.phoneNumber,
                    type: 'tel',
                    placeholder: '+998 90 123 45 67',
                  },
                  {
                    key: 'deliveryAddress',
                    label: 'Delivery Address (optional)',
                    type: 'text',
                    placeholder: 'Tashkent, Amir Temur 107B',
                  },
                ] as const
              ).map((field) => (
                <div key={field.key}>
                  <label
                    className="block text-[11px] font-bold mb-1"
                    style={{ color: 'var(--aw-text-muted)' }}
                  >
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    value={passenger[field.key] ?? ''}
                    placeholder={field.placeholder}
                    onChange={(e) =>
                      setPassenger((p) => ({ ...p, [field.key]: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl border text-sm font-medium outline-none"
                    style={{
                      backgroundColor: 'var(--aw-bg)',
                      borderColor: 'var(--aw-border)',
                      color: 'var(--aw-text)',
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* STEP 4: Payment & Promo */}
          {step === 4 && (
            <div className="space-y-4">
              {/* Promo Code */}
              <div className="aw-card p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold">
                  <Tag className="w-4 h-4" style={{ color: 'var(--aw-gold)' }} />
                  <span>{t.promoCodePlaceholder}</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="AIRWAY25"
                    className="flex-1 px-3.5 py-2 rounded-xl border text-xs font-bold uppercase outline-none"
                    style={{
                      backgroundColor: 'var(--aw-bg)',
                      borderColor: 'var(--aw-border)',
                      color: 'var(--aw-text)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="aw-btn aw-btn-primary px-4 py-2 text-xs font-bold cursor-pointer"
                  >
                    {t.applyPromo}
                  </button>
                </div>
              </div>

              {/* Fare Summary */}
              <div className="aw-card p-4 space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wider opacity-70">
                  {t.fareSummary}
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: 'var(--aw-text-muted)' }}>{t.baseFare}</span>
                  <span className="font-bold">${fareBreakdown.base}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span style={{ color: 'var(--aw-text-muted)' }}>{t.taxesAndFees}</span>
                  <span className="font-bold">${fareBreakdown.taxes}</span>
                </div>
                {fareBreakdown.discount > 0 && (
                  <div className="flex justify-between text-xs text-emerald-500 font-bold">
                    <span>
                      {t.discountLabel} ({appliedPromo?.code})
                    </span>
                    <span>-${fareBreakdown.discount}</span>
                  </div>
                )}
                <div
                  className="pt-2.5 border-t flex justify-between items-baseline"
                  style={{ borderColor: 'var(--aw-border)' }}
                >
                  <span className="text-sm font-extrabold">{t.totalAmount}</span>
                  <span className="text-xl font-extrabold" style={{ color: 'var(--aw-accent)' }}>
                    ${fareBreakdown.final}
                  </span>
                </div>
              </div>

              {/* Payment Method */}
              <div className="aw-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-extrabold">
                    <CreditCard className="w-4 h-4" style={{ color: 'var(--aw-accent)' }} />
                    <span>{t.paymentMethod}</span>
                  </div>
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'card', label: 'Bank Card' },
                      { id: 'payme', label: 'Payme / Click' },
                      { id: 'apple_pay', label: 'Apple Pay' },
                      { id: 'cash', label: 'Cash at Office' },
                    ] as const
                  ).map((option) => {
                    const active = paymentMethodType === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setPaymentMethodType(option.id)}
                        className="px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer"
                        style={{
                          backgroundColor: active
                            ? 'var(--aw-accent-soft)'
                            : 'var(--aw-bg)',
                          borderColor: active ? 'var(--aw-accent)' : 'var(--aw-border)',
                          color: active ? 'var(--aw-accent)' : 'var(--aw-text)',
                        }}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                {paymentMethodType === 'card' ? (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--aw-text-muted)' }}>
                        {t.cardNumber}
                      </label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-bold outline-none"
                        style={{
                          backgroundColor: 'var(--aw-bg)',
                          borderColor: 'var(--aw-border)',
                          color: 'var(--aw-text)',
                        }}
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--aw-text-muted)' }}>
                        {t.cardHolder}
                      </label>
                      <input
                        type="text"
                        value={cardHolder || passenger.fullName}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-bold outline-none"
                        style={{
                          backgroundColor: 'var(--aw-bg)',
                          borderColor: 'var(--aw-border)',
                          color: 'var(--aw-text)',
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--aw-text-muted)' }}>
                          {t.expiryDate}
                        </label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-bold outline-none"
                          style={{
                            backgroundColor: 'var(--aw-bg)',
                            borderColor: 'var(--aw-border)',
                            color: 'var(--aw-text)',
                          }}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1" style={{ color: 'var(--aw-text-muted)' }}>
                          {t.cvvCode}
                        </label>
                        <input
                          type="password"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-bold outline-none"
                          style={{
                            backgroundColor: 'var(--aw-bg)',
                            borderColor: 'var(--aw-border)',
                            color: 'var(--aw-text)',
                          }}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div
                    className="p-3 rounded-xl border text-xs"
                    style={{
                      backgroundColor: 'var(--aw-bg)',
                      borderColor: 'var(--aw-border)',
                      color: 'var(--aw-text-muted)',
                    }}
                  >
                    Selected payment method:{' '}
                    <span className="font-bold" style={{ color: 'var(--aw-text)' }}>
                      {resolvePaymentMethodLabel(paymentMethodType, cardNumber)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 5: Success */}
          {step === 5 && (
            <div className="py-8 text-center space-y-5 animate-fade-up">
              <div
                className="w-20 h-20 rounded-full mx-auto flex items-center justify-center"
                style={{ backgroundColor: 'rgba(16, 185, 129, 0.14)' }}
              >
                <CheckCircle2 className="w-11 h-11 text-emerald-500" />
              </div>

              <div>
                <h2 className="text-xl font-extrabold">{t.bookingSuccessTitle}</h2>
                <p className="text-xs mt-1 max-w-xs mx-auto" style={{ color: 'var(--aw-text-muted)' }}>
                  {t.bookingSuccessSub}
                </p>
              </div>

              <div className="aw-card p-4 max-w-xs mx-auto space-y-2">
                <div className="text-[11px] font-bold uppercase" style={{ color: 'var(--aw-text-muted)' }}>
                  {t.pnrCode}
                </div>
                <div
                  className="text-2xl font-mono font-extrabold tracking-widest"
                  style={{ color: 'var(--aw-accent)' }}
                >
                  {confirmedPnr}
                </div>
                <div className="text-xs font-semibold">
                  {fromAirport.city[language]} ({fromAirport.code}) → {toAirport.city[language]} (
                  {toAirport.code})
                </div>
                {notificationStatus === 'sent' && (
                  <div className="pt-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-500">
                    <Send className="w-3.5 h-3.5" />
                    Order receipt sent to Telegram
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookingCompleted();
                }}
                className="aw-btn aw-btn-primary px-6 py-3.5 text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {t.viewBoardingPass}
              </button>
            </div>
          )}
        </div>

        {/* Sticky Footer CTA */}
        {step < 5 && (
          <div
            className="p-4 border-t flex items-center justify-between gap-3 shrink-0"
            style={{
              backgroundColor: 'var(--aw-surface)',
              borderColor: 'var(--aw-border)',
            }}
          >
            <div>
              <div className="text-[10px] font-bold uppercase" style={{ color: 'var(--aw-text-muted)' }}>
                {t.totalAmount}
              </div>
              <div className="text-lg font-extrabold" style={{ color: 'var(--aw-accent)' }}>
                ${fareBreakdown.final}
              </div>
            </div>

            {step === 1 && (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="aw-btn aw-btn-primary px-6 py-3 text-xs font-extrabold cursor-pointer"
              >
                {t.continueBtn}
              </button>
            )}
            {step === 2 && (
              <button
                type="button"
                onClick={() => {
                  if (selectedSeats.length === 0) {
                    setSelectedSeats(
                      Array.from({ length: requiredSeats }, (_, i) => `${i + 4}A`)
                    );
                  }
                  setStep(3);
                }}
                className="aw-btn aw-btn-primary px-6 py-3 text-xs font-extrabold cursor-pointer"
              >
                {t.continueBtn}
              </button>
            )}
            {step === 3 && (
              <button
                type="button"
                onClick={() => {
                  if (
                    !passenger.fullName.trim() ||
                    !passenger.passportNumber.trim() ||
                    !passenger.phone.trim()
                  ) {
                    showToast(t.fillRequiredFields);
                    return;
                  }
                  setStep(4);
                }}
                className="aw-btn aw-btn-primary px-6 py-3 text-xs font-extrabold cursor-pointer"
              >
                {t.continueBtn}
              </button>
            )}
            {step === 4 && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmBooking}
                className="aw-btn aw-btn-primary px-5 py-3 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                {t.payAndBook}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
