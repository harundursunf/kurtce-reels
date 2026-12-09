// Ez ji te natirsim · Beşa 3 · "Şêro". Metin: metinler/natirsim-03-metin.md (kullanıcı onayladı, 2026-12-09). Görsel: 3B sinema stili
// (src/natirsim). Sesler 1–2. bölümle aynı; yeni: Şêro = Puck (kullanıcı onayladı). En fazla 2:59 (kullanıcı). "kevir" `soz`'da "kevır";
// anlatıcı sakin tempoda, cümle içi duraklar sıkıştırılmaz.
const K = 'native speaker of Northern Kurdish (Kurmanji) with a natural Kurmanji village accent, not a Turkish accent.';
const I = ' In Kurmanji the short vowel "i" sounds like Turkish "ı" (a short, central vowel), so "kevır" is said "ke-vır", never "ke-vir".';

export const SESLER = {
  nine: { ses: 'Sulafat', stil: `An elderly Kurdish grandmother in her seventies, a ${K} She tells an old tale by the stove on a winter night: slow, low and warm, wise and a little mysterious, with dramatic pauses; the last words of a sentence are almost whispered. "…bi dil tê gotin." is whispered.${I}` },
  anlatici: { ses: 'Enceladus', stil: `A Kurdish man in his thirties, an intimate close-to-the-microphone storyteller, as if telling a secret to a friend late at night. Soft and warm, often half-whispered, tense in the scary moments. He is a ${K} A normal, engaging storyteller, not a horror-movie voice. He speaks at an unhurried, calm pace and lets each sentence breathe. He introduces each person clearly and calmly. "Lê dengê wî dilerizî. Dilê wî ditirsiya." is whispered; "Dengek hişk hat." is short and sharp.${I}` },
  miro: { ses: 'Achird', stil: `A 15-year-old Kurdish village boy whose voice is just breaking, a ${K} Polite and a little shy with adults; afraid of the dark. "Te… te gund diparast." is a quiet, moved whisper of a boy who has just understood.${I}` },
  hesen: { ses: 'Orus', stil: `A big, silent Kurdish village miller of about 55, a ${K} His voice is deep, low and rough, slow and few-worded, grave, carrying a heavy secret; tonight he tells it at last, tired and sad. "Miro… îşev ez nikarim derkevim." is said through pain, low and breathless.${I}` },
  sero: { ses: 'Puck', stil: `A 17-year-old Kurdish village youth, a ${K} Strong, cheerful and proud, he wants everyone to think he is brave. "Ez ji te natirsim!" is shouted with all his strength into the dark, defiant, but at the end the voice cracks and trembles with hidden fear.${I}` },
};

export const ISIM = { anlatici: null, nine: null, miro: 'MIRO', hesen: 'HESEN', sero: 'ŞÊRO' };

