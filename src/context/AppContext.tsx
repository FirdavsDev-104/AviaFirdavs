import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUAGES, TRANSLATIONS, TranslationDict } from '../i18n/translations';
import {
  AccentColorId,
  AppearanceSettings,
  AppTab,
  BookingRecord,
  FlightSearchQuery,
  InterfaceThemeId,
  LanguageCode,
  RecentSearchItem,
} from '../types';

const STORAGE_KEYS = {
  language: 'airway_language_v1',
  appearance: 'airway_appearance_v1',
  recentSearches: 'airway_recent_searches_v1',
  bookings: 'airway_bookings_v1',
};

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  themeMode: 'light',
  interfaceTheme: 'classic-sky',
  accentColor: 'azure',
  cardRadius: 'soft',
  cardSurface: 'elevated',
  buttonShape: 'pill',
};

function getDefaultDates(): { departureDate: string; returnDate: string } {
  const now = new Date();
  const dep = new Date(now);
  dep.setDate(now.getDate() + 10);
  const ret = new Date(now);
  ret.setDate(now.getDate() + 17);
  return {
    departureDate: dep.toISOString().split('T')[0],
    returnDate: ret.toISOString().split('T')[0],
  };
}

const DEFAULT_DATES = getDefaultDates();

const INITIAL_QUERY: FlightSearchQuery = {
  fromCode: 'TAS',
  toCode: 'IST',
  departureDate: DEFAULT_DATES.departureDate,
  returnDate: DEFAULT_DATES.returnDate,
  tripType: 'round-trip',
  passengers: { adults: 1, children: 0, infants: 0 },
  cabinClass: 'economy',
};

const INITIAL_RECENT: RecentSearchItem[] = [
  {
    id: 'rec-init-1',
    fromCode: 'TAS',
    toCode: 'DXB',
    departureDate: DEFAULT_DATES.departureDate,
    returnDate: DEFAULT_DATES.returnDate,
    tripType: 'round-trip',
    passengers: { adults: 2, children: 0, infants: 0 },
    cabinClass: 'economy',
    searchedAt: new Date().toISOString(),
  },
  {
    id: 'rec-init-2',
    fromCode: 'IST',
    toCode: 'CDG',
    departureDate: DEFAULT_DATES.departureDate,
    returnDate: DEFAULT_DATES.returnDate,
    tripType: 'one-way',
    passengers: { adults: 1, children: 0, infants: 0 },
    cabinClass: 'business',
    searchedAt: new Date().toISOString(),
  },
];

export const ACCENT_PALETTES: Record<
  AccentColorId,
  { primary: string; hover: string; soft: string; glow: string }
> = {
  azure: {
    primary: '#1D63FF',
    hover: '#1550D6',
    soft: 'rgba(29, 99, 255, 0.12)',
    glow: 'rgba(29, 99, 255, 0.28)',
  },
  gold: {
    primary: '#C89B2B',
    hover: '#A8801C',
    soft: 'rgba(200, 155, 43, 0.14)',
    glow: 'rgba(200, 155, 43, 0.30)',
  },
  emerald: {
    primary: '#0284C7',
    hover: '#0369A1',
    soft: 'rgba(2, 132, 199, 0.13)',
    glow: 'rgba(2, 132, 199, 0.28)',
  },
  indigo: {
    primary: '#4F46E5',
    hover: '#4338CA',
    soft: 'rgba(79, 70, 229, 0.13)',
    glow: 'rgba(79, 70, 229, 0.28)',
  },
  coral: {
    primary: '#E11D48',
    hover: '#BE123C',
    soft: 'rgba(225, 29, 72, 0.12)',
    glow: 'rgba(225, 29, 72, 0.26)',
  },
  teal: {
    primary: '#0D9488',
    hover: '#0F766E',
    soft: 'rgba(13, 148, 136, 0.13)',
    glow: 'rgba(13, 148, 136, 0.28)',
  },
};

export const INTERFACE_THEME_TOKENS: Record<
  InterfaceThemeId,
  {
    light: {
      bg: string;
      surface: string;
      surfaceMuted: string;
      text: string;
      textMuted: string;
      border: string;
      navy: string;
    };
    dark: {
      bg: string;
      surface: string;
      surfaceMuted: string;
      text: string;
      textMuted: string;
      border: string;
      navy: string;
    };
  }
