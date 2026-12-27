import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAudioPlayer, setAudioModeAsync, useAudioPlayerStatus } from 'expo-audio';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { RECITERS } from '../data/reciters';
import { surahs } from '../data/repo';
import { localUri } from './downloads';
import { audioRow, ensureManifest } from './source';

type Track = { reciter: string; surah: number };
const RESUME = 'player.resume';
const player = createAudioPlayer(null, { updateInterval: 500 });
export const surahTitle = (n: number) => surahs().find(s => s.id === n)?.name ?? `سورة رقم ${n}`;

function usePlayerState() {
  const status = useAudioPlayerStatus(player);
  const [track, setTrack] = useState<Track | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [repeat, setRepeat] = useState(false);
  const [rate, setRateState] = useState(1);
  const [recent, setRecent] = useState<Track[]>([]);
  const pendingSeek = useRef(0);

  const load = useCallback(async (t: Track, at = 0, autoplay = true) => {
    const reciter = RECITERS.find(r => r.id === t.reciter);
    if (!reciter?.approved) { setError('هذا القارئ لم يُعتمد بعد'); return; }
    try {
      setError(null);
      let uri = localUri(t.reciter, t.surah);
      if (!uri) { await ensureManifest(reciter); uri = audioRow(t.reciter, t.surah)!.url; }
      pendingSeek.current = at;
      player.replace({ uri });
      player.setActiveForLockScreen(true, { title: surahTitle(t.surah), artist: `${reciter.name} · قالون عن نافع` }, { showSeekBackward: true, showSeekForward: true });
      setTrack(t);
      setRecent(list => {
        const next = [t, ...list.filter(x => x.surah !== t.surah || x.reciter !== t.reciter)].slice(0, 5);
        AsyncStorage.setItem('player.recent', JSON.stringify(next));
        return next;
      });
      if (autoplay) player.play();
    } catch (e) { setError(`تعذر تشغيل التلاوة: ${e instanceof Error ? e.message : e}`); }
  }, []);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' });
    (async () => {
      setRecent(JSON.parse((await AsyncStorage.getItem('player.recent')) ?? '[]'));
      const saved = await AsyncStorage.getItem(RESUME);
      if (saved) { const s = JSON.parse(saved) as Track & { at: number }; if (RECITERS.find(r => r.id === s.reciter)?.approved) load(s, s.at, false); }
    })();
  }, [load]);

  useEffect(() => { if (status.isLoaded && pendingSeek.current > 0) { player.seekTo(pendingSeek.current); pendingSeek.current = 0; } }, [status.isLoaded]);
  useEffect(() => { player.loop = repeat; }, [repeat, track]);
  useEffect(() => { if (status.isLoaded) player.setPlaybackRate(rate, 'high'); }, [rate, status.isLoaded]);
  const second = Math.floor(status.currentTime / 5);
  useEffect(() => { if (track && status.isLoaded && pendingSeek.current === 0) AsyncStorage.setItem(RESUME, JSON.stringify({ ...track, at: status.currentTime })); }, [second, status.playing]);
  useEffect(() => { if (status.didJustFinish && !repeat && track && track.surah < 114) load({ ...track, surah: track.surah + 1 }); }, [status.didJustFinish]);

  return {
    track, status, error, repeat, rate, recent, load,
    toggle: () => (status.playing ? player.pause() : player.play()),
    seek: (s: number) => player.seekTo(Math.max(0, Math.min(status.duration || 0, s))),
    step: (d: 1 | -1) => { if (track) { const n = track.surah + d; if (n >= 1 && n <= 114) load({ ...track, surah: n }); } },
    toggleRepeat: () => setRepeat(r => !r),
    cycleRate: () => setRateState(r => ({ 1: 1.25, 1.25: 1.5, 1.5: 0.75, 0.75: 1 })[r] ?? 1),
  };
}
const Ctx = createContext<ReturnType<typeof usePlayerState> | null>(null);
export const PlayerProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={usePlayerState()}>{children}</Ctx.Provider>;
export const usePlayer = () => useContext(Ctx)!;
