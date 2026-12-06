// Derzî · Beşa 1 · "Çil" (Kırk). Tek kaynak: replikler, altyazı (ku/tr), sahne, efekt.
// Sesler: nine = çerçeve (açılış, efsane kısmı, kapanış), anlatici = olaylar. Rojîn/Besê/Hecê repliklerinin metni
// ses-ornekleri'ndeki denemelerle birebir aynı; o kayıtlar --hazir ile kesilir (istek harcanmaz). Metni değiştirirsen yeniden okutmak gerekir.
const K = 'native speaker of Northern Kurdish (Kurmanji) with a natural Kurmanji village accent, not a Turkish accent.';

export const SESLER = {
  nine: { ses: 'Sulafat', stil: `An elderly Kurdish grandmother in her seventies, a ${K} She tells a frightening old tale by the stove on a winter night: slow, low and warm but ominous, with small dramatic pauses, almost whispering the last sentence.` },
  anlatici: { ses: 'Enceladus', stil: `A Kurdish man in his thirties, an intimate close-to-the-microphone storyteller, as if telling a secret to a friend late at night. Soft and warm, often half-whispered, breathy in the tense moments. He is a ${K} He is a normal, engaging storyteller, not a horror-movie voice; he grows tense as the night goes on and drops to a near-whisper on the very last sentence.` },
  rojin: { ses: 'Despina', stil: `A Kurdish young woman of about 22, a ${K} She has just lost her sister: grieving but sharp and determined. The first line is muttered to herself under her breath, suspicious; the second is a quiet, heavy question; 'Kê rakir?' is short, sharp and urgent.` },
  bese: { ses: 'Kore', stil: `A Kurdish woman of about 55, a ${K} She is the mother-in-law hiding a secret: cold and controlled, polite on the surface but distant. Low, steady voice without emotion; she says the last sentence as if closing the subject.` },
  hece: { ses: 'Gacrux', stil: `A very old Kurdish village midwife of about 75, a ${K} Thin, trembling, frightened voice; she whispers urgently so that no one in the house hears. 'Hêdî!' is a sharp, frightened hiss. Not a warm storyteller voice.` },
};

export const ISIM = { nine: null, anlatici: null, rojin: 'ROJÎN', bese: 'BESÊ', hece: 'HECÊ' };
export const RENK = { rojin: '#b83a3a', bese: '#6b2f63', hece: '#46658a' };