> = {
  'classic-sky': {
    light: {
      bg: '#F3F7FC',
      surface: '#FFFFFF',
      surfaceMuted: '#E9F0FA',
      text: '#0A1628',
      textMuted: '#5B6B82',
      border: 'rgba(15, 33, 62, 0.09)',
      navy: '#0A1628',
    },
    dark: {
      bg: '#060D1A',
      surface: '#0E1A2F',
      surfaceMuted: '#152542',
      text: '#F5F8FF',
      textMuted: '#94A6C4',
      border: 'rgba(148, 179, 235, 0.14)',
      navy: '#081224',
    },
  },
  'midnight-navy': {
    light: {
      bg: '#EDF2F9',
      surface: '#FFFFFF',
      surfaceMuted: '#E2E9F5',
      text: '#071124',
      textMuted: '#4C5E7A',
      border: 'rgba(7, 17, 36, 0.11)',
      navy: '#071124',
    },
    dark: {
      bg: '#040914',
      surface: '#0B162C',
      surfaceMuted: '#122240',
      text: '#F8FAFC',
      textMuted: '#8FA5C9',
      border: 'rgba(59, 130, 246, 0.18)',
      navy: '#050C1C',
    },
  },
  'royal-gold': {
    light: {
      bg: '#F8F6F1',
      surface: '#FFFFFF',
      surfaceMuted: '#F2EDE2',
      text: '#131A29',
      textMuted: '#686258',
      border: 'rgba(180, 145, 70, 0.18)',
      navy: '#0D192E',
    },
    dark: {
      bg: '#090D16',
      surface: '#111827',
      surfaceMuted: '#1A2336',
      text: '#FAF8F4',
      textMuted: '#B0A99B',
      border: 'rgba(212, 175, 55, 0.20)',
      navy: '#0B1220',
    },
  },
  'arctic-minimal': {
    light: {
      bg: '#F6F8FA',
      surface: '#FFFFFF',
      surfaceMuted: '#ECEFF4',
      text: '#0F172A',
      textMuted: '#64748B',
      border: 'rgba(15, 23, 42, 0.08)',
      navy: '#0F172A',
    },
    dark: {
      bg: '#090D12',
      surface: '#121821',
      surfaceMuted: '#1A222E',
      text: '#F1F5F9',
      textMuted: '#94A3B8',
      border: 'rgba(255, 255, 255, 0.10)',
      navy: '#0D131B',
    },
  },
};

interface AppContextValue {
  language: LanguageCode;
  isRtl: boolean;
  t: TranslationDict;
  setLanguage: (lang: LanguageCode) => void;
  appearance: AppearanceSettings;
  resolvedDark: boolean;
  updateAppearance: (patch: Partial<AppearanceSettings>) => void;
  resetAppearance: () => void;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  searchQuery: FlightSearchQuery;
  setSearchQuery: React.Dispatch<React.SetStateAction<FlightSearchQuery>>;
  hasSearched: boolean;
  setHasSearched: (v: boolean) => void;
  recentSearches: RecentSearchItem[];
  addRecentSearch: (q: FlightSearchQuery) => void;
  clearRecentSearches: () => void;
  bookings: BookingRecord[];
  addBooking: (booking: BookingRecord) => void;
  cancelBooking: (id: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  runSearchAndNavigate: (patch: Partial<FlightSearchQuery>, autoSearch?: boolean) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() =>
    safeLoad<LanguageCode>(STORAGE_KEYS.language, 'en')
  );
  const [appearance, setAppearance] = useState<AppearanceSettings>(() =>
    safeLoad<AppearanceSettings>(STORAGE_KEYS.appearance, DEFAULT_APPEARANCE)
  );
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [searchQuery, setSearchQuery] = useState<FlightSearchQuery>(INITIAL_QUERY);
  const [hasSearched, setHasSearched] = useState<boolean>(true);
  const [recentSearches, setRecentSearches] = useState<RecentSearchItem[]>(() =>
    safeLoad<RecentSearchItem[]>(STORAGE_KEYS.recentSearches, INITIAL_RECENT)
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    safeLoad<BookingRecord[]>(STORAGE_KEYS.bookings, [])
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const t = TRANSLATIONS[language] ?? TRANSLATIONS.en;
  const isRtl = useMemo(
    () => LANGUAGES.find((l) => l.code === language)?.rtl ?? false,
    [language]
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  const resolvedDark =
    appearance.themeMode === 'dark' ||
    (appearance.themeMode === 'system' && systemPrefersDark);

  // Persist & apply language + RTL direction
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(language));
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [language, isRtl]);

