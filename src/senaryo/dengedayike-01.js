// Dengê Dayikê · Beşa 1 · "Bang" (Çağrı). Metin: metinler/dengedayike-01-metin.md (kullanıcı onayladı, 2026-12-05). Görsel: 3B (src/uc).
// Nine (Sulafat): açılış, efsane (a2, a3), "Dê bidome…". Nazê'nin uzaktan çağrıları üretimden sonra uzaklık + yankı alır.
const K = 'native speaker of Northern Kurdish (Kurmanji) with a natural Kurmanji village accent, not a Turkish accent.';

export const SESLER = {
  anlatici: { ses: 'Enceladus', stil: `A Kurdish man in his thirties, an intimate close-to-the-microphone storyteller, as if telling a secret to a friend late at night. Soft and warm, often half-whispered, tense in the scary moments. He is a ${K} A normal, engaging storyteller, not a horror-movie voice. The line about the mother standing at the door is whispered.` },
  naze: { ses: 'Achernar', stil: `A Kurdish village mother of about 35, a ${K} Her voice is warm and soft. Some lines are calls from far away across a wheat field: slow, drawn-out, sweet and longing, a little eerie, as if heard from a distance ("Baran… were…"). The home lines are ordinary and calm.` },
  baran: { ses: 'Zephyr', stil: `An 8-year-old Kurdish boy, a ${K} A small, high, childish voice. First curious and surprised, later crying and upset, insisting it was his mother's voice.` },
  dilan: { ses: 'Aoede', stil: `A 16-year-old Kurdish girl, a ${K} She is searching for her little brother in the wheat field and panics: loud, breathless, frightened shouting.` },
  silo: { ses: 'Charon', stil: `A very old Kurdish village shepherd of about 80, a ${K} Slow, low, raspy and grave, like telling an old warning. Calm but serious.` },
  nine: { ses: 'Sulafat', stil: `An elderly Kurdish grandmother in her seventies, a ${K} She tells an old tale by the stove on a winter night: slow, low and warm, wise and a little mysterious, with dramatic pauses; the last words of a sentence are almost whispered.` },
};

export const ISIM = { anlatici: null, nine: null, naze: 'NAZÊ', baran: 'BARAN', dilan: 'DILAN', silo: 'APÊ SILO' };

