// Derzî · Beşa 2 · "Por" (Saç). 4 bölümlük plan; varlığın adı meyreman. Metin: metinler/derzi-02-metin.md (kullanıcı onayladı,
// 2026-12-05). Sesler 1. bölümle aynı tarif + yeni Ferhat (Fenrir) ve Gulê'nin sesi (Leda; üretimden sonra yankı eklenir).
const K = 'native speaker of Northern Kurdish (Kurmanji) with a natural Kurmanji village accent, not a Turkish accent.';

export const SESLER = {
  nine: { ses: 'Sulafat', stil: `An elderly Kurdish grandmother in her seventies, a ${K} She tells a frightening old tale by the stove on a winter night: slow, low and warm but ominous, with small dramatic pauses, almost whispering the last sentence.` },
  anlatici: { ses: 'Enceladus', stil: `A Kurdish man in his thirties, an intimate close-to-the-microphone storyteller, as if telling a secret to a friend late at night. Soft and warm, often half-whispered, breathy in the tense moments. He is a ${K} He is a normal, engaging storyteller, not a horror-movie voice; he grows tense as the night goes on and drops to a near-whisper on the very last sentence.` },
  rojin: { ses: 'Despina', stil: `A Kurdish young woman of about 22, a ${K} She is investigating her sister's death: sharp and determined. 'Kê porê wan honandiye?' is a sharp question; 'Gur por nahonin.' is muttered under her breath, defiant; 'Hecê, kî porê hespan dihone?' is urgent and low; 'Zêr…' is a shocked whisper.` },
  bese: { ses: 'Kore', stil: `A Kurdish woman of about 55, a ${K} She is the mother-in-law hiding a secret: cold and controlled. She stops her angry son with authority, then tells a lie calmly, as if closing the subject.` },
  hece: { ses: 'Gacrux', stil: `A very old Kurdish village midwife of about 75, a ${K} Thin, trembling, frightened voice; she tells an old, frightening belief in a low voice, as if afraid someone might hear. 'Meyreman.' is a single frightened whisper. Not a warm storyteller voice.` },
  ferhat: { ses: 'Fenrir', stil: `A Kurdish man of about 28, a ${K} His wife has just died: grieving, tense and angry. He snaps at his sister-in-law to stay out of the family's business. Short, harsh, defensive.` },
  gule: { ses: 'Leda', stil: `The voice of a young Kurdish woman who has died, heard like a ghost: a slow, soft, breathy whisper calling her sister's name from far away, sad and eerie. She is a ${K}` },
};

export const ISIM = { nine: null, anlatici: null, rojin: 'ROJÎN', bese: 'BESÊ', hece: 'HECÊ', ferhat: 'FERHAT', gule: 'DENGÊ GULÊ' };
export const RENK = { rojin: '#b83a3a', bese: '#6b2f63', hece: '#46658a', ferhat: '#3f6e8c', gule: '#8c8c9c' };

