// Ez ji te natirsim · Beşa 1 · "Aş" (Değirmen). Metin: metinler/natirsim-01-metin.md (kullanıcı onayladı, 2026-12-08). Görsel: 3B sinema
// stili (src/stiller3). Sesler: nine = Sulafat, anlatıcı = Enceladus (önceki hikâyelerle aynı), Miro = Achird, Hesen = Orus (kullanıcı
// örnekleri dinleyip seçti: ses-ornekleri/miro-Achird.wav, hesen-Orus.wav). Anlatım kuralı: anlatıcı >%50, ortadan kesitle açılış.
const K = 'native speaker of Northern Kurdish (Kurmanji) with a natural Kurmanji village accent, not a Turkish accent.';

export const SESLER = {
  nine: { ses: 'Sulafat', stil: `An elderly Kurdish grandmother in her seventies, a ${K} She tells an old tale by the stove on a winter night: slow, low and warm, wise and a little mysterious, with dramatic pauses; the last words of a sentence are almost whispered. "Lê divê tu bi rastî netirsî." is whispered.` },
  anlatici: { ses: 'Enceladus', stil: `A Kurdish man in his thirties, an intimate close-to-the-microphone storyteller, as if telling a secret to a friend late at night. Soft and warm, often half-whispered, tense in the scary moments. He is a ${K} A normal, engaging storyteller, not a horror-movie voice. He introduces each person clearly and calmly. The village rumours ("Reşê Şevê ew bir… Hesen ew kuşt.") and the man talking to the darkness are whispered; "dirêj bû… dirêjtir bû…" is slow and tense.` },
  miro: { ses: 'Achird', stil: `A 15-year-old Kurdish village boy whose voice is just breaking, a ${K} Polite and a little shy with adults; afraid of the dark. "Ez ji… ez ji te…" is a trembling, broken whisper of a terrified boy facing something huge in the dark. The other whispered lines are frightened and quiet.` },
  hesen: { ses: 'Orus', stil: `A big, silent Kurdish village miller of about 55, a ${K} His voice is deep, low and rough, slow and few-worded, stern and grave, never warm; a man carrying a heavy secret. He states his three rules slowly, one by one, like commands.` },
};

export const ISIM = { anlatici: null, nine: null, miro: 'MIRO', hesen: 'HESEN' };

