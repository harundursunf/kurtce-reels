// Dengê Dayikê · Beşa 3 · "Lorî" (Ninni) · SON BÖLÜM. Metin: metinler/dengedayike-03-metin.md (kullanıcı A sonunu seçti, 2026-12-07).
// Görsel: 3B. İki anne aynı ses (Achernar), ayrı tarif: naze = evdeki (Xapxapok, tatlı), nazeR = gerçek (yaralı, bitkin).
// Kullanıcı (2026-12-07): tarlada ninni söylenmez; sınav "yalnızca annenin bildiği şey" (Xezala min). Ninni yalnızca finalde: halktan
// derlenmiş iki lorî (Öztürk 2023, Mukaddime 14(2) s. 398 ve ~400), ses-ornek.mjs ile söyletildi (_lori-tamami.wav = lori-gercek2):
// r27 ilk lorî (odada), r28 ikinci lorînin ilk dizesi (evin dışı), lori3.wav kalanı (Bolum3 ArkaLori: ninenin sözlerinin altında). s14, d15, z16, r17, a17, a26 ikinci
// üretim (_tamami2-*). DİKKAT: ses-gemini-coklu bu senaryoyla yeniden çalıştırılırsa elle yapılanları ezer.
// Ayrı "kim" olmaları ağız hareketinin doğru figürde oynaması için de gerekli. Üretim sonrası: k0 "berxê mi—"de kesildi (ham _k0-ham),
// z24 uzaklaşma + yankı (ham _z24-ham), anlatıcı ve Dilan elle bölündü (a10/a17 sınırı kaymıştı; d7 "Dayê…"dan sonra kesilmişti).
const K = 'native speaker of Northern Kurdish (Kurmanji) with a natural Kurmanji village accent, not a Turkish accent.';
const LORI = `The "Lorî lorî" lines are a traditional Kurdish lullaby: sung softly and slowly with a gentle, lilting, swaying melody, as if rocking a child to sleep.`;

export const SESLER = {
  naze: { ses: 'Achernar', stil: `A Kurdish village mother of about 35, a ${K} In truth this is a creature imitating her perfectly: her voice is warm, sweet and soft, but a little too smooth, calm and almost hypnotic, smiling. ${LORI} The last line ("Baran… were…") is a soft, luring call that fades away, as if she is walking backwards into a wheat field.` },
  nazeR: { ses: 'Achernar', stil: `A Kurdish village mother of about 35, a ${K} She has lain hurt at the bottom of a gorge for days: weak, exhausted and breathy, in pain, but full of love; her words come slowly, with small breaths. ${LORI} The last lullaby is tender, calm and close, sung beside her little son's bed at night.` },
  anlatici: { ses: 'Enceladus', stil: `A Kurdish man in his thirties, an intimate close-to-the-microphone storyteller, as if telling a secret to a friend late at night. Soft and warm, often half-whispered, tense in the scary moments. He is a ${K} A normal, engaging storyteller, not a horror-movie voice. "Heman rû. Heman laçik. Heman deng." is whispered slowly, with a pause after each part. The steps ("gavek avêt", "paşde çû") are told slowly and tensely. The last line is calm and warm.` },
  nine: { ses: 'Sulafat', stil: `An elderly Kurdish grandmother in her seventies, a ${K} She tells an old tale by the stove on a winter night: slow, low and warm, wise and a little mysterious, with dramatic pauses. The last lines are the moral of the tale, slow and warm; the very last "Hebû… tune bû." closes the whole tale softly, almost whispered.` },
  silo: { ses: 'Charon', stil: `A very old Kurdish village shepherd of about 80, a ${K} Slow, low, raspy and grave, calm and certain, like stating an old rule that he has known all his life.` },
  dilan: { ses: 'Aoede', stil: `A 16-year-old Kurdish girl, a ${K} Brave but frightened. "Dayê… ez hatim." is said with relief and tears, softly. The other line is whispered to herself, a sudden frightened realization.` },
  baran: { ses: 'Zephyr', stil: `An 8-year-old Kurdish boy, a ${K} A small, high, confused and frightened childish voice in an open field at dusk, asking a trembling question.` },
};

export const ISIM = { anlatici: null, nine: null, naze: 'NAZÊ', nazeR: 'NAZÊ', baran: 'BARAN', dilan: 'DILAN', silo: 'APÊ SILO' };