export const SENARYO = {
  id: 'derzi-02', baslik: 'Derzî · Beşa 2 · Por', bolum: 2, ad: 'Por', hedefSure: 85, kuyruk: 0.5,
  muzik: { dosya: 'derzi-02.wav', ses: 0.32 },
  kanca: { soru: 'Ferhat wê şevê li ku bû?', soruTr: 'Ferhat o gece neredeydi?', sahne: 'ferhat', bolum: 3 },
  vuruslar: [
    { id: 'acilis', sahne: 'oda', sure: 3.2, kim: 'nine', ses: { bas: 0.9, metin: 'Hebû tune bû…' }, tr: 'Bir varmış, bir yokmuş…',
      efekt: [{ t: 0.3, ad: 'gicirti', ses: 0.45, tekrar: 2, aralik: 1.3 }] },
    { id: 'onceki', sahne: 'onceki', sure: 5, kim: 'nine', ses: { bas: 0.3, metin: 'Gulê mir. Derzî tune bû. Û kesekî porê hespan honandibû.' },
      tr: 'Gulê öldü. İğne yoktu. Ve biri atların yelelerini örmüştü.', ekran: '"Beşa berê" etiketiyle 1. bölümden üç kare (cümle cümle).' },
    { id: 'baslik', sahne: 'baslik', sure: 2.8, efekt: [{ t: 0.15, ad: 'darbe', ses: 0.8 }, { t: 1.25, ad: 'tin', ses: 0.4 }] },
    { id: 'sibe', sahne: 'gom', sure: 3, kim: 'anlatici', ses: { bas: 0.4, metin: 'Sibê, Rojîn çû gomê.' }, tr: 'Sabah Rojîn ahıra gitti.',
      efekt: [{ t: 0.1, ad: 'adim', ses: 0.3, tekrar: 5, aralik: 0.45 }, { sesten: 1.2, ad: 'pof', ses: 0.3 }, { sondan: 0.9, ad: 'toynak', ses: 0.4 }] },
    { id: 'tel', sahne: 'gom', sure: 4.5, kim: 'anlatici', ses: { bas: 0.3, metin: 'Di nav porê hespê de porekî reş dît… ji milê wê dirêjtir.' },
      tr: 'Yelenin arasında siyah bir saç teli buldu… kolundan da uzun.', ekran: 'Rojîn teli çeker, tel uzadıkça uzar.' },
    { id: 'ferhat1', sahne: 'gom', sure: 1.8, kim: 'ferhat', ses: { bas: 0.35, metin: 'Tu li vir çi dikî?' }, tr: 'Burada ne yapıyorsun?',
      efekt: [{ t: 0.05, ad: 'kapi', ses: 0.4 }] },
    { id: 'kehonand', sahne: 'gom', sure: 1.8, kim: 'rojin', ses: { bas: 0.25, metin: 'Kê porê wan honandiye?' }, tr: 'Yelelerini kim ördü?' },
    { id: 'ferhat2', sahne: 'gom', sure: 2.6, kim: 'ferhat', ses: { bas: 0.25, metin: 'Ji vir here, Rojîn. Ev ne karê te ye.' }, tr: 'Git buradan Rojîn. Bu seni ilgilendirmez.',
      efekt: [{ sondan: 0.75, ad: 'pof', ses: 0.4 }, { sondan: 0.5, ad: 'toynak', ses: 0.3 }] },
    { id: 'gur', sahne: 'gom', sure: 3.5, kim: 'bese', ses: { bas: 0.3, metin: 'Ferhat, bes e. Gur hatibûn, hesp tirsiyan. Ew e.' }, tr: 'Ferhat, yeter. Kurtlar gelmiş, atlar korkmuş. O kadar.' },
    { id: 'nahonin', sahne: 'gom', sure: 1.8, kim: 'rojin', ses: { bas: 0.3, metin: 'Gur por nahonin.' }, tr: 'Kurtlar saç örmez.' },
    { id: 'mala', sahne: 'hece', sure: 2.8, kim: 'anlatici', ses: { bas: 0.45, metin: 'Rojîn yekser çû mala Hecê.' }, tr: 'Rojîn doğruca Hecê\'nin evine gitti.',
      efekt: [{ t: 0.2, ad: 'ates', ses: 0.35 }] },
    { id: 'kidihone', sahne: 'hece', sure: 2.2, kim: 'rojin', ses: { bas: 0.3, metin: 'Hecê, kî porê hespan dihone?' }, tr: 'Hecê, atların yelesini kim örer?',
      efekt: [{ t: 0.1, ad: 'ates', ses: 0.3 }] },
    { id: 'meyreman', sahne: 'hece', sure: 1.9, kim: 'hece', donus: true, ses: { bas: 0.55, metin: 'Meyreman.' }, tr: 'Meyreman.',
      efekt: [{ t: 0.2, ad: 'tesi', ses: 0.6 }] },
    { id: 'siwar', sahne: 'hece', sure: 3.5, kim: 'hece', ses: { bas: 0.3, metin: 'Meyreman bi şev tê, li hespan siwar dibe û porê wan dihone.' },
      tr: 'Meyreman geceleri gelir, atlara biner, yelelerini örer.', efekt: [{ t: 0.1, ad: 'ates', ses: 0.3 }] },
    { id: 'qayde', sahne: 'hece', sure: 5.5, kim: 'hece', ses: { bas: 0.3, metin: 'Heke meriv derziyekê di laşê meyremanê de biçikîne, meyreman dibe berdestiyê wî. Û mala wî tije zêr dibe.' },
      // ku: altyazı, sesin gerçekte söylediği (Gemini dinlemesi: "wî" yerine iki kez "wê"). TTS metni (ses.metin) aynı kalır.
      ku: 'Heke meriv derziyekê di laşê meyremanê de biçikîne, meyreman dibe berdestiyê wê. Û mala wê tije zêr dibe.',
      tr: 'Biri meyremanın bedenine iğne batırırsa, meyreman onun kölesi olur. Ve evi altınla dolar.', efekt: [{ t: 0.1, ad: 'ates', ses: 0.3 }] },
    { id: 'zer', sahne: 'hece', sure: 1.7, kim: 'rojin', ses: { bas: 0.3, metin: 'Zêr…' }, tr: 'Altın…', efekt: [{ sesten: 0.05, ad: 'bilezik', ses: 0.45 }] },
    { id: 'zarok', sahne: 'hece', sure: 4.5, kim: 'hece', ses: { bas: 0.3, metin: 'Lê meyreman tu carî ji bîr nake. Ew li benda zarokekî ye… ku derziyê jê derxe.' },
      tr: 'Ama meyreman asla unutmaz. İğneyi ondan çıkaracak bir çocuğu bekler.', efekt: [{ t: 0.1, ad: 'ates', ses: 0.3 }] },
    { id: 'dizi', sahne: 'gece', sure: 2.8, kim: 'anlatici', ses: { bas: 0.6, metin: 'Wê şevê, Rojîn bi dizî çû gomê.' }, tr: 'O gece Rojîn gizlice ahıra gitti.',
      efekt: [{ t: 0.2, ad: 'adim', ses: 0.25, tekrar: 5, aralik: 0.5 }] },
    { id: 'derigirti', sahne: 'gece', sure: 2.8, kim: 'anlatici', ses: { bas: 0.3, metin: 'Li paş gomê, derîkî girtî hebû.' }, tr: 'Ahırın arkasında kapalı bir kapı vardı.' },
    { id: 'qels', sahne: 'gece', sure: 2.8, kim: 'anlatici', ses: { bas: 0.3, metin: 'Ji qelşa derî, Rojînê ew dît…' }, tr: 'Kapının aralığından onu gördü…' },
    { id: 'tevlihev', sahne: 'gece', sure: 4, kim: 'anlatici', kirmizi: 'derziyek', ses: { bas: 0.4, metin: 'Porê wê tevlihev, neynûkên wê dirêj… û di milê wê de derziyek.' },
      tr: 'Saçı karmakarışık, tırnakları uzun… ve omzunda bir iğne.' },
    { id: 'gule', sahne: 'gece', sure: 2.6, kim: 'gule', kuyruk: 1.5, ses: { bas: 0.7, metin: 'Rojîn…' }, tr: 'Rojîn…',
      efekt: [{ sondan: 1.2, ad: 'vurus', ses: 0.85 }] },
    { id: 'kapanis', sahne: 'kapanis', sure: 6.5, kim: 'nine', final: true, ses: { bas: 0.6, metin: 'Dê bidome…' }, tr: 'Devam edecek…',
      efekt: [{ t: 0.4, ad: 'adim', ses: 0.3, tekrar: 3, aralik: 0.5 }] },
  ],
};