export const SENARYO = {
  id: 'derzi-01', baslik: 'Derzî · Beşa 1 · Çil', etiket: 'HEBÛ TUNE BÛ · DERZÎ · BEŞA 1', hedefSure: 75, kuyruk: 0.5,
  muzik: { dosya: 'derzi-01.wav', ses: 0.32 },
  vuruslar: [
    { id: 'acilis', sahne: 'oda', sure: 3.4, kim: 'nine', ses: { bas: 1.0, metin: 'Hebû tune bû…' }, tr: 'Bir varmış, bir yokmuş…',
      ekran: 'Karanlık oda, gaz lambası; beşik kendi kendine sallanıyor.', efekt: [{ t: 0.3, ad: 'gicirti', ses: 0.45, tekrar: 3, aralik: 1.3 }] },
    { id: 'koy', sahne: 'koy', sure: 4, kim: 'nine', ses: { bas: 0.3, metin: 'Zivistanekê, li gundekî li ber çiyê, Gulê kurek anî dinyayê.' },
      tr: 'Bir kış, dağ eteğindeki bir köyde Gulê bir oğlan doğurdu.', ekran: 'Karlı köy, gece; tek pencerede ışık.' },
    { id: 'olum', sahne: 'koy', sure: 2.6, kim: 'nine', ses: { bas: 0.3, metin: 'Şeva piştî zayînê, Gulê mir.' },
      tr: 'Doğumdan sonraki gece Gulê öldü.', ekran: 'Pencerenin ışığı söner.', efekt: [{ sesten: 3.05, ad: 'darbe', ses: 0.35 }] },
    { id: 'derzi', sahne: 'yaka', sure: 3, kim: 'nine', ses: { bas: 0.4, metin: 'Li ser kirasê wê derzî tune bû.' }, kirmizi: 'derzî tune bû',
      tr: 'Elbisesinin üstünde iğne yoktu.', ekran: 'Yakın plan: işlemeli yaka, iğnenin olması gereken yer boş.' },
    { id: 'baslik', sahne: 'baslik', sure: 2.8, ekran: 'Başlık: DERZÎ · Beşa 1 · Çil', efekt: [{ t: 0.15, ad: 'darbe', ses: 0.8 }, { t: 1.25, ad: 'tin', ses: 0.4 }] },
    { id: 'gelis', sahne: 'kapi', sure: 4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Xwişka wê Rojîn, di nav berfê re hat.' },
      tr: 'Kız kardeşi Rojîn karların içinden geldi.', ekran: 'Rojîn soldan karda yürüyerek gelir.', efekt: [{ t: 0.1, ad: 'adim', ses: 0.5, tekrar: 8, aralik: 0.42 }] },
    { id: 'zengin', sahne: 'kapi', sure: 3.4, kim: 'rojin', ses: { bas: 0.3, metin: 'Ev mal xizan bû… Ev qas zêr ji ku hat?' },
      tr: 'Bu ev fakirdi… Bu kadar altın nereden geldi?', ekran: 'Kamera Besê\'nin altınlarına iter.',
      efekt: [{ sesten: 1.33, ad: 'bilezik', ses: 0.45 }] },
    { id: 'taziye', sahne: 'kapi', sure: 2, kim: 'bese', ses: { bas: 0.3, metin: 'Serê te sax be, Rojîn.' }, tr: 'Başın sağ olsun, Rojîn.' },
    { id: 'soru', sahne: 'kapi', sure: 2, kim: 'rojin', ses: { bas: 0.3, metin: 'Xwişka min çawa mir?' }, tr: 'Kardeşim nasıl öldü?' },
    { id: 'meyreman', sahne: 'kapi', sure: 3, kim: 'bese', ses: { bas: 0.3, metin: 'Meyremanê ew bir. Qedera Xwedê ye.' },
      tr: 'Onu meyreman aldı. Allah\'ın takdiri.', ekran: 'Boynundaki anahtar parlar.', efekt: [{ sondan: 0.5, ad: 'kapi', ses: 0.45 }] },
    { id: 'ebe', sahne: 'tandir', sure: 4, kim: 'hece', ses: { bas: 0.4, metin: 'Keça min, guh bide min. Min bi destê xwe derzî danî ser kirasê wê.' },
      tr: 'Kızım, beni dinle. İğneyi kendi elimle onun elbisesine taktım.', ekran: 'Tandır başı; ebe iğneyi kaldırır.', efekt: [{ t: 0.2, ad: 'ates', ses: 0.35 }, { sesten: 2.2, ad: 'tin', ses: 0.4 }] },
    { id: 'sabah', sahne: 'tandir', sure: 3, kim: 'hece', ses: { bas: 0.3, metin: 'Sibê, derzî li wir tune bû. Kesekî ew rakir.' },
      tr: 'Sabah iğne orada yoktu. Biri onu kaldırdı.', efekt: [{ t: 0.1, ad: 'ates', ses: 0.3 }] },
    { id: 'kim', sahne: 'tandir', sure: 1.6, kim: 'rojin', ses: { bas: 0.25, metin: 'Kê rakir?' }, tr: 'Kim kaldırdı?' },
    { id: 'hedi', sahne: 'tandir', sure: 3, kim: 'hece', ses: { bas: 0.25, metin: 'Hêdî! Li vê malê dîwar jî dibihîzin.' },
      tr: 'Sessiz! Bu evde duvarlar bile duyar.', ekran: 'Kamera penceredeki Besê gölgesine kayar.', efekt: [{ t: 0.1, ad: 'ates', ses: 0.3 }] },
    { id: 'gece', sahne: 'oda2', sure: 3.4, kim: 'anlatici', nabiz: true, ses: { bas: 0.5, metin: 'Wê şevê, Rojîn li ber dergûşê ma.' },
      tr: 'O gece Rojîn beşiğin başında kaldı.', ekran: 'Oda, gece; Rojîn beşiğin yanında, gözleri açık.' },
    { id: 'hesp', sahne: 'oda2', sure: 3.6, kim: 'anlatici', ses: { bas: 0.4, metin: 'Heta sibê, ji gomê dengê hespan hat.' },
      tr: 'Sabaha kadar ahırdan at sesleri geldi.', ekran: 'Rojîn pencereye döner; dışarıda ahır.',
      efekt: [{ t: 0.3, ad: 'toynak', ses: 0.45 }, { sesten: 1.8, ad: 'pof', ses: 0.4 }, { sondan: 0.8, ad: 'toynak', ses: 0.35 }] },
    { id: 'xwedan', sahne: 'axur', sure: 3.6, kim: 'anlatici', donus: true, ses: { bas: 1.0, metin: 'Sibê, hespên gomê di nav xwêdanê de bûn…' },
      tr: 'Sabah ahırdaki atlar ter içindeydi…', ekran: 'Ahır kapısı açılır; atlardan buhar tüter.', efekt: [{ t: 0.05, ad: 'kapi', ses: 0.5 }, { sesten: 1.2, ad: 'pof', ses: 0.3 }] },
    { id: 'por', sahne: 'axur', sure: 3.2, kim: 'anlatici', kuyruk: 1.4, ses: { bas: 0.3, metin: '…û kesekî porê wan honandibû.' }, kirmizi: 'honandibû',
      tr: '…ve biri yelelerini örmüştü.', ekran: 'Yakın plan: örülmüş yele. Müzik kesilir.', efekt: [{ sondan: 1.2, ad: 'vurus', ses: 0.85 }] },
    { id: 'kapanis', sahne: 'kapanis', sure: 6.5, kim: 'nine', final: true, ses: { bas: 0.6, metin: 'Dê bidome…' }, tr: 'Devam edecek…',
      ekran: 'Kapanış kartı 2 (Kapanislar.jsx → KapanisKanca): "Beşa 2 · Kî li gomê ye?", ahır kapısını kavrayan el, Dê bidome…, @hebutunebuu, hikâye çağrısı',
      efekt: [{ t: 0.45, ad: 'kapi', ses: 0.35 }] },
  ],
};
