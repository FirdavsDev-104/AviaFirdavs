import { getAirportByCode } from '../data/airports';
import {
  BookingRecord,
  OrderNotificationItem,
  OrderNotificationPayload,
  PaymentMethodType,
} from '../types';

export interface NotificationResult {
  ok: boolean;
  messageId?: number | null;
  error?: string;
}

/**
 * Formats a human-readable payment method string from the selected option and card details.
 */
export function resolvePaymentMethodLabel(
  methodType: PaymentMethodType,
  cardNumber: string
): string {
  switch (methodType) {
    case 'apple_pay':
      return 'Apple Pay';
    case 'payme':
      return 'Payme / Click';
    case 'cash':
      return 'Cash at Office';
    case 'card':
    default: {
      const digits = cardNumber.replace(/\D/g, '');
      const last4 = digits.slice(-4);
      return last4 ? `Bank Card (•••• ${last4})` : 'Bank Card';
    }
  }
}

/**
 * Builds the structured order notification payload from a newly created BookingRecord.
 */
export function buildOrderNotificationPayload(
  record: BookingRecord,
  fareBreakdown: { base: number; taxes: number; discount: number; final: number },
  paymentMethod: string
): OrderNotificationPayload {
  const { flight, query, passenger, seats } = record;
  const fromAirport = getAirportByCode(flight.outbound.fromCode);
  const toAirport = getAirportByCode(flight.outbound.toCode);
  const route = `${fromAirport.code} → ${toAirport.code}`;
  const cabinLabel =
    flight.cabinClass.charAt(0).toUpperCase() + flight.cabinClass.slice(1);
  const flightDetails = `${flight.outbound.airline.name} · ${flight.outbound.flightNumber} · ${cabinLabel}`;

  const items: OrderNotificationItem[] = [];
  if (query.passengers.adults > 0) {
    items.push({
      name: `Adult Flight Ticket (${route})`,
      quantity: query.passengers.adults,
      unitPrice: flight.pricePerAdult,
      details: `${flightDetails} · Seats: ${seats.join(', ')}`,
    });
  }
  if (query.passengers.children > 0) {
    items.push({
      name: `Child Flight Ticket (${route})`,
      quantity: query.passengers.children,
      unitPrice: Math.round(flight.pricePerAdult * 0.75),
      details: flightDetails,
    });
  }
  if (query.passengers.infants > 0) {
    items.push({
      name: `Infant Flight Ticket (${route})`,
      quantity: query.passengers.infants,
      unitPrice: Math.round(flight.pricePerAdult * 0.15),
      details: flightDetails,
    });
  }

  return {
    orderId: record.id,
    pnr: record.pnr,
    currency: 'USD',
    customer: {
      fullName: passenger.fullName.trim(),
      phone: passenger.phone.trim(),
      email: passenger.email.trim() || undefined,
    },
    items,
    subtotal: fareBreakdown.base,
    taxesAndFees: fareBreakdown.taxes,
    discountAmount: fareBreakdown.discount,
    promoCode: record.promoCode,
    totalAmount: fareBreakdown.final,
    paymentMethod,
    deliveryAddress: passenger.deliveryAddress?.trim() || undefined,
    createdAt: record.createdAt,
    flightSummary: {
      route: `${fromAirport.city.en} (${fromAirport.code}) → ${toAirport.city.en} (${toAirport.code})`,
      airline: flight.outbound.airline.name,
      flightNumber: flight.outbound.flightNumber,
      departureDate: query.departureDate,
      returnDate: query.tripType === 'round-trip' ? query.returnDate : undefined,
      cabinClass: cabinLabel,
      seats,
    },
  };
}

/**
 * Sends a newly created order to the backend API which relays it to Telegram.
 */
export async function sendOrderNotification(
  payload: OrderNotificationPayload
): Promise<NotificationResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch('/api/orders/notify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as {
      ok?: boolean;
      messageId?: number | null;
      error?: string;
    } | null;

    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        error: data?.error || `Notification server responded with HTTP ${response.status}`,
      };
    }

    return {
      ok: true,
      messageId: data.messageId ?? null,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach notification server.';
    return { ok: false, error: message };
  } finally {
    clearTimeout(timeout);
  }
}
