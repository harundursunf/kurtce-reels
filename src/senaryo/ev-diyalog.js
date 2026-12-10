// Stilize (Pixar benzeri) Blender denemesi · sesli kısa Kürtçe diyalog (2026-12-10). Görüntü: blender/ev.py --diyalog
// Ferzende ile Nesrîn sedirde oturuyor; şakalaşma, sonunda iddiaya girip el sıkışıyorlar (el sıkışma: içe geçmeden).
// Ses: node araclar/ses-gemini-coklu.mjs ev-diyalog (karakter başına 1 istek). Zaman çizelgesi: python -I araclar/ev-diyalog-zaman.py
// Metin kullanıcıya gösterilecek (Kürtçe kontrolü yayından önce). Kısa "i" ses için `soz`da "ı" yazılır (Kurmancî i = Türkçe ı).
const K = 'native speaker of Northern Kurdish (Kurmanji) with a natural Kurmanji village accent, not a Turkish accent.';
const I = ' In Kurmanji the short vowel "i" sounds like Turkish "ı" (a short, central vowel).';

export const SESLER = {
  ferzende: { ses: 'Sadachbia', stil: `A cheerful Kurdish husband in his late thirties, a ${K} He teases his wife at home over tea: warm, playful and boastful, with a smile in his voice, natural conversational pace, never shouting. "Gerew!" is short, confident and happy.${I}` },
  nesrin: { ses: 'Laomedeia', stil: `A witty Kurdish wife in her early thirties, a ${K} She is amused by her husband's boasting: she starts with a short, genuine, warm laugh, then teases him. Bright, quick and affectionate, natural conversational pace. "Em gerew girêdin?" is a sly, challenging question.${I}` },
};

export const ISIM = { ferzende: 'FERZENDE', nesrin: 'NESRÎN' };

export const SENARYO = {
  id: 'ev-diyalog', baslik: 'Gerew', hedefSure: 15, kuyruk: 0.3,
  vuruslar: [
    { id: 'f1', sahne: 'ikili', sure: 2.0, kim: 'ferzende', ses: { bas: 0.4, metin: 'Nesrîn, ez sond dixwim: çaya min ji ya te xweştir e.', soz: 'Nesrîn, ez sond dıxwım: çaya mın jı ya te xweştır e.' }, tr: 'Nesrin, yemin ederim: benim çayım seninkinden güzel.' },
    { id: 'n2', sahne: 'kadin', sure: 2.0, kim: 'nesrin', ses: { bas: 0.15, metin: 'Ha ha ha… Ya te? Tu avê jî dişewitînî!', soz: 'Ha ha ha… Ya te? Tu avê jî dışewıtînî!' }, tr: 'Hah hah… Seninki mi? Sen suyu bile yakarsın!' },
    { id: 'f3', sahne: 'erkek', sure: 2.0, kim: 'ferzende', ses: { bas: 0.2, metin: 'Baş e. Sibê ez çayê çêdikim, tu jî vedixwî.', soz: 'Baş e. Sıbê ez çayê çêdıkım, tu jî vedıxwî.' }, tr: 'Peki. Yarın çayı ben yaparım, sen de içersin.' },
    { id: 'n4', sahne: 'kadin', sure: 1.4, kim: 'nesrin', ses: { bas: 0.15, metin: 'Em gerew girêdin?', soz: 'Em gerew gırêdın?' }, tr: 'İddiaya girelim mi?' },
    { id: 'f5', sahne: 'el', sure: 3.0, kim: 'ferzende', ses: { bas: 0.2, metin: 'Gerew!' }, tr: 'İddiaya varım!' },
  ],
};
