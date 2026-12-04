import { AIRLINES } from '../data/airlines';
import { getAirportByCode } from '../data/airports';
import { CabinClass, FlightLeg, FlightOffer, FlightSearchQuery } from '../types';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function formatClock(totalMinutes: number): { time: string; nextDay: boolean } {
  const nextDay = totalMinutes >= 1440;
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hrs = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return {
    time: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`,
    nextDay,
  };
}

function getBaggageAllowance(cabin: CabinClass, airlineIndex: number): {
  carryOnKg: number;
  checkedBagKg: number;
  checkedBagCount: number;
} {
  if (cabin === 'first') {
    return { carryOnKg: 14, checkedBagKg: 32, checkedBagCount: 2 };
  }
  if (cabin === 'business') {
    return { carryOnKg: 12, checkedBagKg: 32, checkedBagCount: 2 };
  }
  // Economy varies slightly by airline tier
  if (airlineIndex % 4 === 3) {
    return { carryOnKg: 8, checkedBagKg: 0, checkedBagCount: 0 };
  }
  return { carryOnKg: 8, checkedBagKg: 23, checkedBagCount: 1 };
}

const LAYOVER_HUBS = ['IST', 'DXB', 'DOH', 'FRA'];

export function generateFlightsForQuery(query: FlightSearchQuery): FlightOffer[] {
  const from = getAirportByCode(query.fromCode);
  const to = getAirportByCode(query.toCode);
  const distKm = Math.max(450, haversineKm(from.lat, from.lng, to.lat, to.lng));
  const baseDirectMinutes = Math.round((distKm / 820) * 60 + 35);

  const cabinMultiplier =
    query.cabinClass === 'first' ? 4.4 : query.cabinClass === 'business' ? 2.65 : 1;

  const baseEconomyPrice = Math.round(115 + distKm * 0.068);
  const passengerMultiplier =
    query.passengers.adults * 1 +
    query.passengers.children * 0.75 +
    query.passengers.infants * 0.15;

  const seedBase = hashSeed(
    `${query.fromCode}-${query.toCode}-${query.departureDate}-${query.cabinClass}`
  );

  const departureSlots = [385, 520, 690, 865, 1050, 1235, 1370]; // minutes from midnight

  const offers: FlightOffer[] = AIRLINES.map((airline, idx) => {
    const slot = departureSlots[idx % departureSlots.length];
    const jitter = ((seedBase + idx * 37) % 25) - 10;
    const depMins = slot + jitter;

    const isLongHaul = distKm > 6200;
    const stops =
      idx === 0 || idx === 1
        ? isLongHaul
          ? 1
          : 0
        : idx % 3 === 0
        ? 0
        : 1;

    const layoverPool = LAYOVER_HUBS.filter(
      (h) => h !== query.fromCode && h !== query.toCode
    );
    const layoverCode = stops > 0 ? layoverPool[(seedBase + idx) % layoverPool.length] : undefined;
    const layoverMinutes = stops > 0 ? 75 + ((seedBase + idx * 19) % 110) : 0;
    const durationMinutes =
      baseDirectMinutes + (stops > 0 ? layoverMinutes + 35 : (idx % 3) * 10);

    const depClock = formatClock(depMins);
    const arrClock = formatClock(depMins + durationMinutes);

    const outbound: FlightLeg = {
      id: `out-${airline.id}-${idx}`,
      airline,
      flightNumber: `${airline.code} ${210 + ((seedBase + idx * 73) % 780)}`,
      fromCode: from.code,
      fromTerminal: from.terminals[idx % from.terminals.length],
      toCode: to.code,
      toTerminal: to.terminals[idx % to.terminals.length],
      departureTime: depClock.time,
      arrivalTime: arrClock.time,
      nextDay: arrClock.nextDay,
      durationMinutes,
      stops,
      layoverCode,
      layoverMinutes: stops > 0 ? layoverMinutes : undefined,
      aircraft: airline.aircraft,
    };

    let inbound: FlightLeg | undefined;
    if (query.tripType === 'round-trip') {
      const retDepMins = 480 + ((idx * 135 + seedBase) % 720);
      const retDuration = durationMinutes + ((idx % 2 === 0 ? 1 : -1) * 12);
      const retDepClock = formatClock(retDepMins);
      const retArrClock = formatClock(retDepMins + retDuration);

      inbound = {
        id: `in-${airline.id}-${idx}`,
        airline,
        flightNumber: `${airline.code} ${211 + ((seedBase + idx * 73) % 780)}`,
        fromCode: to.code,
        fromTerminal: to.terminals[idx % to.terminals.length],
        toCode: from.code,
        toTerminal: from.terminals[idx % from.terminals.length],
        departureTime: retDepClock.time,
        arrivalTime: retArrClock.time,
        nextDay: retArrClock.nextDay,
        durationMinutes: retDuration,
        stops,
        layoverCode,
        layoverMinutes: stops > 0 ? layoverMinutes : undefined,
        aircraft: airline.aircraft,
      };
    }

    const airlineVariance = 0.88 + ((seedBase + idx * 17) % 34) / 100;
    const directPremium = stops === 0 ? 1.12 : 0.94;
    const tripFactor = query.tripType === 'round-trip' ? 1.88 : 1;

    const pricePerAdult = Math.round(
      baseEconomyPrice * cabinMultiplier * airlineVariance * directPremium * tripFactor
    );
    const totalPrice = Math.round(pricePerAdult * passengerMultiplier);
    const baggage = getBaggageAllowance(query.cabinClass, idx);

    return {
      id: `offer-${airline.id}-${idx}-${seedBase}`,
      outbound,
      inbound,
      cabinClass: query.cabinClass,
      carryOnKg: baggage.carryOnKg,
      checkedBagKg: baggage.checkedBagKg,
      checkedBagCount: baggage.checkedBagCount,
      pricePerAdult,
      totalPrice,
      seatsLeft: 2 + ((seedBase + idx) % 8),
      refundable: query.cabinClass !== 'economy' || idx % 2 === 0,
      wifiIncluded: query.cabinClass !== 'economy' || idx < 4,
      mealIncluded: distKm > 1200 || query.cabinClass !== 'economy' || idx % 2 === 0,
    };
  });

  // Assign highlights
  const sortedByPrice = [...offers].sort((a, b) => a.totalPrice - b.totalPrice);
  const sortedByTime = [...offers].sort(
    (a, b) => a.outbound.durationMinutes - b.outbound.durationMinutes
  );

  if (sortedByPrice[0]) {
    sortedByPrice[0].badgeKey = 'bestValue';
  }
  if (sortedByTime[0] && sortedByTime[0].id !== sortedByPrice[0]?.id) {
    sortedByTime[0].badgeKey = 'fastest';
  }
  const lux = offers.find(
    (o) =>
      (o.outbound.airline.id === 'ek' || o.outbound.airline.id === 'qr') &&
      !o.badgeKey
  );
  if (lux) {
    lux.badgeKey = 'luxury';
  }

  return offers;
}

export function formatDuration(
  minutes: number,
  hLabel: string,
  mLabel: string
): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}${hLabel} ${m}${mLabel}`;
}
