import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { IconName } from '../../ui/kit';
import { useApp } from '../../ui/settings';

const TABS: [string, string, IconName][] = [['index', 'الرئيسية', 'home'], ['mushaf', 'المصحف', 'book'], ['khatmah', 'الختمة', 'checkmark-done-circle'], ['adhkar', 'الأذكار', 'sparkles'], ['more', 'المزيد', 'grid']];
export default function Layout() {
  const { c } = useApp();
  return <Tabs screenOptions={{ headerStyle: { backgroundColor: c.bg }, headerTintColor: c.text, sceneStyle: { backgroundColor: c.bg }, tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border }, tabBarActiveTintColor: c.gold, tabBarInactiveTintColor: c.muted }}>
    {TABS.map(([name, title, icon]) => <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color, size }) => <Ionicons name={icon} color={color as string} size={size} /> }} />)}
  </Tabs>;
}