  // Persist & apply theme CSS variables
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.appearance, JSON.stringify(appearance));
    } catch {
      // ignore storage errors
    }

    const themeTokens =
      INTERFACE_THEME_TOKENS[appearance.interfaceTheme][resolvedDark ? 'dark' : 'light'];
    const accent = ACCENT_PALETTES[appearance.accentColor];

    const radiusMap = {
      soft: '18px',
      pill: '26px',
      sharp: '10px',
    };
    const btnRadiusMap = {
      pill: '9999px',
      rounded: '14px',
      square: '8px',
    };

    const root = document.documentElement;
    root.style.setProperty('--aw-bg', themeTokens.bg);
    root.style.setProperty('--aw-surface', themeTokens.surface);
    root.style.setProperty('--aw-surface-muted', themeTokens.surfaceMuted);
    root.style.setProperty('--aw-text', themeTokens.text);
    root.style.setProperty('--aw-text-muted', themeTokens.textMuted);
    root.style.setProperty('--aw-border', themeTokens.border);
    root.style.setProperty('--aw-navy', themeTokens.navy);
    root.style.setProperty('--aw-accent', accent.primary);
    root.style.setProperty('--aw-accent-hover', accent.hover);
    root.style.setProperty('--aw-accent-soft', accent.soft);
    root.style.setProperty('--aw-accent-glow', accent.glow);
    root.style.setProperty('--aw-card-radius', radiusMap[appearance.cardRadius]);
    root.style.setProperty('--aw-btn-radius', btnRadiusMap[appearance.buttonShape]);
    root.style.setProperty('--aw-gold', '#D4AF37');
    root.setAttribute('data-theme-mode', resolvedDark ? 'dark' : 'light');
    root.setAttribute('data-card-surface', appearance.cardSurface);
  }, [appearance, resolvedDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.recentSearches, JSON.stringify(recentSearches));
    } catch {
      // ignore
    }
  }, [recentSearches]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    showToast(TRANSLATIONS[lang].languageChanged);
  };

  const updateAppearance = (patch: Partial<AppearanceSettings>) => {
    setAppearance((prev) => ({ ...prev, ...patch }));
  };

  const resetAppearance = () => {
    setAppearance(DEFAULT_APPEARANCE);
    showToast(t.appearanceSaved);
  };

  const addRecentSearch = (q: FlightSearchQuery) => {
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (item) =>
          !(
            item.fromCode === q.fromCode &&
            item.toCode === q.toCode &&
            item.tripType === q.tripType &&
            item.cabinClass === q.cabinClass
          )
      );
      const entry: RecentSearchItem = {
        ...q,
        id: `rec-${Date.now()}`,
        searchedAt: new Date().toISOString(),
      };
      return [entry, ...filtered].slice(0, 6);
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  const addBooking = (booking: BookingRecord) => {
    setBookings((prev) => [booking, ...prev]);
  };

  const cancelBooking = (id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b))
    );
    showToast(t.bookingCancelledToast);
  };

  const runSearchAndNavigate = (patch: Partial<FlightSearchQuery>, autoSearch = true) => {
    const merged: FlightSearchQuery = {
      ...searchQuery,
      ...patch,
    };
    if (merged.fromCode === merged.toCode) {
      merged.fromCode = merged.toCode === 'TAS' ? 'IST' : 'TAS';
    }
    setSearchQuery(merged);
    if (autoSearch) {
      addRecentSearch(merged);
      setHasSearched(true);
    }
    setActiveTab('search');
  };

  return (
    <AppContext.Provider
      value={{
        language,
        isRtl,
        t,
        setLanguage,
        appearance,
        resolvedDark,
        updateAppearance,
        resetAppearance,
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        hasSearched,
        setHasSearched,
        recentSearches,
        addRecentSearch,
        clearRecentSearches,
        bookings,
        addBooking,
        cancelBooking,
        toastMessage,
        showToast,
        runSearchAndNavigate,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
