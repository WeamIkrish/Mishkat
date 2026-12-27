import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';
import { download, localUri, removeDownload } from '../audio/downloads';
import { surahTitle, usePlayer } from '../audio/PlayerProvider';
import { audioRows, ensureManifest } from '../audio/source';
import { RECITERS, type Reciter } from '../data/reciters';
import { Button, Card, Progress, Row, Screen, T, toArabicDigits as ar, useData } from '../ui/kit';

function ReciterCard({ r }: { r: Reciter }) {
  const { load, track, status } = usePlayer();
  const [rows, reload] = useData(() => audioRows(r.id), [r.id]);
  const [busy, setBusy] = useState<{ surah: number; ratio: number } | null>(null);
  const [error, setError] = useState('');
  const fetchList = async () => { try { setError(''); await ensureManifest(r); reload(); } catch (e) { setError(`تعذر جلب القائمة: ${e instanceof Error ? e.message : e}`); } };
  const save = async (surah: number) => {
    try { setError(''); setBusy({ surah, ratio: 0 }); await download(r.id, surah, ratio => setBusy({ surah, ratio })); }
    catch (e) { setError(`تعذر التنزيل: ${e instanceof Error ? e.message : e}`); }
    finally { setBusy(null); reload(); }
  };
  return <View style={{ gap: 10 }}>
    <Card>
      <T bold size={20}>{r.name}</T><T muted>قالون عن نافع</T>
      <Button outline title="صفحة المصدر" onPress={() => Linking.openURL(r.sourceUrl)} />
      {!r.approved ? <T>بانتظار التحقق من الرواية وإذن النشر، ولا يمكن تشغيله قبل ذلك.</T>
        : !rows.length && <Button title="عرض السور" onPress={fetchList} />}
      {!!error && <T>{error}</T>}
    </Card>
    {r.approved && rows.map(row => {
      const saved = !!localUri(r.id, row.surah);
      const current = track?.reciter === r.id && track.surah === row.surah;
      return <Card key={row.surah}>
        <Row title={surahTitle(row.surah)} sub={current ? (status.playing ? 'يُشغَّل الآن' : 'متوقف') : saved ? 'محمّلة' : `${ar(row.surah)}`} onPress={() => { load({ reciter: r.id, surah: row.surah }); router.push('/player'); }} />
        {busy?.surah === row.surah ? <Progress value={busy.ratio} />
          : <Button outline disabled={!!busy} title={saved ? 'حذف التنزيل' : 'تنزيل'} onPress={() => { if (saved) { removeDownload(r.id, row.surah); reload(); } else save(row.surah); }} />}
      </Card>;
    })}
  </View>;
}
export default function Reciters() {
  return <Screen>{RECITERS.map(r => <ReciterCard key={r.id} r={r} />)}</Screen>;
}
