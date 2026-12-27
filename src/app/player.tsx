import { useState } from 'react';
import { Pressable, View, type GestureResponderEvent } from 'react-native';
import { surahTitle, usePlayer } from '../audio/PlayerProvider';
import { RECITERS } from '../data/reciters';
import { Button, Card, Progress, Screen, T, s, toArabicDigits } from '../ui/kit';

const time = (n: number) => toArabicDigits(`${Math.floor((n || 0) / 60)}:${String(Math.floor((n || 0) % 60)).padStart(2, '0')}`);
export default function Player() {
  const p = usePlayer();
  const [width, setWidth] = useState(1);
  if (!p.track) return <Screen><T muted>{p.error ?? 'لم تختر تلاوة بعد'}</T></Screen>;
  // The bar is kept left-to-right so that a touch position maps directly to time.
  const scrub = (e: GestureResponderEvent) => p.seek((e.nativeEvent.locationX / width) * p.status.duration);
  return <Screen>
    <Card>
      <T bold size={26}>{surahTitle(p.track.surah)}</T>
      <T muted>{RECITERS.find(r => r.id === p.track!.reciter)?.name} · قالون عن نافع</T>
      <View style={{ direction: 'ltr', gap: 4 }}>
        <Pressable onPress={scrub} onLayout={e => setWidth(e.nativeEvent.layout.width)} style={{ paddingVertical: 14 }}>
          <View pointerEvents="none"><Progress value={p.status.duration ? p.status.currentTime / p.status.duration : 0} /></View>
        </Pressable>
        <View style={[s.row, { justifyContent: 'space-between' }]}><T muted>{time(p.status.currentTime)}</T><T muted>{time(p.status.duration)}</T></View>
      </View>
      {p.status.isBuffering && <T muted>جارٍ التحميل…</T>}
      {!!p.error && <T>{p.error}</T>}
      <Button title={p.status.playing ? 'إيقاف مؤقت' : 'تشغيل'} onPress={p.toggle} />
      <View style={s.wrap}>
        <Button outline title="السورة السابقة" onPress={() => p.step(-1)} />
        <Button outline title="السورة التالية" onPress={() => p.step(1)} />
        <Button outline title="−١٥ ث" onPress={() => p.seek(p.status.currentTime - 15)} />
        <Button outline title="+١٥ ث" onPress={() => p.seek(p.status.currentTime + 15)} />
        <Button outline title={`السرعة ${toArabicDigits(p.rate)}×`} onPress={p.cycleRate} />
        <Button outline={!p.repeat} title="تكرار السورة" onPress={p.toggleRepeat} />
      </View>
    </Card>
  </Screen>;
}
