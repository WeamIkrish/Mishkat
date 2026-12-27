import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { I18nManager, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PlayerProvider } from '../audio/PlayerProvider';
import { initDb } from '../data/db';
import { quranFont } from '../generated/font';
import { SettingsProvider, useApp } from '../ui/settings';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);
SplashScreen.preventAutoHideAsync();
Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });

function Navigator() {
  const { c, isDark } = useApp();
  const titles: Record<string, string> = { reader: 'المصحف', search: 'البحث', bookmarks: 'العلامات', reciters: 'القراء', player: 'المشغل', settings: 'الإعدادات', 'adhkar/[category]': 'الأذكار', tasbih: 'التسبيح', about: 'حول التطبيق' };
  return <>
    <StatusBar style={isDark ? 'light' : 'dark'} />
    <Stack screenOptions={{ headerStyle: { backgroundColor: c.bg }, headerTintColor: c.text, contentStyle: { backgroundColor: c.bg }, headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      {Object.entries(titles).map(([name, title]) => <Stack.Screen key={name} name={name} options={{ title }} />)}
    </Stack>
  </>;
}

export default function Root() {
  const [fontsLoaded, fontError] = useFonts(quranFont ? { Qalun: quranFont } : {});
  const [db, setDb] = useState<{ ready: boolean; error?: string }>({ ready: false });
  useEffect(() => { try { initDb(); setDb({ ready: true }); } catch (e) { setDb({ ready: false, error: String(e) }); } }, []);
  const done = (db.ready && (fontsLoaded || !!fontError)) || !!db.error;
  useEffect(() => { if (done) SplashScreen.hideAsync(); }, [done]);
  if (db.error || fontError) return <Text style={{ margin: 40 }}>تعذر تشغيل التطبيق: {db.error ?? fontError?.message}</Text>;
  if (!done) return null;
  return <SafeAreaProvider><SettingsProvider><PlayerProvider><Navigator /></PlayerProvider></SettingsProvider></SafeAreaProvider>;
}