export const SENARYO = {
  id: 'natirsim-01', baslik: 'Ez ji te natirsim · Beşa 1 · Aş', bolum: 1, ad: 'Aş', hedefSure: 180, kuyruk: 0.4,
  muzik: { dosya: 'natirsim-01.wav', ses: 0.28 },
  kanca: { yazi: 'Heft şev berê…', yaziTr: 'Yedi gece önce…', soru: 'Hesen bi kê re dipeyivî?', soruTr: 'Hesen kiminle konuşuyordu?' },
  vuruslar: [
    { id: 'k0', sahne: 'kesit', sure: 3.6, kim: 'miro', kuyruk: 0.9, ses: { bas: 1.2, metin: 'Ez ji… ez ji te…' }, tr: 'Ben sen… senden…', efekt: [{ t: 0, ad: 'ates', ses: 0.4 }, { t: 0, ad: 'tipi', ses: 0.14 }, { sondan: 0.55, ad: 'pof', ses: 0.5 }] },
    { id: 'k1', sahne: 'gecis', sure: 2.0 },
    { id: 'n1', sahne: 'efsane', sure: 2.2, kim: 'nine', ses: { bas: 0.3, metin: 'Hebû tune bû…' }, tr: 'Bir varmış, bir yokmuş…', efekt: [{ t: 0, ad: 'tipi', ses: 0.14 }] },
    { id: 'n2', sahne: 'efsane', sure: 3.4, kim: 'nine', ses: { bas: 0.3, metin: 'Li çiyayên me, bi şev, ji bin keviran tiştekî reş derdikeve.' }, tr: 'Dağlarımızda, geceleri, taşların altından kara bir şey çıkar.' },
    { id: 'n3', sahne: 'efsane', sure: 3.4, kim: 'nine', ses: { bas: 0.3, metin: 'Ewqas dirêj e ku serê wî nayê dîtin. Jê re dibêjin Reşê Şevê.' }, tr: 'O kadar uzundur ki başı görünmez. Ona Reşê Şevê derler.', kirmizi: 'Reşê Şevê.' },
    { id: 'n4', sahne: 'efsane', sure: 3, kim: 'nine', ses: { bas: 0.3, metin: 'Tenê gotinek wî disekinîne: "Ez ji te natirsim."' }, tr: 'Onu tek bir söz durdurur: "Senden korkmuyorum."', kirmizi: 'natirsim."' },
    { id: 'n5', sahne: 'efsane', sure: 2.6, kim: 'nine', kuyruk: 0.7, ses: { bas: 0.3, metin: 'Lê divê tu bi rastî netirsî.' }, tr: 'Ama gerçekten korkmaman gerekir.' },
    { id: 'baslik', sahne: 'baslik', sure: 2.8, efekt: [{ t: 0.15, ad: 'darbe', ses: 0.7 }, { t: 1.25, ad: 'tin', ses: 0.35 }] },
    { id: 'a7', sahne: 'gund', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Payîz bû. Genim hatibû dirûn û her mal li benda arê zivistanê bû.' }, tr: 'Güzdü. Buğday biçilmişti; her ev kışlık ununu bekliyordu.', efekt: [{ t: 0, ad: 'tipi', ses: 0.12 }] },
    { id: 'a8', sahne: 'as', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Aşê gund, saetekê dûrî gund, li binê geliyekî kevirî bû, li ber çemekî sar.' }, tr: 'Köyün değirmeni, köyden bir saat uzakta, taşlık bir boğazın dibindeydi, soğuk bir ırmağın kıyısında.' },
    { id: 'a9', sahne: 'gund', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Ev çîrok çîroka Miro ye. Miro panzdeh salî bû; sêwî bû, li cem metê xwe dima.' }, tr: 'Bu, Miro\'nun hikâyesi. Miro on beş yaşındaydı; öksüzdü, halasının yanında kalıyordu.', etiket: { ad: 'MIRO', tr: '15 yaşında · öksüz' } },
    { id: 'a10', sahne: 'gund', sure: 2.6, kim: 'anlatici', ses: { bas: 0.3, metin: 'Zivistanekê bavê wî çûbû çiyê û venegeriyabû.' }, tr: 'Bir kış babası dağa gitmiş ve dönmemişti.' },
    { id: 'a11', sahne: 'gund', sure: 2.6, kim: 'anlatici', ses: { bas: 0.3, metin: 'Ji wê şevê ve, Miro ji tariyê ditirsiya.' }, tr: 'O geceden beri Miro karanlıktan korkuyordu.', kirmizi: 'tariyê' },
    { id: 'a12', sahne: 'gund', sure: 3.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Wê payîzê, metê wî ew şand aş, da ku bibe şagirt û ji bo zivistanê ar qezenc bike.' }, tr: 'O güz halası onu değirmene yolladı; çırak olsun, kış için un kazansın diye.', efekt: [{ t: 0.3, ad: 'adim', ses: 0.22, tekrar: 5, aralik: 0.5 }] },
    { id: 'a13', sahne: 'as', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Xwediyê aş Hesenê Aşvan bû. Mêrekî mezin û bêdeng; li ser rûyê wî şopeke kûr hebû.' }, tr: 'Değirmenin sahibi Değirmenci Hesen\'di. İri, suskun bir adam; yüzünde derin bir iz vardı.', etiket: { ad: 'HESENÊ AŞVAN', tr: 'değirmenci' } },
    { id: 'a14', sahne: 'as', sure: 2.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Kesî ew bi ken nedîtibû.' }, tr: 'Kimse onu gülerken görmemişti.' },
    { id: 'a15', sahne: 'cok', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Payîza borî, şagirtê wî yê berê, Şêro, di coka aş de mirî hatibû dîtin.' }, tr: 'Geçen güz, önceki çırağı Şêro, değirmen arkında ölü bulunmuştu.', kirmizi: 'mirî', etiket: { ad: 'ŞÊRO', tr: 'önceki çırak' } },
    { id: 'a16', sahne: 'cok', sure: 3.6, kim: 'anlatici', kuyruk: 0.7, ses: { bas: 0.3, metin: 'Hinekan digot: "Reşê Şevê ew bir." Hinekan jî bi dizî digot: "Hesen ew kuşt."' }, tr: 'Kimi "Reşê Şevê aldı" diyordu. Kimi de gizlice "Hesen öldürdü" diyordu.', kirmizi: 'kuşt."' },
    { id: 'a17', sahne: 'as', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Miro bi êvarê re gihîşt aş. Çerx dizivirî, av dixuşiya, hundir ji arê spî bû.' }, tr: 'Miro akşamla birlikte değirmene vardı. Çark dönüyor, su şırıldıyordu; içerisi undan bembeyazdı.', efekt: [{ t: 0.2, ad: 'adim', ses: 0.22, tekrar: 6, aralik: 0.45 }] },
    { id: 'h18', sahne: 'as', sure: 2, kim: 'hesen', ses: { bas: 0.3, metin: 'Tu yê nû yî?' }, tr: 'Yeni gelen sen misin?' },
    { id: 'm19', sahne: 'as', sure: 2.4, kim: 'miro', ses: { bas: 0.3, metin: 'Erê, Apê Hesen. Navê min Miro ye.' }, tr: 'Evet, Hesen Amca. Adım Miro.' },
    { id: 'h20', sahne: 'as', sure: 2.4, kim: 'hesen', ses: { bas: 0.3, metin: 'Li vir sê qanûn hene. Baş guh bide.' }, tr: 'Burada üç kural var. İyi dinle.' },
    { id: 'h21', sahne: 'as', sure: 2.4, kim: 'hesen', ses: { bas: 0.3, metin: 'Gava çira vêket, dernekeve derve.' }, tr: 'Lamba yandıktan sonra dışarı çıkma.', kural: 1 },
    { id: 'h22', sahne: 'as', sure: 2.4, kim: 'hesen', ses: { bas: 0.3, metin: 'Bi şev, çi dengî bibihîzî, derî veneke.' }, tr: 'Gece ne duyarsan duy, kapıyı açma.', kural: 2 },
    { id: 'h23', sahne: 'as', sure: 2.6, kim: 'hesen', ses: { bas: 0.3, metin: 'Û her êvar, kulmek ar deyne ser kevirê reş.' }, tr: 'Ve her akşam kara taşın üstüne bir avuç un koy.', kural: 3 },
    { id: 'm24', sahne: 'as', sure: 1.6, kim: 'miro', ses: { bas: 0.3, metin: 'Çima?' }, tr: 'Neden?' },
    { id: 'h25', sahne: 'as', sure: 2.2, kim: 'hesen', kuyruk: 0.7, ses: { bas: 0.4, metin: 'Ji ber ku ez dibêjim.' }, tr: 'Çünkü ben öyle diyorum.' },
    { id: 'a26', sahne: 'as', sure: 3.4, kim: 'anlatici', ses: { bas: 0.4, metin: 'Miro kulmek ar danî ser kevirê reş, li ber derî. Kevir wek qeşayê sar bû.' }, tr: 'Miro kapının önündeki kara taşın üstüne bir avuç un koydu. Taş buz gibi soğuktu.' },
    { id: 'a27', sahne: 'hundir', sure: 3.2, kim: 'anlatici', ses: { bas: 0.5, metin: 'Wê şevê, Miro li ser çewalên arê raza… lê xew nehat çavên wî.' }, tr: 'O gece Miro un çuvallarının üstüne yattı… ama gözüne uyku girmedi.', efekt: [{ t: 0.1, ad: 'cirk', ses: 0.25 }] },
    { id: 'a28', sahne: 'hundir', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Nîvê şevê, derî hêdîka vebû. Hesen bi xwe derket derve.' }, tr: 'Gece yarısı kapı usulca açıldı. Hesen\'in kendisi dışarı çıktı.', efekt: [{ sesten: 1.4, ad: 'kapi', ses: 0.45 }] },
    { id: 'm29', sahne: 'hundir', sure: 2.2, kim: 'miro', ses: { bas: 0.3, metin: 'Lê… qanûna wî bû…' }, tr: 'Ama… bu onun kuralıydı…' },
    { id: 'a30', sahne: 'der', sure: 2.2, kim: 'anlatici', ses: { bas: 0.3, metin: 'Miro ji qelşa derî nêrî.' }, tr: 'Miro kapının aralığından baktı.' },
    { id: 'a31', sahne: 'der', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Hesen li ber kevirê reş sekinîbû… û bi tariyê re dipeyivî.' }, tr: 'Hesen kara taşın başında durmuş… karanlıkla konuşuyordu.', kirmizi: 'tariyê' },
    { id: 'a32', sahne: 'der', sure: 3, kim: 'anlatici', ses: { bas: 0.3, metin: 'Miro gotinên wî fêm nekirin. Tenê dengê çerxê dihat.' }, tr: 'Miro sözlerini anlayamadı. Yalnızca çarkın sesi geliyordu.', efekt: [{ t: 0.2, ad: 'gicirti', ses: 0.3 }] },
    { id: 'a33', sahne: 'der', sure: 3.6, kim: 'anlatici', kuyruk: 0.9, ses: { bas: 0.3, metin: 'Li ser zinarê li pişt Hesen, siyek dirêj bû… dirêjtir bû…' }, tr: 'Hesen\'in arkasındaki kayada bir gölge uzadı… daha da uzadı…', kirmizi: 'dirêjtir', efekt: [{ sondan: 0.6, ad: 'vurus', ses: 0.7 }] },
    { id: 'a34', sahne: 'hundir', sure: 2.8, kim: 'anlatici', ses: { bas: 0.4, metin: 'Miro çavên xwe girtin û heta sibê venekirin.' }, tr: 'Miro gözlerini kapadı ve sabaha kadar açmadı.' },
    { id: 'a35', sahne: 'sibe', sure: 3.8, kim: 'anlatici', ses: { bas: 0.5, metin: 'Sibehê, ar ji ser kevirê reş çûbû. Li şûna wê şopên piçûk hebûn… wek şopên rovî.' }, tr: 'Sabah kara taşın üstündeki un gitmişti. Yerinde küçük izler vardı… tilki izleri gibi.', efekt: [{ t: 0, ad: 'tipi', ses: 0.12 }] },
    { id: 'm36', sahne: 'sibe', sure: 1.8, kim: 'miro', ses: { bas: 0.3, metin: 'Kê ar xwar?' }, tr: 'Unu kim yedi?' },
    { id: 'h37', sahne: 'hundir', sure: 2.4, kim: 'hesen', ses: { bas: 0.3, metin: 'Kar bike, kurê min. Çewal li benda te ne.' }, tr: 'Çalış, evlat. Çuvallar seni bekliyor.' },
    { id: 'a38', sahne: 'hundir', sure: 3, kim: 'anlatici', ses: { bas: 0.3, metin: 'Miro çewalek rakir… û li bin wê, tiştek biriqî.' }, tr: 'Miro bir çuvalı kaldırdı… altında bir şey parladı.', efekt: [{ sondan: 0.8, ad: 'tin', ses: 0.4 }] },
    { id: 'a39', sahne: 'hundir', sure: 3, kim: 'anlatici', ses: { bas: 0.3, metin: 'Kêrek bû. Li ser destikê wê navek hatibû kolan.' }, tr: 'Bir bıçaktı. Sapına bir isim kazınmıştı.' },
    { id: 'm40', sahne: 'hundir', sure: 1.8, kim: 'miro', kuyruk: 0.9, ses: { bas: 0.3, metin: 'Şêro…' }, tr: 'Şêro…', kirmizi: 'Şêro…', efekt: [{ sondan: 0.7, ad: 'vurus', ses: 0.8 }] },
    { id: 'kapanis', sahne: 'kapanis', sure: 6.5, final: true, kim: 'nine', ses: { bas: 0.6, metin: 'Dê bidome…' }, tr: 'Devam edecek…', efekt: [{ t: 0.2, ad: 'gicirti', ses: 0.35 }, { t: 4.4, ad: 'tipi', ses: 0.15 }] },
  ],
};
