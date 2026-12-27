/**
 * Set `approved: true` only after a qualified listener has confirmed the recording is Qalun
 * AND permission to stream/download it is settled. Unapproved reciters cannot be played.
 */
export type Reciter = { id: string; name: string; archiveItem: string; sourceUrl: string; approved: boolean };
export const RECITERS: Reciter[] = [
  {
    id: 'almajidi', name: 'أحمد المجيدي', archiveItem: 'cccc28_202406c',
    sourceUrl: 'https://archive.org/details/cccc28_202406c', approved: false,
  },
];
