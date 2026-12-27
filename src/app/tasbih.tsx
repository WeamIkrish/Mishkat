import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { getKV, setKV } from '../data/db';
import { Button, Chips, Screen, toArabicDigits } from '../ui/kit';
import { useApp } from '../ui/settings';

const PHRASES: [string, string][] = ['سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله'].map(p => [p, p]);
export default function Tasbih() {
  const { c } = useApp();
  const [phrase, setPhrase] = useState(PHRASES[0][0]);
  const [count, setCount] = useState(() => Number(getKV('tasbih') ?? 0));
  const set = (n: number) => { setCount(n); setKV('tasbih', String(n)); };
  return <Screen>
    <Chips options={PHRASES} value={phrase} onChange={p => { setPhrase(p); set(0); }} />
    <Pressable accessibilityRole="button" accessibilityLabel="عدّ" onPress={() => set(count + 1)}
      style={{ alignSelf: 'center', width: 260, height: 260, borderRadius: 130, backgroundColor: c.primary, borderWidth: 6, borderColor: c.gold, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: c.onPrimary, fontSize: 64, fontWeight: '700' }}>{toArabicDigits(count)}</Text>
      <Text style={{ color: c.onPrimary, fontSize: 20 }}>{phrase}</Text>
    </Pressable>
    <Button outline title="تصفير" onPress={() => set(0)} />
  </Screen>;
}