export const SENARYO = {
  id: 'dengedayike-01', baslik: 'Dengê Dayikê · Beşa 1 · Bang', bolum: 1, ad: 'Bang', hedefSure: 120, kuyruk: 0.5,
  muzik: { dosya: 'dengedayike-01.wav', ses: 0.3 },
  kanca: { soru: 'Kîjan diya te ye?', soruTr: 'Hangisi annen?' },
  vuruslar: [
    { id: 'k0', sahne: 'kanca', sure: 2.6, kim: 'naze', ses: { bas: 0.35, metin: 'Baran… were…' }, tr: 'Baran… gel…', efekt: [{ t: 0, ad: 'agustos', ses: 0.35 }] },
    { id: 'n1', sahne: 'harman', sure: 2.6, kim: 'nine', ses: { bas: 0.4, metin: 'Hebû tune bû…' }, tr: 'Bir varmış, bir yokmuş…', efekt: [{ t: 0.0, ad: 'agustos', ses: 0.45 }] },
    { id: 'a2', sahne: 'harman', sure: 4, kim: 'nine', ses: { bas: 0.3, metin: 'Li gundên me dibêjin: li zeviyan tiştek heye, ku bi dengê dayikan gazî zarokan dike.' }, tr: 'Köylerimizde derler ki: tarlalarda, annelerin sesiyle çocukları çağıran bir şey vardır.' },
    { id: 'a3', sahne: 'harman', sure: 2.4, kim: 'nine', ses: { bas: 0.3, metin: 'Jê re dibêjin Xapxapok.' }, tr: 'Ona Xapxapok derler.', kirmizi: 'Xapxapok.' },
    { id: 'baslik', sahne: 'baslik', sure: 2.8, efekt: [{ t: 0.15, ad: 'darbe', ses: 0.7 }, { t: 1.25, ad: 'tin', ses: 0.35 }, { t: 1.6, ad: 'agustos', ses: 0.45 }] },
    { id: 'a5', sahne: 'ev', sure: 3.5, kim: 'anlatici', ses: { bas: 0.4, metin: 'Havîn bû, dema dirûnê. Bavê Baran li xerîbiyê bû.' }, tr: 'Yazdı, hasat zamanı. Baran\'ın babası gurbetteydi.', efekt: [{ t: 0.2, ad: 'agustos', ses: 0.25 }] },
    { id: 'a6', sahne: 'ev', sure: 3.5, kim: 'anlatici', ses: { bas: 0.3, metin: 'Nazê, bi keça xwe Dilan û kurê xwe yê biçûk Baran re, li gund dima.' }, tr: 'Nazê, kızı Dilan ve küçük oğlu Baran\'la köyde kalıyordu.' },
    { id: 'z7', sahne: 'ev', sure: 3, kim: 'naze', ses: { bas: 0.3, metin: 'Baran, nan û dew bibe ji xwişka xwe re. Zû vegere!' }, tr: 'Baran, ablana ekmekle ayran götür. Çabuk dön!', efekt: [{ t: 0.0, ad: 'gicirti', ses: 0.4 }] },
    { id: 'a8', sahne: 'yol', sure: 2.6, kim: 'anlatici', ses: { bas: 0.3, metin: 'Baran bi tena serê xwe ket riya zeviyê.' }, ku: 'Baran bi tenê serê xwe ket riya zeviyê.', tr: 'Baran tek başına tarla yoluna düştü.', efekt: [{ t: 0.1, ad: 'adim', ses: 0.25, tekrar: 8, aralik: 0.42 }, { t: 0.2, ad: 'agustos', ses: 0.3 }] },
    { id: 'a9', sahne: 'yol', sure: 2.8, kim: 'anlatici', ses: { bas: 0.3, metin: 'Nîvro bû. Germ bû. Kes li ser rê tune bû.' }, tr: 'Öğleydi. Sıcaktı. Yolda kimse yoktu.', efekt: [{ t: 0.1, ad: 'adim', ses: 0.25, tekrar: 6, aralik: 0.42 }] },
    { id: 'z10', sahne: 'ses', sure: 2.6, kim: 'naze', ses: { bas: 0.4, metin: 'Baran… were, lawo…' }, tr: 'Baran… gel, oğlum…' },
    { id: 'b11', sahne: 'ses', sure: 2, kim: 'baran', ses: { bas: 0.3, metin: 'Dayê? Tu li vir çi dikî?' }, tr: 'Anne? Burada ne yapıyorsun?' },
    { id: 'z12', sahne: 'ses', sure: 2.4, kim: 'naze', ses: { bas: 0.3, metin: 'Were… were ba min…' }, tr: 'Gel… yanıma gel…' },
    { id: 'a13', sahne: 'ses', sure: 3, kim: 'anlatici', ses: { bas: 0.3, metin: 'Her ku Baran nêzîk dibû, deng dûrtir dibû.' }, tr: 'Baran yaklaştıkça ses uzaklaşıyordu.', efekt: [{ t: 0.1, ad: 'adim', ses: 0.22, tekrar: 7, aralik: 0.45 }] },
    { id: 'a14', sahne: 'ses', sure: 2.6, kim: 'anlatici', ses: { bas: 0.3, metin: 'Deng ber bi geliyê ve diçû.' }, tr: 'Ses vadiye doğru gidiyordu.' },
    { id: 'd15', sahne: 'dilan', sure: 2.4, kim: 'dilan', ses: { bas: 0.3, metin: 'Baran?! Baran, tu li ku yî?' }, tr: 'Baran?! Baran, neredesin?' },
    { id: 'a16', sahne: 'geli', sure: 2.8, kim: 'anlatici', ses: { bas: 0.4, metin: 'Baran li qiraxa geliyê sekinî.' }, tr: 'Baran vadinin kıyısında durdu.', efekt: [{ sesten: 1.2, ad: 'pof', ses: 0.4 }] },
    { id: 'z17', sahne: 'geli', sure: 2.4, kim: 'naze', ses: { bas: 0.3, metin: 'Were jêr, lawo…' }, tr: 'Aşağı gel, oğlum…' },
    { id: 'd18', sahne: 'geli', sure: 1.8, kim: 'dilan', kuyruk: 0.9, ses: { bas: 0.2, metin: 'Baran! Vegere!' }, tr: 'Baran! Geri dön!', efekt: [{ sondan: 1.0, ad: 'darbe', ses: 0.5 }] },
    { id: 'b19', sahne: 'aksam', sure: 2.6, kim: 'baran', ses: { bas: 0.4, metin: 'Diya min bû! Min dengê wê nas kir!' }, tr: 'Annemdi! Sesini tanıdım!' },
    { id: 'z20', sahne: 'aksam', sure: 2.6, kim: 'naze', ses: { bas: 0.3, metin: 'Ez ji sibê ve li malê me, lawo.' }, tr: 'Sabahtan beri evdeyim, oğlum.' },
    { id: 's21', sahne: 'aksam', sure: 2.8, kim: 'silo', ses: { bas: 0.4, metin: 'Ew ne diya te bû. Ew Xapxapok bû.' }, tr: 'O annen değildi. O Xapxapok\'tu.', kirmizi: 'Xapxapok', efekt: [{ t: 0.05, ad: 'adim', ses: 0.3, tekrar: 3, aralik: 0.5 }] },
    { id: 's22', sahne: 'aksam', sure: 3.2, kim: 'silo', ses: { bas: 0.3, metin: 'Xapxapok tu carî nêzîk nabe. Ji dûr ve gazî dike.' }, tr: 'Xapxapok asla yaklaşmaz. Uzaktan çağırır.' },
    { id: 'a23', sahne: 'gece', sure: 2.8, kim: 'anlatici', gece: true, ses: { bas: 0.5, metin: 'Wê şevê, Dilan bi dengekî şiyar bû.' }, tr: 'O gece Dilan bir sesle uyandı.', efekt: [{ t: 0.1, ad: 'cirk', ses: 0.35 }] },
    { id: 'z24', sahne: 'gece', sure: 3, kim: 'naze', ses: { bas: 0.3, metin: 'Dilan… Baran… Ez im, diya we…' }, tr: 'Dilan… Baran… Benim, anneniz…', efekt: [{ sesten: 2.5, ad: 'cirk', ses: 0.4 }] },
    { id: 'a25', sahne: 'gece', sure: 3.2, kim: 'anlatici', kuyruk: 1.0, ses: { bas: 0.4, metin: 'Lê diya wan, li ber deriyê odeyê, li wan dinêrî.' }, tr: 'Ama anneleri, oda kapısının önünde durmuş, onlara bakıyordu.', efekt: [{ sondan: 1.1, ad: 'vurus', ses: 0.8 }] },
    { id: 'kapanis', sahne: 'kapanis', sure: 6.5, final: true, kim: 'nine', ses: { bas: 0.6, metin: 'Dê bidome…' }, tr: 'Devam edecek…', efekt: [{ t: 0.2, ad: 'gicirti', ses: 0.4 }] },
  ],
};
