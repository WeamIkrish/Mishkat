import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { adhkar, toggleFavorite } from '../../data/repo';
import { Button, Card, Screen, T, toArabicDigits as ar, useData } from '../../ui/kit';

export default function Category() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const [list, reload] = useData(() => adhkar(category), [category]);
  const [counts, setCounts] = useState<Record<number, number>>({});
  return <Screen>
    {!list.length && <Card><T bold>{category === 'favorites' ? 'لا توجد مفضلة' : 'المحتوى بانتظار المراجعة'}</T>
      {category !== 'favorites' && <T muted>لا تُعرض أذكار إلا من ملف مراجَع يذكر مصدر كل ذكر.</T>}</Card>}
    {list.map(a => <Card key={a.id}>
      <T size={22} style={{ lineHeight: 40 }}>{a.text}</T>
      <T muted size={13}>{a.reference}</T>
      <Button title={`${ar(counts[a.id] ?? 0)} / ${ar(a.repeat)}`} disabled={(counts[a.id] ?? 0) >= a.repeat} onPress={() => setCounts(x => ({ ...x, [a.id]: (x[a.id] ?? 0) + 1 }))} />
      <Button outline title="إعادة العداد" onPress={() => setCounts(x => ({ ...x, [a.id]: 0 }))} />
      <Button outline title={a.favorite ? '♥ في المفضلة' : '♡ أضف للمفضلة'} onPress={() => { toggleFavorite(a.id); reload(); }} />
    </Card>)}
  </Screen>;
}
