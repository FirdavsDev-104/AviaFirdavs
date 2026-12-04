import { Airline } from '../types';

export const AIRLINES: Airline[] = [
  {
    id: 'hy',
    code: 'HY',
    name: 'Uzbekistan Airways',
    primaryColor: '#0055A5',
    secondaryColor: '#1BA1E2',
    aircraft: 'Boeing 787-8 Dreamliner',
    rating: 4.8,
  },
  {
    id: 'tk',
    code: 'TK',
    name: 'Turkish Airlines',
    primaryColor: '#C8102E',
    secondaryColor: '#1C2C4E',
    aircraft: 'Airbus A350-900',
    rating: 4.9,
  },
  {
    id: 'ek',
    code: 'EK',
    name: 'Emirates',
    primaryColor: '#D71921',
    secondaryColor: '#C69C45',
    aircraft: 'Airbus A380-800',
    rating: 4.9,
  },
  {
    id: 'qr',
    code: 'QR',
    name: 'Qatar Airways',
    primaryColor: '#5C0632',
    secondaryColor: '#A67F48',
    aircraft: 'Boeing 777-300ER',
    rating: 4.9,
  },
  {
    id: 'lh',
    code: 'LH',
    name: 'Lufthansa',
    primaryColor: '#05164D',
    secondaryColor: '#F59E0B',
    aircraft: 'Airbus A350-900',
    rating: 4.7,
  },
  {
    id: 'af',
    code: 'AF',
    name: 'Air France',
    primaryColor: '#002157',
    secondaryColor: '#EF4444',
    aircraft: 'Airbus A330-200',
    rating: 4.7,
  },
  {
    id: 'ke',
    code: 'KE',
    name: 'Korean Air',
    primaryColor: '#0064B0',
    secondaryColor: '#7DD3FC',
    aircraft: 'Boeing 787-9',
    rating: 4.8,
  },
  {
    id: 'ba',
    code: 'BA',
    name: 'British Airways',
    primaryColor: '#075AAA',
    secondaryColor: '#EB2226',
    aircraft: 'Boeing 777-200',
    rating: 4.6,
  },
];

export function getAirlineById(id: string): Airline {
  return AIRLINES.find((a) => a.id === id) ?? AIRLINES[0];
}
