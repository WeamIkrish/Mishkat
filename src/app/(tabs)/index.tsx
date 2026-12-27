import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { surahTitle, usePlayer } from '../../audio/PlayerProvider';
import { getKV } from '../../data/db';
import { RECITERS } from '../../data/reciters';
import { khatmahs, pageCount, pagesToday, verse } from '../../data/repo';
import { hijri } from '../../lib/hijri';
import { plan } from '../../lib/khatmah';
import { Button, Card, Progress, Row, Screen, T, toArabicDigits, useData } from '../../ui/kit';
import { useApp } from '../../ui/settings';

export default function Home() {
  const { settings, c } = useApp();
  const { recent, load } = usePlayer();
  const [d] = useData(() => {
    const total = pageCount(); const k = khatmahs().find(x => !x.finished);
    const last = Number(getKV('last_verse'));
    return { last: last ? verse(last) : null, today: pagesToday(), target: k && total ? plan(total, k.days, k.start, k.completed).target : 0, k, total };
  });
  return <Screen>
    <Card accent>
      <Text style={{ color: c.gold, fontSize: 26, fontWeight: '700', textAlign: 'left' }}>السلام عليكم ورحمة الله</Text>
      <Text style={{ color: '#FFFFFF', textAlign: 'left' }}>{toArabicDigits(hijri(new Date(), settings.hijriOffset).label)} · تقويم حسابي</Text>
    </Card>
    <Card>
      <T bold>ورد اليوم</T>
      <T muted>{d.target ? `${toArabicDigits(d.today)} من ${toArabicDigits(d.target)} صفحة` : `قرأت اليوم ${toArabicDigits(d.today)} صفحة`}</T>
      {d.target ? <Progress value={d.today / d.target} /> : null}
      {d.k && d.total ? <><T muted size={13}>تقدم الختمة: {d.k.name}</T><Progress value={d.k.completed / d.total} /></> : null}
    </Card>
    <Card>
      <T bold>آخر موضع قراءة</T>
      <T muted>{d.last ? `${d.last.name} · الآية ${toArabicDigits(d.last.ayah)} · الصفحة ${toArabicDigits(d.last.page)}` : 'لم تبدأ القراءة بعد'}</T>
      <Button title="متابعة القراءة" disabled={!d.last} onPress={() => router.push({ pathname: '/reader', params: { by: 'surah_id', value: d.last!.surah_id, focus: d.last!.id } })} />
    </Card>
    {recent.length > 0 && <Card><T bold>استمعت مؤخرًا</T>
      {recent.map(t => <View key={`${t.reciter}-${t.surah}`}><Button outline title={`${surahTitle(t.surah)} · ${RECITERS.find(r => r.id === t.reciter)?.name}`} onPress={() => { load(t); router.push('/player'); }} /></View>)}
    </Card>}
    <Row icon="book" title="المصحف الشريف" onPress={() => router.push('/mushaf')} />
    <Row icon="checkmark-done-circle" title="الختمة" onPress={() => router.push('/khatmah')} />
    <Row icon="sparkles" title="الأذكار" onPress={() => router.push('/adhkar')} />
    <Row icon="mic" title="القراء" onPress={() => router.push('/reciters')} />
  </Screen>;
}
