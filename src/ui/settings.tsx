import { createContext, useContext, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { getKV, setKV } from '../data/db';

export type Settings = { theme: 'system' | 'light' | 'dark'; fontSize: number; readerMode: 'text' | 'page'; hijriOffset: number; reminderHour: number | null };
const DEFAULTS: Settings = { theme: 'system', fontSize: 28, readerMode: 'text', hijriOffset: 0, reminderHour: null };
const light = { bg: '#F8F5ED', card: '#FFFFFF', text: '#252B27', muted: '#6B736D', primary: '#245B45', dark: '#183D30', gold: '#C6A66B', onPrimary: '#FFFFFF', border: '#E8E2D2' };
const night: typeof light = { bg: '#101713', card: '#19231E', text: '#ECE8DC', muted: '#9AA59E', primary: '#3D8467', dark: '#183D30', gold: '#C6A66B', onPrimary: '#FFFFFF', border: '#2A3830' };

function useSettingsState() {
  const system = useColorScheme();
  const [settings, set] = useState<Settings>(() => ({ ...DEFAULTS, ...JSON.parse(getKV('settings') ?? '{}') }));
  const update = (patch: Partial<Settings>) => set(s => { const n = { ...s, ...patch }; setKV('settings', JSON.stringify(n)); return n; });
  const isDark = settings.theme === 'dark' || (settings.theme === 'system' && system === 'dark');
  return { settings, update, isDark, c: isDark ? night : light };
}
const Ctx = createContext<ReturnType<typeof useSettingsState> | null>(null);
export const SettingsProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useSettingsState()}>{children}</Ctx.Provider>;
export const useApp = () => useContext(Ctx)!;