export const SENARYO = {
  id: 'dengedayike-03', baslik: 'Dengê Dayikê · Beşa 3 · Lorî', bolum: 3, ad: 'Lorî', hedefSure: 135, kuyruk: 0.5,
  muzik: { dosya: 'dengedayike-03.wav', ses: 0.3 },
  kanca: { yazi: 'Du dayik. Yek rû.', yaziTr: 'İki anne. Tek yüz.' },
  vuruslar: [
    { id: 'k0', sahne: 'kanca', sure: 3.2, kim: 'naze', kuyruk: 0.45, ses: { bas: 0.2, metin: 'Dilan, keça min, ew ne diya te ye.' }, tr: 'Dilan, kızım, o annen değil.', efekt: [{ t: 0, ad: 'tipi', ses: 0.12 }] },
    { id: 'n1', sahne: 'harman', sure: 2.4, kim: 'nine', ses: { bas: 0.4, metin: 'Hebû tune bû…' }, tr: 'Bir varmış, bir yokmuş…', efekt: [{ t: 0, ad: 'tipi', ses: 0.14 }] },
    { id: 'n2', sahne: 'harman', sure: 4, kim: 'nine', ses: { bas: 0.3, metin: 'Dilan laçika diya xwe ji geliyê anîbû… lê diya wê hê jî li ber derî bû.' }, tr: 'Dilan annesinin yazmasını vadiden getirmişti… ama annesi hâlâ kapıdaydı.' },
    { id: 'baslik', sahne: 'baslik', sure: 2.8, efekt: [{ t: 0.15, ad: 'darbe', ses: 0.7 }, { t: 1.25, ad: 'tin', ses: 0.35 }] },
    { id: 'a4', sahne: 'qirax', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Wê êvarê, Dilan û Apê Silo bi werîsekî dirêj çûn geliyê.' }, tr: 'O akşam Dilan ve Apê Silo uzun bir iple vadiye gittiler.', efekt: [{ t: 0, ad: 'tipi', ses: 0.12 }, { t: 0.2, ad: 'adim', ses: 0.22, tekrar: 6, aralik: 0.45 }] },
    { id: 's5', sahne: 'qirax', sure: 3, kim: 'silo', ses: { bas: 0.3, metin: 'Heke ew diya te be, ew ê destê te bigire.' }, tr: 'Eğer o annense, elini tutacaktır.', kirmizi: 'destê bigire.' },
    { id: 'a6', sahne: 'bin', sure: 3.4, kim: 'anlatici', ses: { bas: 0.5, metin: 'Di binê geliyê de, jinek birîndar li ser keviran razayî bû.' }, tr: 'Vadinin dibinde, yaralı bir kadın taşların üstünde yatıyordu.', efekt: [{ t: 0.1, ad: 'gicirti', ses: 0.3 }, { t: 0.9, ad: 'pof', ses: 0.25 }] },
    { id: 'd7', sahne: 'bin', sure: 2, kim: 'dilan', ses: { bas: 0.3, metin: 'Dayê… ez hatim.' }, tr: 'Anne… geldim.' },
    { id: 'r8', sahne: 'bin', sure: 3, kim: 'nazeR', kuyruk: 0.7, ses: { bas: 0.3, metin: 'Dilan… keça min… te ez dîtim.' }, tr: 'Dilan… kızım… beni buldun.' },
    { id: 'a9', sahne: 'zevi', sure: 4, kim: 'anlatici', ses: { bas: 0.5, metin: 'Ew derketin jor. Lê gava gihîştin zeviyê… li ber wan, jinek din sekinîbû.' }, tr: 'Yukarı çıktılar. Ama tarlaya vardıklarında… önlerinde başka bir kadın duruyordu.', efekt: [{ t: 0.1, ad: 'adim', ses: 0.22, tekrar: 5, aralik: 0.5 }, { t: 0, ad: 'tipi', ses: 0.12 }] },
    { id: 'a10', sahne: 'zevi', sure: 3.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Heman rû. Heman laçik. Heman deng.' }, tr: 'Aynı yüz. Aynı yazma. Aynı ses.', kirmizi: 'deng.' },
    { id: 'z11', sahne: 'zevi', sure: 3, kim: 'naze', ses: { bas: 0.3, metin: 'Dilan, keça min, ew ne diya te ye. Were ba min.' }, tr: 'Dilan, kızım, o annen değil. Yanıma gel.' },
    { id: 'r12', sahne: 'zevi', sure: 2, kim: 'nazeR', ses: { bas: 0.3, metin: 'Dilan… ez im…' }, tr: 'Dilan… benim…' },
    { id: 'b13', sahne: 'zevi', sure: 2, kim: 'baran', ses: { bas: 0.3, metin: 'Kîjan diya min e?' }, tr: 'Hangisi benim annem?' },
    { id: 's14', sahne: 'zevi', sure: 2.2, kim: 'silo', ses: { bas: 0.3, metin: 'Tiştekî bipirse ku tenê diya te dizane.' }, tr: 'Sadece annenin bildiği bir şey sor.' },
    { id: 'd15', sahne: 'zevi', sure: 2.4, kim: 'dilan', ses: { bas: 0.3, metin: 'Dayê… dema ez piçûk bûm, te ji min re çi digot?' }, tr: 'Anne… ben küçükken bana ne derdin?' },
    { id: 'z16', sahne: 'zevi', sure: 1.6, kim: 'naze', ses: { bas: 0.3, metin: 'Xezala min.' }, tr: 'Ceylanım.' },
    { id: 'r17', sahne: 'zevi', sure: 1.8, kim: 'nazeR', kuyruk: 0.7, ses: { bas: 0.3, metin: 'Xezala min…' }, tr: 'Ceylanım…' },
    { id: 'a17', sahne: 'zevi', sure: 2.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Herduyan jî heman bersiv da.' }, tr: 'İkisi de aynı cevabı verdi.' },
    { id: 'd18', sahne: 'zevi', sure: 2.6, kim: 'dilan', ses: { bas: 0.3, metin: 'Wê bi şev li ber pencereya me guhdarî dikir…' }, tr: 'Geceleri penceremizin önünde dinliyormuş…' },
    { id: 's19', sahne: 'zevi', sure: 2.6, kim: 'silo', kuyruk: 0.7, ses: { bas: 0.3, metin: 'Xapxapok tu carî nêzîk nabe.' }, tr: 'Xapxapok asla yaklaşmaz.', kirmizi: 'nêzîk nabe.' },
    { id: 'a20', sahne: 'zevi', sure: 2.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Dilan gavek avêt pêş.' }, tr: 'Dilan bir adım öne attı.', efekt: [{ sesten: 0.6, ad: 'adim', ses: 0.35 }] },
    { id: 'a21', sahne: 'zevi', sure: 2.8, kim: 'anlatici', kuyruk: 0.8, ses: { bas: 0.3, metin: 'Jina li qiraxa zeviyê gavek paşde çû.' }, tr: 'Tarlanın kıyısındaki kadın bir adım geri çekildi.', efekt: [{ sondan: 0.9, ad: 'vurus', ses: 0.7 }] },
    { id: 'a22', sahne: 'zevi', sure: 3, kim: 'anlatici', ses: { bas: 0.3, metin: 'Dilan gavek din avêt… ew dîsa paşde çû.' }, tr: 'Dilan bir adım daha attı… o yine geri çekildi.', efekt: [{ sesten: 0.7, ad: 'adim', ses: 0.35 }] },
    { id: 'a23', sahne: 'zevi', sure: 3.6, kim: 'anlatici', kuyruk: 0.9, ses: { bas: 0.3, metin: 'Lê jina birîndar, bi lingê xwe yê şikestî, hat û Dilan hembêz kir.' }, tr: 'Ama yaralı kadın, kırık bacağıyla geldi ve Dilan\'a sarıldı.', efekt: [{ t: 0.4, ad: 'adim', ses: 0.25, tekrar: 4, aralik: 0.7 }] },
    { id: 'z24', sahne: 'zevi', sure: 2.8, kim: 'naze', ses: { bas: 0.3, metin: 'Baran… were…' }, tr: 'Baran… gel…', efekt: [{ t: 0, ad: 'tipi', ses: 0.16 }] },
    { id: 'a25', sahne: 'zevi', sure: 3.2, kim: 'anlatici', kuyruk: 0.8, ses: { bas: 0.4, metin: 'Deng di nav genim de dûr ket… û winda bû.' }, tr: 'Ses buğdayların arasında uzaklaştı… ve kayboldu.', efekt: [{ t: 0.2, ad: 'tipi', ses: 0.2 }] },
    { id: 'a26', sahne: 'sev', sure: 3.4, kim: 'anlatici', ses: { bas: 0.5, metin: 'Wê şevê, Nazê li ber nivînên zarokên xwe rûnişt û ji wan re lorî got.' }, tr: 'O gece Nazê çocuklarının yatağının yanına oturdu ve onlara ninni söyledi.', efekt: [{ t: 0.1, ad: 'cirk', ses: 0.3 }] },
    { id: 'r27', sahne: 'sev', sure: 3.6, kim: 'nazeR', kuyruk: 0.3, ses: { bas: 0.4, metin: 'Lorî lorî, berxêm lorî… Xewê xweş be çavê morî… Lorî lorî, berxêm lorî…' }, tr: 'Ninni ninni, kuzum ninni… Uykun tatlı olsun, boncuk gözlüm… Ninni ninni, kuzum ninni…' },
    { id: 'r28', sahne: 'dawi', sure: 2.4, kim: 'nazeR', kuyruk: 0.2, ses: { bas: 0.3, metin: 'Dê hayê hayê…' }, tr: 'Hadi ninni, ninni…' },
    { id: 'n28', sahne: 'dawi', sure: 3.6, kim: 'nine', ses: { bas: 0.5, metin: 'Ji wê rojê ve, li wî gundî kes ji dûr ve gazî zarokê xwe nake.' }, tr: 'O günden beri o köyde kimse çocuğunu uzaktan çağırmaz.', efekt: [{ t: 0, ad: 'cirk', ses: 0.25 }] },
    { id: 'n29', sahne: 'dawi', sure: 3.4, kim: 'nine', kuyruk: 0.8, ses: { bas: 0.3, metin: 'Ji ber ku ne her dengê ku navê te dizane, dostê te ye.' }, tr: 'Çünkü adını bilen her ses dostun değildir.', kirmizi: 'dostê' },
    { id: 'kapanis', sahne: 'kapanis', sure: 7, final: true, kim: 'nine', ses: { bas: 0.6, metin: 'Hebû… tune bû.' }, tr: 'Bir varmış… bir yokmuş.', efekt: [{ t: 0.2, ad: 'tin', ses: 0.3 }, { t: 4.0, ad: 'tipi', ses: 0.16 }] },
  ],
};
