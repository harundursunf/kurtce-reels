// Ez ji te natirsim · Beşa 4 · "Ez ji te natirsim" · SON BÖLÜM. Metin: metinler/natirsim-04-metin.md (kullanıcı onayladı, 2026-12-09:
// son B + ninenin dersi + "rû bi rû"). Görsel: 3B sinema stili (src/natirsim). Sesler 1–3. bölümlerle aynı. En fazla 2:59.
// k0/m17 = 1. bölümün açılış kaydı (public/ses/natirsim-01/k0.wav), h20 = h7'nin yankılı kopyası: `kim` 'arsiv…' → istek atılmaz.
const K = 'native speaker of Northern Kurdish (Kurmanji) with a natural Kurmanji village accent, not a Turkish accent.';
const I = ' In Kurmanji the short vowel "i" sounds like Turkish "ı" (a short, central vowel), so "kevır" is said "ke-vır", never "ke-vir".';

export const SESLER = {
  nine: { ses: 'Sulafat', stil: `An elderly Kurdish grandmother in her seventies, a ${K} She ends an old tale by the stove on a winter night: slow, low and warm, wise and gentle, with dramatic pauses; the last words of a sentence are almost whispered. "Hebû… tune bû." is the soft, final closing of the whole tale.${I}` },
  anlatici: { ses: 'Enceladus', stil: `A Kurdish man in his thirties, an intimate close-to-the-microphone storyteller, as if telling a secret to a friend late at night. Soft and warm, often half-whispered, tense in the scary moments. He is a ${K} A normal, engaging storyteller, not a horror-movie voice. He speaks at an unhurried, calm pace and lets each sentence breathe. "Tarî. Tenê tarî." and "…û şopên rovî, ber bi gund ve diçûn." are whispered; "Û vê carê… ew rast bû." is quiet and proud.${I}` },
  miro: { ses: 'Achird', stil: `A 15-year-old Kurdish village boy whose voice is just breaking, a ${K} Polite and a little shy, afraid of the dark. "Çima?" is a quiet question. "Ez ji te natirsim." is said slowly, low and calm, completely steady and without any fear: the boy has finally overcome his fear.${I}` },
  hesen: { ses: 'Orus', stil: `A big, silent Kurdish village miller of about 55, a ${K} Tonight he lies in bed with a broken leg: his deep, rough voice is weak and tired, slow and grave, but warm towards the boy for the first time. He gives advice like a father.${I}` },
  gulizer: { ses: 'Vindemiatrix', stil: `A Kurdish village woman in her late forties, a ${K} A grieving mother. "Xwedêyo…" is a terrified, breathless gasp. "Te kurê min nekuşt… te ew girt." is quiet, tearful and full of gratitude, almost whispered.${I}` },
};

export const ISIM = { anlatici: null, nine: null, miro: 'MIRO', hesen: 'HESEN', gulizer: 'GULÎZER', arsivM: 'MIRO', arsivH: 'HESEN' };

