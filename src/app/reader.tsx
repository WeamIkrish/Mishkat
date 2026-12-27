import * as Clipboard from 'expo-clipboard';
import { useKeepAwake } from 'expo-keep-awake';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Share, Text, useWindowDimensions, View } from 'react-native';
import { setKV } from '../data/db';
import { addBookmark, markPageRead, pageCount, pageLines, verse, versesBy, type VerseRow } from '../data/repo';
import { quranFont } from '../generated/font';
import { Button, Card, Chips, NoQuran, Screen, T, s, toArabicDigits as ar } from '../ui/kit';
import { useApp } from '../ui/settings';

type By = 'surah_id' | 'page';

export default function Reader() {
  const params = useLocalSearchParams<{ by: By; value: string; focus?: string }>();
  const by: By = params.by === 'page' ? 'page' : 'surah_id';
  const { c, settings, update } = useApp();
  const { width } = useWindowDimensions();
  const start = () => {
    const first = params.focus ? verse(Number(params.focus)) : versesBy(by, Number(params.value ?? 1))[0];
    return { surah: first?.surah_id ?? 1, page: by === 'page' ? Number(params.value) : first?.page ?? 1 };
  };
  const [at, setAt] = useState(start);
  const [selected, setSelected] = useState<VerseRow | null>(null);
  const list = useRef<FlatList<VerseRow>>(null);
  const touch = useRef({ x: 0, y: 0 });
  useKeepAwake();
  const pageMode = settings.readerMode === 'page' || by === 'page';
  const verses = pageMode ? [] : versesBy('surah_id', at.surah);
  const lines = pageMode ? pageLines(at.page) : [];
  const total = pageCount();
  const remember = (id: number) => setKV('last_verse', String(id));
  useEffect(() => {
    const id = pageMode ? lines.flatMap(l => (l.kind === 'text' ? l.parts : []))[0]?.[0] : Number(params.focus) || verses[0]?.id;
    if (id) remember(id);
  }, [at, pageMode]);

  if (!total) return <Screen><NoQuran /></Screen>;
  const font = quranFont ? 'Qalun' : undefined;
  const lineSize = Math.min(width, 720) / 17;
  const quran = (size: number) => ({ color: c.text, fontFamily: font, fontSize: size, lineHeight: size * 2.1, writingDirection: 'rtl' as const, textAlign: 'center' as const });
  const quoted = (v: VerseRow) => `${v.text}\n[${v.name}: ${v.ayah}] رواية قالون عن نافع`;
  const go = (d: number) => {
    setSelected(null);
    setAt(x => (pageMode ? { ...x, page: x.page + d } : { ...x, surah: x.surah + d }));
    list.current?.scrollToOffset({ offset: 0, animated: false });
  };
  // Mushaf direction: dragging left to right turns to the next page.
  const swipe = (x: number, y: number) => {
    const dx = x - touch.current.x;
    if (Math.abs(dx) < 70 || Math.abs(dx) < 2 * Math.abs(y - touch.current.y)) return;
    const d = dx > 0 ? 1 : -1;
    if (at.page + d >= 1 && at.page + d <= total) go(d);
  };
  const nav = <View style={[s.row, { justifyContent: 'space-between' }]}>
    <Button outline title="السابق" disabled={pageMode ? at.page <= 1 : at.surah <= 1} onPress={() => go(-1)} />
    {pageMode && <T muted>{ar(at.page)}</T>}
    <Button outline title="التالي" disabled={pageMode ? at.page >= total : at.surah >= 114} onPress={() => go(1)} />
  </View>;
  const header = <View style={{ gap: 8 }}>
    {by !== 'page' && <Chips options={[['text', 'آية آية'], ['page', 'صفحة المصحف']]} value={settings.readerMode} onChange={readerMode => {
      if (readerMode === 'page') setAt(x => ({ ...x, page: versesBy('surah_id', x.surah)[0]?.page ?? x.page }));
      update({ readerMode });
    }} />}
    {!pageMode && <View style={s.wrap}>
      <Button outline title="أ−" onPress={() => update({ fontSize: Math.max(20, settings.fontSize - 2) })} />
      <Button outline title="أ+" onPress={() => update({ fontSize: Math.min(48, settings.fontSize + 2) })} />
    </View>}
    {!pageMode && verses[0]?.basmala ? <Text style={quran(settings.fontSize)}>{verses[0].basmala}</Text> : null}
  </View>;
  const focus = verses.findIndex(v => v.id === Number(params.focus));

  return <View style={{ flex: 1, backgroundColor: c.bg }}>
    <Stack.Screen options={{ title: pageMode ? `الصفحة ${ar(at.page)}` : verses[0]?.name ?? '' }} />
    {pageMode ? <Screen>
      {header}
      <View onTouchStart={e => { touch.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }; }} onTouchEnd={e => swipe(e.nativeEvent.pageX, e.nativeEvent.pageY)}
        style={[s.card, { backgroundColor: c.card, borderColor: c.gold, paddingHorizontal: 8, gap: 0 }]}>
        {lines.map((l, i) => <Text key={`${at.page}-${i}`} numberOfLines={1} adjustsFontSizeToFit style={[quran(lineSize), l.kind === 'surah' && { color: c.gold }]}>
          {l.kind !== 'text' ? l.text : l.parts.map(([id, t], j) => <Text key={id} onPress={() => { setSelected(verse(id)); remember(id); }}
            style={selected?.id === id ? { backgroundColor: c.gold + '55' } : undefined}>{j ? ' ' : ''}{t}</Text>)}
        </Text>)}
      </View>
      <Button title="أتممت هذه الصفحة" onPress={() => { markPageRead(at.page); Alert.alert('تم تسجيل الصفحة', `الصفحة ${ar(at.page)}`); }} />
      {nav}
    </Screen> : <FlatList ref={list} key={at.surah} data={verses} keyExtractor={v => String(v.id)} contentContainerStyle={s.screen}
      initialScrollIndex={focus > 0 ? focus : undefined}
      onScrollToIndexFailed={({ index, averageItemLength }) => list.current?.scrollToOffset({ offset: index * averageItemLength })}
      ListHeaderComponent={header}
      renderItem={({ item }) => <Card onPress={() => { setSelected(item); remember(item.id); }}>
        <Text style={[quran(settings.fontSize), selected?.id === item.id && { backgroundColor: c.gold + '33' }]}>{item.text}</Text>
      </Card>}
      ListFooterComponent={nav} />}
    {selected && <View style={[s.wrap, { padding: 12, backgroundColor: c.card }]}>
      <Button title="علامة" onPress={() => { addBookmark(selected.id); setSelected(null); }} />
      <Button outline title="نسخ" onPress={() => { Clipboard.setStringAsync(quoted(selected)); setSelected(null); }} />
      <Button outline title="مشاركة" onPress={() => Share.share({ message: quoted(selected) })} />
      <Button outline title="إغلاق" onPress={() => setSelected(null)} />
    </View>}
  </View>;
}
