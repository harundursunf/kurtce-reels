// Ez ji te natirsim · Beşa 2 · "Kevirê Reş" (Kara Taş). Metin: metinler/natirsim-02-metin.md (kullanıcı onayladı, 2026-12-08). Görsel:
// 3B sinema stili (src/natirsim). Sesler 1. bölümle aynı; yeni: Gulîzer. Kullanıcı (2026-12-08): Kurmancî kısa i = Türkçe ı → "kevir"
// seslendirmede `soz`'da "kevır" (altyazı "kevir" kalır); anlatıcı sakin tempoda, cümle içi duraklar sıkıştırılmaz.
const K = 'native speaker of Northern Kurdish (Kurmanji) with a natural Kurmanji village accent, not a Turkish accent.';
const I = ' In Kurmanji the short vowel "i" sounds like Turkish "ı" (a short, central vowel), so "kevır" is said "ke-vır", never "ke-vir".';

export const SESLER = {
  nine: { ses: 'Sulafat', stil: `An elderly Kurdish grandmother in her seventies, a ${K} She tells an old tale by the stove on a winter night: slow, low and warm, wise and a little mysterious, with dramatic pauses; the last words of a sentence are almost whispered. "Çiqas tu bitirsî… ew ewqas mezin dibe." is whispered.${I}` },
  anlatici: { ses: 'Enceladus', stil: `A Kurdish man in his thirties, an intimate close-to-the-microphone storyteller, as if telling a secret to a friend late at night. Soft and warm, often half-whispered, tense in the scary moments. He is a ${K} A normal, engaging storyteller, not a horror-movie voice. He speaks at an unhurried, calm pace and lets each sentence breathe. He introduces each person clearly and calmly. "Paşê, di bin zinaran de, tiştek livî." and "Li pişt wî, derî qîjiya." are whispered; "dirêj bû… ji Hesen dirêjtir… ji zinaran dirêjtir…" is slow and tense.${I}` },
  miro: { ses: 'Achird', stil: `A 15-year-old Kurdish village boy whose voice is just breaking, a ${K} Polite and a little shy with adults; afraid of the dark. "Min… min tiştek nedît, Apê Hesen." is a trembling, frightened lie of a boy who has just been caught.${I}` },
  hesen: { ses: 'Orus', stil: `A big, silent Kurdish village miller of about 55, a ${K} His voice is deep, low and rough, slow and few-worded, stern and grave, never warm; a man carrying a heavy secret. "Te çi dît?!" is a sudden, harsh, low demand. "Ez ji te natirsim." is calm, quiet and completely steady, like talking to a neighbour, without any fear. "Te kirasê wî dît…" is low, heavy and slow.${I}` },
  gulizer: { ses: 'Vindemiatrix', stil: `A Kurdish village woman in her late forties, a ${K} A grieving mother who has worn only black since her son died a year ago: a low, dry, tired voice, controlled and bitter, not old, not a grandmother. She whispers to a boy with suspicion and pain; "Lê Şêro wek masiyekî avjenî dikir." is quiet and bitter.${I}` },
};

export const ISIM = { anlatici: null, nine: null, miro: 'MIRO', hesen: 'HESEN', gulizer: 'GULÎZER' };

