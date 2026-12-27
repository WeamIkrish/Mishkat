import { router } from 'expo-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList } from 'react-native';
import { searchVerses } from '../data/repo';
import { quranFont } from '../generated/font';
import { Card, Input, T, s, toArabicDigits } from '../ui/kit';

export default function Search() {
  const [q, setQ] = useState('');
  const key = useDeferredValue(q);
  const results = useMemo(() => searchVerses(key), [key]);
  return <FlatList data={results} keyExtractor={v => String(v.id)} contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled"
    ListHeaderComponent={<Input autoFocus placeholder="كلمة أو جزء من آية" value={q} onChangeText={setQ} />}
    ListEmptyComponent={<T muted>{q.length < 2 ? 'اكتب حرفين على الأقل. قد يختلف الرسم العثماني عن الإملاء المعتاد.' : 'لا نتائج'}</T>}
    renderItem={({ item }) => <Card onPress={() => router.push({ pathname: '/reader', params: { by: 'surah_id', value: item.surah_id, focus: item.id } })}>
      <T size={22} style={{ fontFamily: quranFont ? 'Qalun' : undefined, lineHeight: 44 }}>{item.text}</T>
      <T muted size={13}>{item.name} · {toArabicDigits(item.ayah)}</T>
    </Card>} />;
}