export const SENARYO = {
  id: 'natirsim-04', baslik: 'Ez ji te natirsim · Beşa 4 · Beşa dawî', bolum: 4, ad: 'Beşa dawî', hedefSure: 179, kuyruk: 0.5,
  muzik: { dosya: 'natirsim-04.wav', ses: 0.28 },
  kanca: { yazi: 'Saetek berê…', yaziTr: 'Bir saat önce…' },
  vuruslar: [
    { id: 'k0', sahne: 'kesit', sure: 3.6, kim: 'arsivM', kuyruk: 0.9, ses: { bas: 1.2, metin: 'Ez ji… ez ji te…' }, tr: 'Ben sen… senden…', efekt: [{ t: 0, ad: 'ates', ses: 0.4 }, { t: 0, ad: 'tipi', ses: 0.14 }, { sondan: 0.55, ad: 'pof', ses: 0.5 }] },
    { id: 'k1', sahne: 'gecis', sure: 2.0 },
    { id: 'n1', sahne: 'efsane', sure: 2.2, kim: 'nine', ses: { bas: 0.3, metin: 'Hebû tune bû…' }, tr: 'Bir varmış, bir yokmuş…', efekt: [{ t: 0, ad: 'tipi', ses: 0.14 }] },
    { id: 'n2', sahne: 'efsane', sure: 3.2, kim: 'nine', kuyruk: 0.7, ses: { bas: 0.3, metin: 'Dibêjin, Reşê Şevê tenê ji dilekî bêtirs direve.' }, tr: 'Derler ki Reşê Şevê yalnızca korkusuz bir yürekten kaçar.', kirmizi: 'bêtirs' },
    { id: 'baslik', sahne: 'baslik', sure: 2.8, efekt: [{ t: 0.15, ad: 'darbe', ses: 0.7 }, { t: 1.25, ad: 'tin', ses: 0.35 }] },
    { id: 'a4', sahne: 'yatak', sure: 3.0, kim: 'anlatici', ses: { bas: 0.4, metin: 'Wê şevê, Hesen di nav nivînan de bû. Lingê wî şikestî bû.' }, tr: 'O gece Hesen yataktaydı. Bacağı kırıktı.', efekt: [{ t: 0, ad: 'cirk', ses: 0.2 }] },
    { id: 'a5', sahne: 'tas', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Li derve, li ser kevirê reş ar tunebû… û kes li ber wî nesekinîbû.', soz: 'Li derve, li ser kevırê reş ar tunebû… û kes li ber wî nesekinîbû.' }, tr: 'Dışarıda kara taşın üstünde un yoktu… ve başında kimse durmuyordu.', efekt: [{ t: 0, ad: 'tipi', ses: 0.14 }] },
    { id: 'h6', sahne: 'yatak', sure: 2.0, kim: 'hesen', ses: { bas: 0.3, metin: 'Miro… guh bide min.' }, tr: 'Miro… beni dinle.' },
    { id: 'h7', sahne: 'yatak', sure: 3.0, kim: 'hesen', ses: { bas: 0.3, metin: 'Gava ew mezin bibe, li serê wî nenêre. Li lingên wî binêre.' }, tr: 'Büyüdüğünde başına bakma. Ayaklarına bak.', kirmizi: 'lingên' },
    { id: 'm8', sahne: 'yatak', sure: 1.6, kim: 'miro', ses: { bas: 0.3, metin: 'Çima?' }, tr: 'Neden?' },
    { id: 'h9', sahne: 'yatak', sure: 2.6, kim: 'hesen', kuyruk: 0.8, ses: { bas: 0.3, metin: 'Ji ber ku tirsa te wî mezin dike.' }, tr: 'Çünkü onu senin korkun büyütür.', kirmizi: 'tirsa' },
    { id: 'a10', sahne: 'cik', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Miro kulmek ar hilda, meşale vêxist… û derket derve.' }, tr: 'Miro bir avuç un aldı, meşaleyi yaktı… ve dışarı çıktı.', efekt: [{ t: 0.4, ad: 'ates', ses: 0.35 }, { sondan: 1.0, ad: 'kapi', ses: 0.4 }] },
    { id: 'a11', sahne: 'yol', sure: 2.8, kim: 'anlatici', ses: { bas: 0.4, metin: 'Wê şevê, li ser riya gund, kesek din jî dihat.' }, tr: 'O gece köy yolunda başka biri de geliyordu.', efekt: [{ t: 0.4, ad: 'adim', ses: 0.14, tekrar: 5, aralik: 0.55 }] },
    { id: 'a12', sahne: 'yol', sure: 3.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Gulîzer bû. Hatibû ku hesabê kurê xwe ji Hesen bipirse.' }, tr: 'Gulîzer\'di. Oğlunun hesabını Hesen\'den sormaya gelmişti.' },
    { id: 'a13', sahne: 'yol', sure: 3.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Lê di navbera wê û aş de, ji bin keviran, sî rabû.', soz: 'Lê di navbera wê û aş de, ji bin kevıran, sî rabû.' }, tr: 'Ama onunla değirmen arasında, taşların altından gölge yükseldi.', efekt: [{ t: 0.4, ad: 'pof', ses: 0.35 }] },
    { id: 'g14', sahne: 'yol', sure: 1.8, kim: 'gulizer', ses: { bas: 0.2, metin: 'Xwedêyo…' }, tr: 'Allah\'ım…', efekt: [{ sondan: 0.5, ad: 'tin', ses: 0.35 }] },
    { id: 'a15', sahne: 'doruk', sure: 3.0, kim: 'anlatici', ses: { bas: 0.3, metin: 'Miro bezî… û xwe xist navbera Gulîzer û siyê.' }, tr: 'Miro koştu… ve kendini Gulîzer\'le gölgenin arasına attı.', efekt: [{ t: 0.2, ad: 'adim', ses: 0.25, tekrar: 6, aralik: 0.25 }] },
    { id: 'a16', sahne: 'doruk', sure: 3.4, kim: 'anlatici', ses: { bas: 0.3, metin: 'Sî mezin bû… ji kevirê reş mezintir… ji zinaran mezintir.', soz: 'Sî mezin bû… ji kevırê reş mezintir… ji zinaran mezintir.' }, tr: 'Gölge büyüdü… kara taştan büyük… kayalardan büyük.', kirmizi: 'mezintir.' },
    { id: 'm17', sahne: 'doruk', sure: 2.6, kim: 'arsivM', ses: { bas: 0.3, metin: 'Ez ji… ez ji te…' }, tr: 'Ben sen… senden…' },
    { id: 'a18', sahne: 'doruk', sure: 2.6, kim: 'anlatici', ses: { bas: 0.3, metin: 'Dengê wî şikest. Meşale vemirî.' }, tr: 'Sesi kırıldı. Meşale söndü.', efekt: [{ t: 0.1, ad: 'pof', ses: 0.5 }] },
    { id: 'a19', sahne: 'doruk', sure: 2.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Tarî. Tenê tarî.' }, tr: 'Karanlık. Yalnızca karanlık.' },
    { id: 'h20', sahne: 'doruk', sure: 3.2, kim: 'arsivH', kuyruk: 0.7, ses: { bas: 0.2, metin: 'Gava ew mezin bibe, li serê wî nenêre. Li lingên wî binêre.' }, tr: 'Büyüdüğünde başına bakma. Ayaklarına bak.', kirmizi: 'lingên' },
    { id: 'a21', sahne: 'doruk', sure: 2.6, kim: 'anlatici', ses: { bas: 0.3, metin: 'Miro serê xwe xwar kir… û li erdê nêrî.' }, tr: 'Miro başını eğdi… ve yere baktı.' },
    { id: 'a22', sahne: 'doruk', sure: 3.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Li ser qiravê, tenê şopên piçûk hebûn… şopên rovîyekî.' }, tr: 'Kırağının üstünde yalnızca küçük izler vardı… bir tilkinin izleri.', kirmizi: 'rovîyekî.' },
    { id: 'a23', sahne: 'doruk', sure: 2.4, kim: 'anlatici', ses: { bas: 0.3, metin: 'Sî bi qasî tirsa wî mezin bû.' }, tr: 'Gölge, onun korkusu kadar büyüktü.' },
    { id: 'a24', sahne: 'doruk', sure: 2.6, kim: 'anlatici', ses: { bas: 0.3, metin: 'Miro rabû ser xwe. Bêhneke kûr kişand.' }, tr: 'Miro doğruldu. Derin bir nefes aldı.' },
    { id: 'm25', sahne: 'doruk', sure: 2.6, kim: 'miro', kuyruk: 0.9, ses: { bas: 0.4, metin: 'Ez ji te natirsim.' }, tr: 'Senden korkmuyorum.', kirmizi: 'natirsim.' },
    { id: 'a26', sahne: 'doruk', sure: 2.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Û vê carê… ew rast bû.' }, tr: 'Ve bu sefer… doğruydu.' },
    { id: 'a27', sahne: 'doruk', sure: 3.6, kim: 'anlatici', kuyruk: 0.8, ses: { bas: 0.3, metin: 'Sî kurt bû, kurt bû… û bû rovîyekî piçûk û reş. Bi lez reviya bin keviran.', soz: 'Sî kurt bû, kurt bû… û bû rovîyekî piçûk û reş. Bi lez reviya bin kevıran.' }, tr: 'Gölge kısaldı, kısaldı… ve küçük, kara bir tilki oldu. Hızla taşların altına kaçtı.', donus: true, efekt: [{ t: 0.3, ad: 'pof', ses: 0.3 }] },
    { id: 'a28', sahne: 'sabah', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Sibehê, Miro kirasê Şêro da Gulîzerê, û her tişt jê re got.' }, tr: 'Sabah Miro, Şêro\'nun gömleğini Gulîzer\'e verdi ve ona her şeyi anlattı.' },
    { id: 'g29', sahne: 'sabah', sure: 3.0, kim: 'gulizer', kuyruk: 0.8, ses: { bas: 0.4, metin: 'Te kurê min nekuşt… te ew girt.' }, tr: 'Oğlumu sen öldürmedin… sen onu tuttun.', kirmizi: 'girt.' },
    { id: 'a30', sahne: 'aksam', sure: 3.6, kim: 'anlatici', ses: { bas: 0.4, metin: 'Ji wê rojê ve, Miro şagirtê aş ma. Û her êvar, kulmek ar datîne ser kevirê reş.', soz: 'Ji wê rojê ve, Miro şagirtê aş ma. Û her êvar, kulmek ar datîne ser kevırê reş.' }, tr: 'O günden sonra Miro değirmenin çırağı kaldı. Ve her akşam kara taşın üstüne bir avuç un koyar.', efekt: [{ t: 0, ad: 'tipi', ses: 0.12 }] },
    { id: 'b31', sahne: 'sibe', sure: 3.0, kim: 'anlatici', ses: { bas: 0.5, metin: 'Lê sibeha din, ar li ser kevir destnedayî mabû…', soz: 'Lê sibeha din, ar li ser kevır destnedayî mabû…' }, tr: 'Ama ertesi sabah taşın üstündeki un el değmeden duruyordu…', efekt: [{ t: 0, ad: 'tipi', ses: 0.14 }] },
    { id: 'b32', sahne: 'sibe', sure: 3.0, kim: 'anlatici', kuyruk: 1.0, ses: { bas: 0.3, metin: '…û şopên rovî, ber bi gund ve diçûn.' }, tr: '…ve tilki izleri köye doğru gidiyordu.', kirmizi: 'gund', efekt: [{ sondan: 0.8, ad: 'vurus', ses: 0.8 }] },
    { id: 'n33', sahne: 'dawi', sure: 3.4, kim: 'nine', ses: { bas: 0.4, metin: 'Tirs ne şerm e. Lê heke tu jê birevî… ew mezin dibe.' }, tr: 'Korku ayıp değildir. Ama ondan kaçarsan… büyür.', kirmizi: 'birevî…' },
    { id: 'n34', sahne: 'dawi', sure: 3.4, kim: 'nine', kuyruk: 0.8, ses: { bas: 0.3, metin: 'Gava tu rû bi rû lê binêrî… tu dibînî ku ew ne ewqas mezin e.' }, tr: 'Onunla yüz yüze gelince… o kadar büyük olmadığını görürsün.', kirmizi: 'rû bi rû' },
    { id: 'kapanis', sahne: 'kapanis', sure: 7, final: true, kim: 'nine', ses: { bas: 0.6, metin: 'Hebû… tune bû.' }, tr: 'Bir varmış… bir yokmuş.', efekt: [{ t: 0.2, ad: 'tin', ses: 0.3 }, { t: 4.0, ad: 'tipi', ses: 0.16 }] },
  ],
};
