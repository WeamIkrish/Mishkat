import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { addKhatmah, history, khatmahs, pageCount, removeKhatmah, setKhatmahPages } from '../../data/repo';
import { plan } from '../../lib/khatmah';
import { Button, Card, Chips, Input, NoQuran, Progress, Screen, T, toArabicDigits as ar, useData } from '../../ui/kit';

export default function KhatmahScreen() {
  const [name, setName] = useState('');
  const [days, setDays] = useState('30');
  const [data, reload] = useData(() => ({ list: khatmahs(), total: pageCount(), log: history() }));
  if (!data.total) return <Screen><NoQuran /></Screen>;
  const n = parseInt(days, 10);
  return <Screen>
    <Card><T bold size={18}>ختمة جديدة</T>
      <Input placeholder="اسم الختمة" value={name} onChangeText={setName} />
      <Chips options={[['7', '٧ أيام'], ['30', '٣٠ يومًا'], ['60', '٦٠ يومًا']]} value={days} onChange={setDays} />
      <Input placeholder="عدد الأيام" keyboardType="number-pad" value={days} onChangeText={setDays} />
      <Button title="ابدأ" disabled={!(n > 0 && n <= 3650)} onPress={() => { addKhatmah(name.trim() || 'ختمتي', n); setName(''); reload(); }} />
    </Card>
    {data.list.map(k => {
      const p = plan(data.total, k.days, k.start, k.completed);
      const set = (v: number) => { setKhatmahPages(k, v); reload(); };
      return <Card key={k.id}>
        <T bold size={18}>{k.name}{k.finished ? ' ✓' : ''}</T>
        <Progress value={p.percent} />
        <T>{ar(Math.round(p.percent * 100))}٪ · أتممت {ar(k.completed)} صفحة · بقي {ar(p.remaining)}</T>
        {k.finished ? <T muted>اكتملت في {ar(k.finished)}</T> : <>
          <T muted>ورد اليوم {ar(p.target)} صفحة · الأيام المتبقية {ar(p.daysLeft)}</T>
          <Button title="اقرأ الصفحة التالية" onPress={() => router.push({ pathname: '/reader', params: { by: 'page', value: k.completed + 1 } })} />
          <Button outline title="+ صفحة" onPress={() => set(k.completed + 1)} />
          <Button outline title="تراجع صفحة" onPress={() => set(k.completed - 1)} />
        </>}
        <Button outline title="حذف" onPress={() => Alert.alert('حذف الختمة؟', k.name, [{ text: 'إلغاء', style: 'cancel' }, { text: 'حذف', style: 'destructive', onPress: () => { removeKhatmah(k.id); reload(); } }])} />
      </Card>;
    })}
    <Card><T bold>سجل القراءة</T>
      {data.log.length ? data.log.map(h => <T key={h.day} muted>{ar(h.day)} · {ar(h.n)} صفحة</T>) : <T muted>لا يوجد سجل بعد</T>}
    </Card>
  </Screen>;
}
