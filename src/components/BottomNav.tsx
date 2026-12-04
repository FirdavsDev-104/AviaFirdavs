import React from 'react';
import { Home, Plane, Search, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppTab } from '../types';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, t, bookings } = useApp();
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;

  const items: { id: AppTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: t.navHome, icon: <Home className="w-5 h-5" /> },
    { id: 'search', label: t.navSearch, icon: <Search className="w-5 h-5" /> },
    {
      id: 'trips',
      label: t.navTrips,
      icon: <Plane className="w-5 h-5 rtl-flip" />,
      badge: confirmedCount > 0 ? confirmedCount : undefined,
    },
    { id: 'settings', label: t.navSettings, icon: <SlidersHorizontal className="w-5 h-5" /> },
  ];

  return (
    <nav
      className="sticky bottom-0 z-30 border-t px-2 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] backdrop-blur-xl transition-colors"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--aw-surface) 90%, transparent)',
        borderColor: 'var(--aw-border)',
      }}
    >
      <div className="grid grid-cols-4 gap-1">
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className="relative flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-200 cursor-pointer"
              style={{
                color: active ? 'var(--aw-accent)' : 'var(--aw-text-muted)',
                backgroundColor: active ? 'var(--aw-accent-soft)' : 'transparent',
              }}
            >
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span
                    className="absolute -top-1.5 -end-2 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                    style={{ backgroundColor: 'var(--aw-accent)' }}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[11px] mt-1 leading-tight truncate max-w-full ${
                  active ? 'font-bold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
