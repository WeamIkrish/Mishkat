import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, View } from 'react-native';
import { divisions, surahs } from '../../data/repo';
import { normalizeArabic } from '../../lib/quran';
import { Chips, Input, NoQuran, Row, T, s, toArabicDigits, useData } from '../../ui/kit';

type Tab = 'surah_id' | 'juz' | 'hizb' | 'page';
export default function Mushaf() {
  const [tab, setTab] = useState<Tab>('surah_id');
  const [q, setQ] = useState('');
  const [all] = useData(() => ({ surah_id: surahs(), juz: divisions('juz'), hizb: divisions('hizb'), page: divisions('pages') }));
  if (!all.surah_id.length) return <View style={s.screen}><NoQuran /></View>;
  const label = { surah_id: '', juz: 'الجزء', hizb: 'الحزب', page: 'الصفحة' }[tab];
  const items = all[tab].map(x => ({
    id: x.id,
    title: tab === 'surah_id' ? x.name : `${label} ${toArabicDigits(x.id)}`,
    sub: 'verse_count' in x ? `${toArabicDigits(x.verse_count)} آية` : `يبدأ من ${x.name} · ${toArabicDigits(x.ayah)}`,
  })).filter(x => !q || normalizeArabic(x.title).includes(normalizeArabic(q)) || String(x.id) === q || toArabicDigits(x.id) === q);
  return <FlatList contentContainerStyle={s.screen} data={items} keyExtractor={x => `${tab}${x.id}`}
    ListHeaderComponent={<View style={{ gap: 10 }}>
      <Chips<Tab> options={[['surah_id', 'السور'], ['juz', 'الأجزاء'], ['hizb', 'الأحزاب'], ['page', 'الصفحات']]} value={tab} onChange={v => { setTab(v); setQ(''); }} />
      <Input placeholder="اسم السورة أو الرقم" value={q} onChangeText={setQ} />
      <Row icon="search" title="البحث في الآيات" onPress={() => router.push('/search')} />
    </View>}
    ListEmptyComponent={<T muted>{(tab === 'hizb' || tab === 'juz') && !q ? 'ملف المجمع لا يحدد بدايات الأجزاء والأحزاب' : 'لا نتائج'}</T>}
    renderItem={({ item }) => <Row title={item.title} sub={item.sub} onPress={() => router.push({ pathname: '/reader', params: { by: tab, value: item.id } })} />} />;
}
