import React, { useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { BookingModal } from './components/BookingModal';
import { FlightSearchScreen } from './components/FlightSearchScreen';
import { HomeScreen } from './components/HomeScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { TripsScreen } from './components/TripsScreen';
import { AppProvider, useApp } from './context/AppContext';
import { FlightOffer } from './types';

const AirwayShell: React.FC = () => {
  const { activeTab, setActiveTab, toastMessage } = useApp();
  const [selectedOffer, setSelectedOffer] = useState<FlightOffer | null>(null);

  return (
    <div
      className="min-h-[100dvh] w-full flex justify-center sm:py-5 sm:px-4"
      style={{ backgroundColor: 'var(--aw-bg)' }}
    >
      {/* Mobile App Container */}
      <div
        className="w-full max-w-[440px] min-h-[100dvh] sm:min-h-[820px] sm:max-h-[900px] sm:rounded-[38px] sm:border sm:shadow-2xl flex flex-col relative overflow-hidden"
        style={{
          backgroundColor: 'var(--aw-bg)',
          borderColor: 'var(--aw-border)',
          color: 'var(--aw-text)',
        }}
      >
        {/* Toast Notification */}
        {toastMessage && (
          <div
            className="fixed sm:absolute top-4 left-1/2 z-50 px-4 py-2 rounded-full text-xs font-bold text-white shadow-lg animate-toast whitespace-nowrap max-w-[90%] truncate"
            style={{ backgroundColor: 'var(--aw-navy)' }}
          >
            {toastMessage}
          </div>
        )}

        {/* Scrollable Screen Viewport */}
        <main className="flex-1 overflow-y-auto no-scrollbar">
          {activeTab === 'home' && <HomeScreen />}
          {activeTab === 'search' && (
            <FlightSearchScreen onSelectOffer={(offer) => setSelectedOffer(offer)} />
          )}
          {activeTab === 'trips' && <TripsScreen />}
          {activeTab === 'settings' && <SettingsScreen />}
        </main>

        {/* Sticky Native Bottom Bar */}
        <BottomNav />

        {/* Booking Flow Modal */}
        <BookingModal
          offer={selectedOffer}
          onClose={() => setSelectedOffer(null)}
          onBookingCompleted={() => setActiveTab('trips')}
        />
      </div>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AirwayShell />
    </AppProvider>
  );
}

export default App;