export const SENARYO = {
  id: 'natirsim-03', baslik: 'Ez ji te natirsim · Beşa 3 · Şêro', bolum: 3, ad: 'Şêro', hedefSure: 179, kuyruk: 0.5,
  muzik: { dosya: 'natirsim-03.wav', ses: 0.28 },
  kanca: { yazi: 'Şeva ku Şêro mir…', yaziTr: 'Şêro\'nun öldüğü gece…', soru: 'Kî dê here ber kevirê reş?', soruTr: 'Kara taşın başına kim gidecek?' },
  vuruslar: [
    { id: 'k0', sahne: 'kesit', sure: 3.2, kim: 'sero', kuyruk: 1.3, ses: { bas: 0.9, metin: 'Ez ji te natirsim!' }, tr: 'Senden korkmuyorum!', efekt: [{ t: 0, ad: 'ates', ses: 0.4 }, { t: 0, ad: 'tipi', ses: 0.14 }, { sondan: 0.75, ad: 'su', ses: 0.6 }] },
    { id: 'k1', sahne: 'gecis', sure: 2.0 },
    { id: 'n1', sahne: 'efsane', sure: 2.2, kim: 'nine', ses: { bas: 0.3, metin: 'Hebû tune bû…' }, tr: 'Bir varmış, bir yokmuş…', efekt: [{ t: 0, ad: 'tipi', ses: 0.14 }] },
    { id: 'n2', sahne: 'efsane', sure: 3.4, kim: 'nine', kuyruk: 0.7, ses: { bas: 0.3, metin: 'Dibêjin: "Ez ji te natirsim" ne bi dev… bi dil tê gotin.' }, tr: 'Derler ki "Senden korkmuyorum" ağızla değil… yürekle söylenir.', kirmizi: 'dil' },
    { id: 'baslik', sahne: 'baslik', sure: 2.8, efekt: [{ t: 0.15, ad: 'darbe', ses: 0.7 }, { t: 1.25, ad: 'tin', ses: 0.35 }] },
    { id: 'a4', sahne: 'roj', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Miro kirasê Şêro di destê xwe de girtibû. Hesen li ber derî bû.' }, tr: 'Miro, Şêro\'nun gömleğini elinde tutuyordu. Hesen kapıdaydı.' },
    { id: 'h5', sahne: 'roj', sure: 2.6, kim: 'hesen', ses: { bas: 0.3, metin: 'Rûne, lawo. Wext hatiye ku tu bizanî.' }, tr: 'Otur, evlat. Bilmenin vakti geldi.' },
    { id: 'a6', sahne: 'gRoj', sure: 3.6, kim: 'anlatici', ses: { bas: 0.4, metin: 'Şêro heftdeh salî bû: bi hêz, bi ken… û dixwest her kes bizane ku ew wêrek e.' }, tr: 'Şêro on yedi yaşındaydı: güçlü, güler yüzlü… ve herkesin onun cesur olduğunu bilmesini istiyordu.', etiket: { ad: 'ŞÊRO', tr: '17 yaşında · önceki çırak' } },
    { id: 'h7', sahne: 'gRoj', sure: 2.8, kim: 'hesen', ses: { bas: 0.3, metin: 'Min jê re got: "Bi şev dernekeve." Lê wî guh neda.' }, tr: 'Ona "Gece dışarı çıkma" dedim. Ama dinlemedi.' },
    { id: 'a8', sahne: 'gSev', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Şevekê, Şêro meşaleyek hilda û bi tena serê xwe çû ber kevirê reş.', soz: 'Şevekê, Şêro meşaleyek hilda û bi tena serê xwe çû ber kevırê reş.' }, tr: 'Bir gece Şêro bir meşale aldı ve tek başına kara taşın başına gitti.', efekt: [{ t: 0, ad: 'ates', ses: 0.3 }, { t: 0.4, ad: 'adim', ses: 0.18, tekrar: 5, aralik: 0.5 }] },
    { id: 'a9', sahne: 'gSev', sure: 3.0, kim: 'anlatici', ses: { bas: 0.4, metin: 'Sî ji bin keviran rabû. Şêro bi hemû hêza xwe qîriya:', soz: 'Sî ji bin kevıran rabû. Şêro bi hemû hêza xwe qîriya:' }, tr: 'Taşların altından gölge yükseldi. Şêro bütün gücüyle bağırdı:', efekt: [{ t: 0.3, ad: 'pof', ses: 0.35 }] },
    { id: 's10', sahne: 'gSev', sure: 2.0, kim: 'sero', ses: { bas: 0.2, metin: 'Ez ji te natirsim!' }, tr: 'Senden korkmuyorum!', kirmizi: 'natirsim!' },
    { id: 'a11', sahne: 'gSev', sure: 2.8, kim: 'anlatici', ses: { bas: 0.4, metin: 'Lê dengê wî dilerizî. Dilê wî ditirsiya.' }, tr: 'Ama sesi titriyordu. Yüreği korkuyordu.', kirmizi: 'ditirsiya.' },
    { id: 'a12', sahne: 'gSev', sure: 3.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Û sî mezin bû… her ku ew ditirsiya, mezintir dibû.' }, tr: 'Ve gölge büyüdü… o korktukça daha da büyüyordu.', kirmizi: 'mezintir' },
    { id: 'a13', sahne: 'gCok', sure: 3.4, kim: 'anlatici', ses: { bas: 0.3, metin: 'Şêro reviya. Meşale ket… û di tariyê de, ew ket coka aş.' }, tr: 'Şêro kaçtı. Meşale düştü… ve karanlıkta değirmen arkına düştü.', efekt: [{ t: 0.2, ad: 'adim', ses: 0.25, tekrar: 5, aralik: 0.26 }, { sondan: 0.5, ad: 'su', ses: 0.7 }] },
    { id: 'h14', sahne: 'gCok', sure: 2.6, kim: 'hesen', ses: { bas: 0.3, metin: 'Min dengê wî bihîst. Min xwe avêt nav avê.' }, tr: 'Sesini duydum. Kendimi suya attım.', efekt: [{ sondan: 0.4, ad: 'su', ses: 0.6 }] },
    { id: 'a15', sahne: 'gCok', sure: 3.4, kim: 'anlatici', ses: { bas: 0.3, metin: 'Av wek qeşayê sar bû. Hesen kirasê wî girt… lê kiras çirî.' }, tr: 'Su buz gibiydi. Hesen gömleğinden tuttu… ama gömlek yırtıldı.', kirmizi: 'çirî.' },
    { id: 'a16', sahne: 'roj', sure: 3.2, kim: 'anlatici', kuyruk: 0.7, ses: { bas: 0.4, metin: 'Av Şêro bir. Kevirên cokê rûyê Hesen birîn.', soz: 'Av Şêro bir. Kevırên cokê rûyê Hesen birîn.' }, tr: 'Su Şêro\'yu götürdü. Arkın taşları Hesen\'in yüzünü yardı.' },
    { id: 'm17', sahne: 'roj', sure: 2.0, kim: 'miro', ses: { bas: 0.3, metin: 'Çima te ji gund re negot?' }, tr: 'Neden köye söylemedin?' },
    { id: 'h18', sahne: 'roj', sure: 3.2, kim: 'hesen', ses: { bas: 0.3, metin: 'Kê bawer dikir? Û Gulîzer… bila nizane ku kurê wê bi tirs mir.' }, tr: 'Kim inanırdı? Hem Gulîzer… oğlunun korkarak öldüğünü bilmesin.' },
    { id: 'a19', sahne: 'roj', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Ji wê şevê ve, Hesen her şev li ber kevirê reş disekinî… da ku sî negihîje gund.', soz: 'Ji wê şevê ve, Hesen her şev li ber kevırê reş disekinî… da ku sî negihîje gund.' }, tr: 'O geceden beri Hesen her gece kara taşın başında duruyordu… gölge köye ulaşmasın diye.' },
    { id: 'm20', sahne: 'roj', sure: 2.0, kim: 'miro', ses: { bas: 0.3, metin: 'Te… te gund diparast.' }, tr: 'Sen… sen köyü koruyordun.' },
    { id: 'a21', sahne: 'roj', sure: 2.6, kim: 'anlatici', kuyruk: 0.8, ses: { bas: 0.4, metin: 'Wê rojê, Miro êdî ji Hesen natirsiya.' }, tr: 'O gün Miro artık Hesen\'den korkmuyordu.' },
    { id: 'a22', sahne: 'cark', sure: 3.0, kim: 'anlatici', gece: true, ses: { bas: 0.6, metin: 'Lê wê şevê, nîvê şevê… çerx sekinî.' }, tr: 'Ama o gece, gece yarısı… çark durdu.', efekt: [{ sondan: 0.9, ad: 'gicirti', ses: 0.45 }] },
    { id: 'a23', sahne: 'cark', sure: 2.4, kim: 'anlatici', ses: { bas: 0.3, metin: 'Şaxeke mezin ketibû nav cokê.' }, tr: 'Arka kocaman bir dal düşmüştü.' },
    { id: 'h24', sahne: 'cark', sure: 2.8, kim: 'hesen', ses: { bas: 0.3, metin: 'Bê çerx, ar tune. Bê ar, zivistan tune.' }, tr: 'Çark olmadan un yok. Un olmadan kış yok.' },
    { id: 'a25', sahne: 'cark', sure: 2.8, kim: 'anlatici', ses: { bas: 0.3, metin: 'Hesen ket nav ava sar û şax kişand.' }, tr: 'Hesen soğuk suya girdi ve dalı çekti.', efekt: [{ t: 0.3, ad: 'su', ses: 0.45 }] },
    { id: 'a26', sahne: 'cark', sure: 3.6, kim: 'anlatici', kuyruk: 0.8, ses: { bas: 0.3, metin: 'Çerx bi carekê ve zivirî… û lingê wî kişand bin xwe. Dengek hişk hat.' }, tr: 'Çark birden döndü… ve bacağını altına çekti. Kuru bir ses geldi.', kirmizi: 'hişk', efekt: [{ t: 0.3, ad: 'gicirti', ses: 0.4 }, { sondan: 1.25, ad: 'krak', ses: 0.8 }] },
    { id: 'a27', sahne: 'cark', sure: 3.4, kim: 'anlatici', donus: true, ses: { bas: 0.4, metin: 'Miro, bi hemû hêza xwe, ew ji avê derxist. Lingê Hesen şikestî bû.' }, tr: 'Miro bütün gücüyle onu sudan çıkardı. Hesen\'in bacağı kırılmıştı.', efekt: [{ t: 0.3, ad: 'su', ses: 0.4 }] },
    { id: 'h28', sahne: 'yatak', sure: 2.6, kim: 'hesen', kuyruk: 0.7, ses: { bas: 0.5, metin: 'Miro… îşev ez nikarim derkevim.' }, tr: 'Miro… bu gece dışarı çıkamam.', efekt: [{ t: 0, ad: 'cirk', ses: 0.2 }] },
    { id: 'a29', sahne: 'tas', sure: 2.8, kim: 'anlatici', ses: { bas: 0.4, metin: 'Li derve, li ber kevirê reş, tarî diliviya.', soz: 'Li derve, li ber kevırê reş, tarî diliviya.' }, tr: 'Dışarıda, kara taşın başında, karanlık kıpırdıyordu.', kirmizi: 'diliviya.', efekt: [{ t: 0, ad: 'tipi', ses: 0.14 }, { t: 0.6, ad: 'pof', ses: 0.3 }] },
    { id: 'h30', sahne: 'yatak', sure: 2.8, kim: 'hesen', ses: { bas: 0.3, metin: 'Heke kes neçe ber kevir… ew ê here gund.', soz: 'Heke kes neçe ber kevır… ew ê here gund.' }, tr: 'Taşın başına kimse gitmezse… köye gider.' },
    { id: 'a31', sahne: 'yatak', sure: 3.4, kim: 'anlatici', kuyruk: 1.0, ses: { bas: 0.4, metin: 'Miro li derî nêrî. Ji tariyê ditirsiya… her tim ditirsiya.' }, tr: 'Miro kapıya baktı. Karanlıktan korkuyordu… hep korkmuştu.', kirmizi: 'tariyê', efekt: [{ sondan: 0.8, ad: 'vurus', ses: 0.8 }] },
    { id: 'kapanis', sahne: 'kapanis', sure: 6.5, final: true, kim: 'nine', ses: { bas: 0.6, metin: 'Dê bidome…' }, tr: 'Devam edecek…', efekt: [{ t: 0.2, ad: 'gicirti', ses: 0.35 }, { t: 4.4, ad: 'tipi', ses: 0.15 }] },
  ],
};
