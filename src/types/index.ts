export type LanguageCode =
  | 'uz'
  | 'en'
  | 'ru'
  | 'tr'
  | 'ar'
  | 'de'
  | 'fr'
  | 'es'
  | 'zh'
  | 'ko';

export type ThemeMode = 'light' | 'dark' | 'system';

export type InterfaceThemeId =
  | 'classic-sky'
  | 'midnight-navy'
  | 'royal-gold'
  | 'arctic-minimal';

export type AccentColorId =
  | 'azure'
  | 'gold'
  | 'emerald'
  | 'indigo'
  | 'coral'
  | 'teal';

export type CardRadiusStyle = 'soft' | 'pill' | 'sharp';
export type CardSurfaceStyle = 'elevated' | 'glass' | 'outlined';
export type ButtonShapeStyle = 'pill' | 'rounded' | 'square';

export interface AppearanceSettings {
  themeMode: ThemeMode;
  interfaceTheme: InterfaceThemeId;
  accentColor: AccentColorId;
  cardRadius: CardRadiusStyle;
  cardSurface: CardSurfaceStyle;
  buttonShape: ButtonShapeStyle;
}

export type CabinClass = 'economy' | 'business' | 'first';
export type TripType = 'round-trip' | 'one-way';

export interface PassengerCounts {
  adults: number;
  children: number;
  infants: number;
}

export interface Airport {
  code: string;
  lat: number;
  lng: number;
  terminals: string[];
  city: Record<LanguageCode, string>;
  country: Record<LanguageCode, string>;
  airportName: Record<LanguageCode, string>;
}

export interface Airline {
  id: string;
  code: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  aircraft: string;
  rating: number;
}

export interface FlightSearchQuery {
  fromCode: string;
  toCode: string;
  departureDate: string;
  returnDate: string;
  tripType: TripType;
  passengers: PassengerCounts;
  cabinClass: CabinClass;
  preferredAirlineId?: string;
}

export interface FlightLeg {
  id: string;
  airline: Airline;
  flightNumber: string;
  fromCode: string;
  fromTerminal: string;
  toCode: string;
  toTerminal: string;
  departureTime: string;
  arrivalTime: string;
  nextDay?: boolean;
  durationMinutes: number;
  stops: number;
  layoverCode?: string;
  layoverMinutes?: number;
  aircraft: string;
}

export interface FlightOffer {
  id: string;
  outbound: FlightLeg;
  inbound?: FlightLeg;
  cabinClass: CabinClass;
  carryOnKg: number;
  checkedBagKg: number;
  checkedBagCount: number;
  pricePerAdult: number;
  totalPrice: number;
  seatsLeft: number;
  refundable: boolean;
  wifiIncluded: boolean;
  mealIncluded: boolean;
  badgeKey?: 'bestValue' | 'fastest' | 'luxury';
}

export interface DestinationItem {
  id: string;
  airportCode: string;
  image: string;
  priceFrom: number;
  flightHours: number;
  rating: number;
  discountPercent?: number;
  tagKey: 'popular' | 'trending' | 'luxury' | 'cultural';
}

export interface SpecialOfferItem {
  id: string;
  fromCode: string;
  toCode: string;
  airlineId: string;
  discountPercent: number;
  originalPrice: number;
  discountedPrice: number;
  cabinClass: CabinClass;
  image: string;
  validDays: number;
}

export interface PromoBanner {
  id: string;
  code: string;
  discountPercent: number;
  image: string;
  titleKey: 'promoBanner1Title' | 'promoBanner2Title';
  subtitleKey: 'promoBanner1Sub' | 'promoBanner2Sub';
}

export interface RecentSearchItem extends FlightSearchQuery {
  id: string;
  searchedAt: string;
}

export interface PassengerDetails {
  fullName: string;
  passportNumber: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  deliveryAddress?: string;
}

export type PaymentMethodType = 'card' | 'apple_pay' | 'payme' | 'cash';

export interface BookingRecord {
  id: string;
  pnr: string;
  createdAt: string;
  flight: FlightOffer;
  query: FlightSearchQuery;
  seats: string[];
  passenger: PassengerDetails;
  paymentMethod?: string;
  promoCode?: string;
  discountAmount: number;
  finalPrice: number;
  status: 'confirmed' | 'cancelled';
}

export interface OrderNotificationItem {
  name: string;
  quantity: number;
  unitPrice: number;
  details?: string;
}

export interface OrderNotificationPayload {
  orderId: string;
  pnr?: string;
  currency?: string;
  customer: {
    fullName: string;
    phone: string;
    email?: string;
  };
  items: OrderNotificationItem[];
  subtotal?: number;
  taxesAndFees?: number;
  discountAmount?: number;
  promoCode?: string;
  totalAmount: number;
  paymentMethod: string;
  deliveryAddress?: string;
  createdAt: string;
  flightSummary?: {
    route: string;
    airline: string;
    flightNumber: string;
    departureDate: string;
    returnDate?: string;
    cabinClass: string;
    seats: string[];
  };
}

export type AppTab = 'home' | 'search' | 'trips' | 'settings';
