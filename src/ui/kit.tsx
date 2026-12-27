import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState, type ComponentProps, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextProps } from 'react-native';
import { useApp } from './settings';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export const toArabicDigits = (n: number | string) => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

/** Re-reads data whenever the screen gains focus; call reload() after a write. */
export function useData<T>(read: () => T, deps: unknown[] = []): [T, () => void] {
  const [data, setData] = useState(read);
  const reload = useCallback(() => setData(read()), deps);
  useFocusEffect(useCallback(() => { reload(); }, [reload]));
  return [data, reload];
}
export function T({ style, muted, size = 16, bold, ...p }: TextProps & { muted?: boolean; size?: number; bold?: boolean }) {
  const { c } = useApp();
  return <Text {...p} style={[{ color: muted ? c.muted : c.text, fontSize: size, fontWeight: bold ? '700' : '400', writingDirection: 'rtl', textAlign: 'left' }, style]} />;
}
export function Screen({ children }: { children: ReactNode }) {
  const { c } = useApp();
  return <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled">{children}</ScrollView>;
}
export function Card({ children, onPress, accent }: { children: ReactNode; onPress?: () => void; accent?: boolean }) {
  const { c } = useApp();
  return <Pressable disabled={!onPress} onPress={onPress} accessibilityRole={onPress ? 'button' : undefined}
    style={({ pressed }) => [s.card, { backgroundColor: accent ? c.dark : c.card, borderColor: accent ? c.gold : c.border, opacity: pressed ? 0.85 : 1 }]}>{children}</Pressable>;
}
export function Row({ icon, title, sub, onPress, right }: { icon?: IconName; title: string; sub?: string; onPress?: () => void; right?: ReactNode }) {
  const { c } = useApp();
  return <Card onPress={onPress}><View style={s.row}>
    {icon && <Ionicons name={icon} size={22} color={c.gold} />}
    <View style={{ flex: 1 }}><T bold>{title}</T>{sub ? <T muted size={13}>{sub}</T> : null}</View>
    {right}
  </View></Card>;
}
export function Button({ title, onPress, outline, disabled }: { title: string; onPress: () => void; outline?: boolean; disabled?: boolean }) {
  const { c } = useApp();
  return <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
    style={[s.button, { backgroundColor: outline ? 'transparent' : c.primary, borderColor: c.primary, opacity: disabled ? 0.4 : 1 }]}>
    <Text style={{ color: outline ? c.text : c.onPrimary, fontWeight: '700' }}>{title}</Text></Pressable>;
}
export const Chips = <V extends string | number>({ options, value, onChange }: { options: [V, string][]; value: V; onChange: (v: V) => void }) =>
  <View style={s.wrap}>{options.map(([v, label]) => <Button key={v} title={label} outline={v !== value} onPress={() => onChange(v)} />)}</View>;
export function Input(p: ComponentProps<typeof TextInput>) {
  const { c } = useApp();
  return <TextInput placeholderTextColor={c.muted} {...p} style={[s.input, { color: c.text, backgroundColor: c.card, borderColor: c.border }]} />;
}
export function Progress({ value }: { value: number }) {
  const { c } = useApp();
  return <View style={[s.track, { backgroundColor: c.border }]}><View style={{ width: `${Math.round(Math.min(1, value) * 100)}%`, height: '100%', backgroundColor: c.gold }} /></View>;
}
export function NoQuran() {
  return <Card><T bold size={18}>لم يُستورد نص المصحف بعد</T>
    <T muted>لا يتضمن التطبيق أي نص قرآني حتى تُستورد ملفات رواية قالون الرسمية من مجمع الملك فهد. الطريقة مشروحة في ملف README.</T></Card>;
}
export const s = StyleSheet.create({
  screen: { padding: 16, gap: 12, width: '100%', maxWidth: 720, alignSelf: 'center' },
  card: { borderRadius: 18, padding: 16, borderWidth: StyleSheet.hairlineWidth, gap: 8, boxShadow: '0 2px 10px rgba(0,0,0,0.06)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { borderRadius: 12, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 16, alignItems: 'center' },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 16, writingDirection: 'rtl' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
});