export const SENARYO = {
  id: 'natirsim-02', baslik: 'Ez ji te natirsim · Beşa 2 · Kevirê Reş', bolum: 2, ad: 'Kevirê Reş', hedefSure: 180, kuyruk: 0.5,
  muzik: { dosya: 'natirsim-02.wav', ses: 0.28 },
  kanca: { yazi: 'Çend saet berê…', yaziTr: 'Birkaç saat önce…', soru: 'Kirasê Şêro çima li cem Hesen e?', soruTr: 'Şêro\'nun gömleği neden Hesen\'de?' },
  vuruslar: [
    { id: 'k0', sahne: 'kesit', sure: 3.0, kim: 'hesen', kuyruk: 0.9, ses: { bas: 1.0, metin: 'Te çi dît?!' }, tr: 'Ne gördün?!', efekt: [{ t: 0.55, ad: 'darbe', ses: 0.55 }, { t: 0, ad: 'cirk', ses: 0.2 }] },
    { id: 'k1', sahne: 'gecis', sure: 2.0 },
    { id: 'n1', sahne: 'efsane', sure: 2.2, kim: 'nine', ses: { bas: 0.3, metin: 'Hebû tune bû…' }, tr: 'Bir varmış, bir yokmuş…', efekt: [{ t: 0, ad: 'tipi', ses: 0.14 }] },
    { id: 'n2', sahne: 'efsane', sure: 3.2, kim: 'nine', ses: { bas: 0.3, metin: 'Dibêjin, Reşê Şevê bi tirsa mirovan têr dibe.' }, tr: 'Derler ki Reşê Şevê insanların korkusuyla beslenir.', kirmizi: 'tirsa' },
    { id: 'n3', sahne: 'efsane', sure: 3.0, kim: 'nine', kuyruk: 0.7, ses: { bas: 0.3, metin: 'Çiqas tu bitirsî… ew ewqas mezin dibe.' }, tr: 'Ne kadar korkarsan… o kadar büyür.', kirmizi: 'mezin' },
    { id: 'baslik', sahne: 'baslik', sure: 2.8, efekt: [{ t: 0.15, ad: 'darbe', ses: 0.7 }, { t: 1.25, ad: 'tin', ses: 0.35 }] },
    { id: 'a5', sahne: 'roj', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Miro kêra Şêro di nav kincên xwe de veşart, û tiştek ji Hesen re negot.' }, tr: 'Miro, Şêro\'nun bıçağını giysilerinin arasına sakladı ve Hesen\'e hiçbir şey söylemedi.' },
    { id: 'a6', sahne: 'yol', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Berî êvarê, jinek bi çewalekî genim li ser pişta xwe hat aş.' }, tr: 'Akşamdan önce, sırtında bir çuval buğdayla bir kadın değirmene geldi.', efekt: [{ t: 0.3, ad: 'adim', ses: 0.2, tekrar: 6, aralik: 0.55 }] },
    { id: 'a7', sahne: 'yol', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Ew Gulîzer bû: diya Şêro. Ji payîza borî ve, wê tenê reş li xwe dikir.' }, tr: 'Gulîzer\'di bu: Şêro\'nun annesi. Geçen güzden beri yalnızca kara giyiyordu.', etiket: { ad: 'GULÎZER', tr: 'Şêro\'nun annesi' } },
    { id: 'a8', sahne: 'as', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Gulîzer ji Hesen re gotinek jî negot. Tenê lê nêrî… wek ku li kujerekî binêre.' }, tr: 'Gulîzer Hesen\'e tek kelime etmedi. Yalnızca ona baktı… bir katile bakar gibi.', kirmizi: 'kujerekî' },
    { id: 'a9', sahne: 'as', sure: 2.8, kim: 'anlatici', ses: { bas: 0.3, metin: 'Gava Hesen çû hundir, Gulîzer bi dizî nêzîkî Miro bû.' }, tr: 'Hesen içeri girince Gulîzer gizlice Miro\'ya yaklaştı.' },
    { id: 'g10', sahne: 'as', sure: 3.0, kim: 'gulizer', ses: { bas: 0.3, metin: 'Şêro ji tu tiştî netirsiya, lawo… ji vî mêrî pê ve.' }, tr: 'Şêro hiçbir şeyden korkmazdı, evlat… bu adamdan başka.', kirmizi: 'mêrî' },
    { id: 'g11', sahne: 'as', sure: 2.6, kim: 'gulizer', ses: { bas: 0.3, metin: 'Ev a wî bû. Bigire… wê te biparêze.' }, tr: 'Bu onundu. Al… seni korur.' },
    { id: 'a12', sahne: 'as', sure: 2.4, kim: 'anlatici', ses: { bas: 0.3, metin: 'Morîkeke şîn bû, morîka nezerê.' }, tr: 'Mavi bir boncuktu, nazar boncuğu.' },
    { id: 'm13', sahne: 'as', sure: 2.0, kim: 'miro', ses: { bas: 0.3, metin: 'Şêro çawa mir, xaltî?' }, tr: 'Şêro nasıl öldü, teyze?' },
    { id: 'g14', sahne: 'as', sure: 3.2, kim: 'gulizer', kuyruk: 0.7, ses: { bas: 0.3, metin: 'Dibêjin di avê de xeniqî. Lê Şêro wek masiyekî avjenî dikir.' }, tr: 'Suda boğuldu diyorlar. Ama Şêro balık gibi yüzerdi.' },
    { id: 'a15', sahne: 'as', sure: 2.6, kim: 'anlatici', ses: { bas: 0.3, metin: 'Gulîzer arê xwe hilgirt û bê silav çû.' }, tr: 'Gulîzer ununu aldı ve selam vermeden gitti.', efekt: [{ t: 0.6, ad: 'adim', ses: 0.16, tekrar: 5, aralik: 0.55 }] },
    { id: 'a16', sahne: 'sev', sure: 3.0, kim: 'anlatici', gece: true, ses: { bas: 0.5, metin: 'Wê şevê, Hesen çira vêxist… û dîsa derket derve.' }, tr: 'O gece Hesen lambayı yaktı… ve yine dışarı çıktı.', efekt: [{ t: 0, ad: 'cirk', ses: 0.2 }, { sondan: 0.9, ad: 'kapi', ses: 0.4 }] },
    { id: 'h17', sahne: 'sev', sure: 2.4, kim: 'hesen', kuyruk: 0.7, ses: { bas: 0.3, metin: 'Qanûna yekem, Miro. Ji bîr neke.' }, tr: 'Birinci kural, Miro. Unutma.', kural: 1 },
    { id: 'a18', sahne: 'pey', sure: 3.4, kim: 'anlatici', donus: true, ses: { bas: 0.4, metin: 'Lê Miro dixwest bizane. Morîka şîn di destê xwe de guvaşt… û da pey wî.' }, tr: 'Ama Miro bilmek istiyordu. Mavi boncuğu avucunda sıktı… ve peşinden gitti.', efekt: [{ sondan: 1.2, ad: 'adim', ses: 0.14, tekrar: 4, aralik: 0.5 }] },
    { id: 'a19', sahne: 'pey', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Vê carê Hesen li ber kevirê reş nesekinî. Ew hilkişiya zinarên ser çem.', soz: 'Vê carê Hesen li ber kevırê reş nesekinî. Ew hilkişiya zinarên ser çem.' }, tr: 'Bu sefer Hesen kara taşın başında durmadı. Irmağın üstündeki kayalara tırmandı.' },
    { id: 'a20', sahne: 'pey', sure: 2.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Miro xwe li pişt zinarekî veşart.' }, tr: 'Miro bir kayanın arkasına saklandı.' },
    { id: 'a21', sahne: 'zinar', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Hesen li ser kevirekî rûnişt, rûyê wî li tariyê. Bêdeng. Bêlivîn.', soz: 'Hesen li ser kevırekî rûnişt, rûyê wî li tariyê. Bêdeng. Bêlivîn.' }, tr: 'Hesen bir taşın üstüne oturdu, yüzü karanlığa dönük. Sessiz. Kıpırtısız.' },
    { id: 'a22', sahne: 'zinar', sure: 2.6, kim: 'anlatici', ses: { bas: 0.4, metin: 'Paşê, di bin zinaran de, tiştek livî.' }, tr: 'Sonra kayaların altında bir şey kıpırdadı.', efekt: [{ sondan: 0.3, ad: 'pof', ses: 0.3 }] },
    { id: 'a23', sahne: 'zinar', sure: 4.0, kim: 'anlatici', kuyruk: 0.8, ses: { bas: 0.3, metin: 'Siyek reş ji bin keviran rabû… dirêj bû… ji Hesen dirêjtir… ji zinaran dirêjtir…', soz: 'Siyek reş ji bin kevıran rabû… dirêj bû… ji Hesen dirêjtir… ji zinaran dirêjtir…' }, tr: 'Taşların altından kara bir gölge yükseldi… uzadı… Hesen\'den uzun… kayalardan uzun…', kirmizi: 'dirêjtir…' },
    { id: 'a24', sahne: 'zinar', sure: 2.0, kim: 'anlatici', ses: { bas: 0.3, metin: 'Bêhna Miro çikiya.' }, tr: 'Miro\'nun nefesi kesildi.' },
    { id: 'a25', sahne: 'zinar', sure: 2.6, kim: 'anlatici', ses: { bas: 0.3, metin: 'Lê Hesen nelivî. Ne reviya, ne qîriya.' }, tr: 'Ama Hesen kıpırdamadı. Ne kaçtı, ne bağırdı.' },
    { id: 'h26', sahne: 'zinar', sure: 2.6, kim: 'hesen', kuyruk: 0.9, ses: { bas: 0.5, metin: 'Ez ji te natirsim.' }, tr: 'Senden korkmuyorum.', kirmizi: 'natirsim.' },
    { id: 'a27', sahne: 'zinar', sure: 2.8, kim: 'anlatici', ses: { bas: 0.3, metin: 'Dengê wî ne bilind bû… wek ku ji cîranekî re biaxive.' }, tr: 'Sesi yüksek değildi… bir komşuyla konuşur gibiydi.' },
    { id: 'a28', sahne: 'zinar', sure: 3.6, kim: 'anlatici', ses: { bas: 0.3, metin: 'Û sî… paşve çû. Kurt bû, kurt bû… û di bin keviran de winda bû.', soz: 'Û sî… paşve çû. Kurt bû, kurt bû… û di bin kevıran de winda bû.' }, tr: 'Ve gölge… geri çekildi. Kısaldı, kısaldı… ve taşların altında kayboldu.' },
    { id: 'a29', sahne: 'zinar', sure: 3.4, kim: 'anlatici', kuyruk: 0.8, ses: { bas: 0.4, metin: 'Wê gavê Miro fêm kir: Hesen ew xwedî nedikir. Her şev, wî ew disekinand.' }, tr: 'O an Miro anladı: Hesen onu beslemiyordu. Her gece onu durduruyordu.', kirmizi: 'disekinand.' },
    { id: 'a30', sahne: 'veger', sure: 3.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Miro bezî aş û xwe avête ser çewalan. Dilê wî wek çerxê dizivirî.' }, tr: 'Miro değirmene koştu, kendini çuvalların üstüne attı. Kalbi çark gibi dönüyordu.', efekt: [{ t: 0, ad: 'adim', ses: 0.25, tekrar: 6, aralik: 0.26 }] },
    { id: 'a31', sahne: 'veger', sure: 2.6, kim: 'anlatici', ses: { bas: 0.4, metin: 'Derî vebû. Destekî giran zendê wî girt.' }, tr: 'Kapı açıldı. Ağır bir el bileğini kavradı.', efekt: [{ t: 0.1, ad: 'kapi', ses: 0.45 }, { sondan: 0.3, ad: 'darbe', ses: 0.5 }] },
    { id: 'h32', sahne: 'veger', sure: 1.8, kim: 'hesen', ses: { bas: 0.2, metin: 'Te çi dît?!' }, tr: 'Ne gördün?!' },
    { id: 'm33', sahne: 'veger', sure: 2.4, kim: 'miro', ses: { bas: 0.3, metin: 'Min… min tiştek nedît, Apê Hesen.' }, tr: 'Ben… ben bir şey görmedim, Hesen Amca.' },
    { id: 'a34', sahne: 'veger', sure: 2.8, kim: 'anlatici', kuyruk: 0.8, ses: { bas: 0.4, metin: 'Hesen demekê lê nêrî… paşê destê wî berda.' }, tr: 'Hesen bir süre ona baktı… sonra elini bıraktı.' },
    { id: 'a35', sahne: 'sibe', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Sibehê, Hesen ji bo neft û xwê çû gund. Miro bi tenê ma.' }, tr: 'Sabah Hesen gaz yağı ve tuz için köye gitti. Miro yalnız kaldı.', efekt: [{ t: 0, ad: 'tipi', ses: 0.12 }] },
    { id: 'a36', sahne: 'sindoq', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Di quncikê aş de sindoqeke kevn hebû. Her tim qefilandî bû.' }, tr: 'Değirmenin köşesinde eski bir sandık vardı. Hep kilitliydi.' },
    { id: 'a37', sahne: 'sindoq', sure: 2.6, kim: 'anlatici', ses: { bas: 0.3, metin: 'Miro bi kêra Şêro qefl vekir.' }, tr: 'Miro kilidi Şêro\'nun bıçağıyla açtı.', efekt: [{ sondan: 0.6, ad: 'tin', ses: 0.4 }] },
    { id: 'a38', sahne: 'sindoq', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Di hundir de kirasek hebû: dirandî… û bi xwînê reş bûbû.' }, tr: 'İçinde bir gömlek vardı: yırtık… ve kandan kararmış.', kirmizi: 'xwînê', efekt: [{ t: 0.1, ad: 'gicirti', ses: 0.3 }] },
    { id: 'a39', sahne: 'sindoq', sure: 3.4, kim: 'anlatici', kuyruk: 0.8, ses: { bas: 0.3, metin: 'Li ser stûyê wî, bi destê dayikekê, navek hatibû dirûtin: Şêro.' }, tr: 'Yakasına, bir anne eliyle, bir isim işlenmişti: Şêro.', kirmizi: 'Şêro.' },
    { id: 'a40', sahne: 'derR', sure: 2.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Li pişt wî, derî qîjiya.' }, tr: 'Arkasında kapı gıcırdadı.', efekt: [{ sesten: 0.6, ad: 'gicirti', ses: 0.45 }] },
    { id: 'h41', sahne: 'derR', sure: 2.6, kim: 'hesen', kuyruk: 1.0, ses: { bas: 0.4, metin: 'Te kirasê wî dît…' }, tr: 'Onun gömleğini gördün…', kirmizi: 'kirasê', efekt: [{ sondan: 0.8, ad: 'vurus', ses: 0.8 }] },
    { id: 'kapanis', sahne: 'kapanis', sure: 6.5, final: true, kim: 'nine', ses: { bas: 0.6, metin: 'Dê bidome…' }, tr: 'Devam edecek…', efekt: [{ t: 0.2, ad: 'gicirti', ses: 0.35 }, { t: 4.4, ad: 'tipi', ses: 0.15 }] },
  ],
};

// Kısa sürüm (Reels, en fazla 2:59; kullanıcı 2026-12-08): 7 anlatıcı cümlesi çıkar, 3'ünün ikinci yarısı kesilir (klipler
// src/veri/natirsim-02-kisa.json). Tam sürüm (3:29) YouTube için durur: Natirsim-2-Tam.
const CIKAR = ['a12', 'a15', 'a20', 'a24', 'a27', 'a34', 'a40'];
const KISALT = {
  a7: { sure: 3.0, ses: { bas: 0.4, metin: 'Ew Gulîzer bû: diya Şêro.' }, tr: 'Gulîzer\'di bu: Şêro\'nun annesi.' },
  a21: { ses: { bas: 0.4, metin: 'Hesen li ser kevirekî rûnişt, rûyê wî li tariyê.', soz: 'Hesen li ser kevırekî rûnişt, rûyê wî li tariyê.' }, tr: 'Hesen bir taşın üstüne oturdu, yüzü karanlığa dönük.' },
  a36: { ses: { bas: 0.4, metin: 'Di quncikê aş de sindoqeke kevn hebû.' }, tr: 'Değirmenin köşesinde eski bir sandık vardı.' },
  // a40 ("derî qîjiya") yok: kapı gıcırtısı Hesen'in sözünden önce
  h41: { ses: { bas: 0.9, metin: 'Te kirasê wî dît…' }, efekt: [{ t: 0.1, ad: 'gicirti', ses: 0.45 }, { sondan: 0.8, ad: 'vurus', ses: 0.8 }] },
};
export const SENARYO_KISA = {
  ...SENARYO, hedefSure: 179, muzik: { dosya: 'natirsim-02-kisa.wav', ses: 0.28 },
  vuruslar: SENARYO.vuruslar.filter((v) => !CIKAR.includes(v.id)).map((v) => (KISALT[v.id] ? { ...v, ...KISALT[v.id] } : v)),
};
