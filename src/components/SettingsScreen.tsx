import React from 'react';
import {
  Check,
  Globe,
  Monitor,
  Moon,
  Palette,
  Plane,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { ACCENT_PALETTES, useApp } from '../context/AppContext';
import { LANGUAGES } from '../i18n/translations';
import {
  AccentColorId,
  ButtonShapeStyle,
  CardRadiusStyle,
  CardSurfaceStyle,
  InterfaceThemeId,
  ThemeMode,
} from '../types';

export const SettingsScreen: React.FC = () => {
  const {
    t,
    language,
    isRtl,
    setLanguage,
    appearance,
    updateAppearance,
    resetAppearance,
    showToast,
  } = useApp();

  const handleAppearanceChange = (patch: Parameters<typeof updateAppearance>[0]) => {
    updateAppearance(patch);
    showToast(t.appearanceSaved);
  };

  const themeModes: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: t.modeLight, icon: <Sun className="w-4 h-4" /> },
    { id: 'dark', label: t.modeDark, icon: <Moon className="w-4 h-4" /> },
    { id: 'system', label: t.modeSystem, icon: <Monitor className="w-4 h-4" /> },
  ];

  const interfaceThemes: {
    id: InterfaceThemeId;
    label: string;
    swatches: [string, string, string];
  }[] = [
    {
      id: 'classic-sky',
      label: t.themeClassicSky,
      swatches: ['#F3F7FC', '#1D63FF', '#0A1628'],
    },
    {
      id: 'midnight-navy',
      label: t.themeMidnightNavy,
      swatches: ['#040914', '#3B82F6', '#0B162C'],
    },
    {
      id: 'royal-gold',
      label: t.themeRoyalGold,
      swatches: ['#F8F6F1', '#D4AF37', '#0D192E'],
    },
    {
      id: 'arctic-minimal',
      label: t.themeArcticMinimal,
      swatches: ['#F6F8FA', '#0F172A', '#94A3B8'],
    },
  ];

  const accents: { id: AccentColorId; label: string }[] = [
    { id: 'azure', label: t.accentAzure },
    { id: 'gold', label: t.accentGold },
    { id: 'emerald', label: t.accentEmerald },
    { id: 'indigo', label: t.accentIndigo },
    { id: 'coral', label: t.accentCoral },
    { id: 'teal', label: t.accentTeal },
  ];

  const cardRadii: { id: CardRadiusStyle; label: string }[] = [
    { id: 'soft', label: t.radiusSoft },
    { id: 'pill', label: t.radiusPill },
    { id: 'sharp', label: t.radiusSharp },
  ];

  const cardSurfaces: { id: CardSurfaceStyle; label: string }[] = [
    { id: 'elevated', label: t.surfaceElevated },
    { id: 'glass', label: t.surfaceGlass },
    { id: 'outlined', label: t.surfaceOutlined },
  ];

  const buttonShapes: { id: ButtonShapeStyle; label: string }[] = [
    { id: 'pill', label: t.btnPill },
    { id: 'rounded', label: t.btnRounded },
    { id: 'square', label: t.btnSquare },
  ];

  return (
    <div className="px-4 pt-4 pb-8 space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold tracking-tight">{t.settingsTitle}</h1>
      </div>

      {/* Multi-Language Section */}
      <section className="aw-card p-4 space-y-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--aw-accent-soft)', color: 'var(--aw-accent)' }}
          >
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold">{t.languageSection}</h2>
            <p className="text-[11px]" style={{ color: 'var(--aw-text-muted)' }}>
              {t.languageDesc}
            </p>
          </div>
        </div>

        {isRtl && (
          <div
            className="p-2.5 rounded-xl text-xs font-semibold"
            style={{
              backgroundColor: 'var(--aw-accent-soft)',
              color: 'var(--aw-accent)',
            }}
          >
            {t.rtlActiveNote}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          {LANGUAGES.map((lang) => {
            const active = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className="p-2.5 rounded-2xl border flex items-center justify-between text-start transition cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--aw-accent-soft)' : 'var(--aw-bg)',
                  borderColor: active ? 'var(--aw-accent)' : 'var(--aw-border)',
                }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base leading-none">{lang.flag}</span>
                  <span className="text-xs font-bold truncate">{lang.nativeName}</span>
                </div>
                {active && (
                  <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--aw-accent)' }} />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Appearance Studio */}
      <section className="aw-card p-4 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--aw-accent-soft)', color: 'var(--aw-accent)' }}
            >
              <Palette className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-extrabold">{t.appearanceSection}</h2>
          </div>

          <button
            type="button"
            onClick={resetAppearance}
            className="text-[11px] font-bold inline-flex items-center gap-1 opacity-80 hover:opacity-100 cursor-pointer"
            style={{ color: 'var(--aw-accent)' }}
          >
            <RotateCcw className="w-3 h-3" />
            {t.resetAppearance}
          </button>
        </div>

        {/* Theme Mode: Light / Dark / System */}
        <div className="space-y-2">
          <div className="text-xs font-bold" style={{ color: 'var(--aw-text-muted)' }}>
            {t.themeModeLabel}
          </div>
          <div
            className="grid grid-cols-3 p-1 rounded-2xl gap-1"
            style={{ backgroundColor: 'var(--aw-surface-muted)' }}
          >
            {themeModes.map((m) => {
              const active = appearance.themeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleAppearanceChange({ themeMode: m.id })}
                  className="py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--aw-surface)' : 'transparent',
                    color: active ? 'var(--aw-accent)' : 'var(--aw-text-muted)',
                  }}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interface Themes */}
        <div className="space-y-2">
          <div className="text-xs font-bold" style={{ color: 'var(--aw-text-muted)' }}>
            {t.interfaceThemeLabel}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {interfaceThemes.map((th) => {
              const active = appearance.interfaceTheme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => handleAppearanceChange({ interfaceTheme: th.id })}
                  className="p-3 rounded-2xl border text-start transition cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--aw-accent-soft)' : 'var(--aw-bg)',
                    borderColor: active ? 'var(--aw-accent)' : 'var(--aw-border)',
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex -space-x-1">
                      {th.swatches.map((hex, i) => (
                        <span
                          key={i}
                          className="w-4 h-4 rounded-full border border-white/60"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    {active && <Check className="w-3.5 h-3.5" style={{ color: 'var(--aw-accent)' }} />}
                  </div>
                  <div className="text-xs font-bold truncate">{th.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accent Color */}
        <div className="space-y-2">
          <div className="text-xs font-bold" style={{ color: 'var(--aw-text-muted)' }}>
            {t.accentColorLabel}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {accents.map((acc) => {
              const active = appearance.accentColor === acc.id;
              const hex = ACCENT_PALETTES[acc.id].primary;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => handleAppearanceChange({ accentColor: acc.id })}
                  className="p-2 rounded-2xl border flex items-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--aw-accent-soft)' : 'var(--aw-bg)',
                    borderColor: active ? hex : 'var(--aw-border)',
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: hex }}
                  >
                    {active && <Check className="w-2.5 h-2.5 text-white" />}
                  </span>
                  <span className="text-[11px] font-bold truncate">{acc.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Card Appearance: Radius + Surface */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold" style={{ color: 'var(--aw-text-muted)' }}>
            {t.cardStyleLabel}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {cardRadii.map((r) => {
              const active = appearance.cardRadius === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleAppearanceChange({ cardRadius: r.id })}
                  className="py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--aw-accent-soft)' : 'var(--aw-bg)',
                    borderColor: active ? 'var(--aw-accent)' : 'var(--aw-border)',
                    color: active ? 'var(--aw-accent)' : 'var(--aw-text)',
                  }}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {cardSurfaces.map((s) => {
              const active = appearance.cardSurface === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleAppearanceChange({ cardSurface: s.id })}
                  className="py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--aw-accent-soft)' : 'var(--aw-bg)',
                    borderColor: active ? 'var(--aw-accent)' : 'var(--aw-border)',
                    color: active ? 'var(--aw-accent)' : 'var(--aw-text)',
                  }}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Button Style */}
        <div className="space-y-2">
          <div className="text-xs font-bold" style={{ color: 'var(--aw-text-muted)' }}>
            {t.buttonStyleLabel}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {buttonShapes.map((b) => {
              const active = appearance.buttonShape === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleAppearanceChange({ buttonShape: b.id })}
                  className="py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--aw-accent-soft)' : 'var(--aw-bg)',
                    borderColor: active ? 'var(--aw-accent)' : 'var(--aw-border)',
                    color: active ? 'var(--aw-accent)' : 'var(--aw-text)',
                  }}
                >
                  {b.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Card & Button Preview */}
        <div className="space-y-2 pt-1">
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--aw-text-muted)' }}>
            {t.livePreview}
          </div>
          <div className="aw-card p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
                style={{ backgroundColor: 'var(--aw-accent)' }}
              >
                <Plane className="w-4 h-4 rtl-flip" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">TAS → IST</div>
                <div className="text-[11px]" style={{ color: 'var(--aw-text-muted)' }}>
                  AIRWAY · $304
                </div>
              </div>
            </div>
            <button
              type="button"
              className="aw-btn aw-btn-primary px-4 py-2 text-xs font-bold shrink-0 cursor-pointer"
            >
              {t.bookNow}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
