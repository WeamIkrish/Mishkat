import { router } from 'expo-router';
import { useState } from 'react';
import { bookmarks, editBookmark, removeBookmark, type Bookmark } from '../data/repo';
import { Button, Card, Input, Row, Screen, T, toArabicDigits, useData } from '../ui/kit';

function Item({ b, reload }: { b: Bookmark; reload: () => void }) {
  const [open, setOpen] = useState(false);
  const [folder, setFolder] = useState(b.folder);
  const [note, setNote] = useState(b.note);
  return <Card>
    <Row title={`${b.name} · ${toArabicDigits(b.ayah)}`} sub={`${b.folder}${b.note ? ' — ' + b.note : ''}`} onPress={() => router.push({ pathname: '/reader', params: { by: 'surah_id', value: b.surah_id, focus: b.id } })} />
    <Button outline title={open ? 'إلغاء' : 'تعديل'} onPress={() => setOpen(!open)} />
    {open && <>
      <Input value={folder} onChangeText={setFolder} placeholder="المجلد" />
      <Input value={note} onChangeText={setNote} placeholder="ملاحظة" multiline />
      <Button title="حفظ" onPress={() => { editBookmark(b.bid, folder, note); setOpen(false); reload(); }} />
      <Button outline title="حذف العلامة" onPress={() => { removeBookmark(b.bid); reload(); }} />
    </>}
  </Card>;
}
export default function Bookmarks() {
  const [list, reload] = useData(bookmarks);
  return <Screen>{list.length ? list.map(b => <Item key={b.bid} b={b} reload={reload} />) : <T muted>لا توجد علامات. اضغط على آية في المصحف لإضافتها.</T>}</Screen>;
}
