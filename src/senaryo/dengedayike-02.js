// Dengê Dayikê · Beşa 2 · "Du Deng" (İki Ses). Metin: metinler/dengedayike-02-metin.md (kullanıcı onayladı, 2026-12-07). Görsel: 3B.
// Sesler 1. bölümle aynı. Nazê'nin uzaktan / derinden gelen sözleri (k0b, z12, z21) üretimden sonra uzaklık + yankı alır.
const K = 'native speaker of Northern Kurdish (Kurmanji) with a natural Kurmanji village accent, not a Turkish accent.';

export const SESLER = {
  nine: { ses: 'Sulafat', stil: `An elderly Kurdish grandmother in her seventies, a ${K} She tells an old tale by the stove on a winter night: slow, low and warm, wise and a little mysterious, with dramatic pauses; the last words of a sentence are almost whispered.` },
  anlatici: { ses: 'Enceladus', stil: `A Kurdish man in his thirties, an intimate close-to-the-microphone storyteller, as if telling a secret to a friend late at night. Soft and warm, often half-whispered, tense in the scary moments. He is a ${K} A normal, engaging storyteller, not a horror-movie voice. The lines about the red thing on the thorn and the mother at the door are whispered.` },
  naze: { ses: 'Achernar', stil: `A Kurdish village mother of about 35, a ${K} Her voice is warm and soft. At home she is calm, sweet and a little too smooth, smiling ("Were hundir", "Razê, lawo"). The other lines are calls from far away and from deep down in a gorge: weak, exhausted, longing, almost whispered ("ez li geliyê me…", "ez li vir im…"). One line is a sharp warning shouted from far away ("Dilan, neçe hundir!").` },
  baran: { ses: 'Zephyr', stil: `An 8-year-old Kurdish boy, a ${K} A small, high, sleepy childish voice in bed at night, gently begging his mother.` },
  dilan: { ses: 'Aoede', stil: `A 16-year-old Kurdish girl, a ${K} Brave but frightened. Some lines are whispered to herself in the dark; one is a sudden cry ("Dayê?!"); others are quiet and stubborn.` },
  silo: { ses: 'Charon', stil: `A very old Kurdish village shepherd of about 80, a ${K} Slow, low, raspy and grave, like telling an old warning. The last line is a quiet, heavy question.` },
};

export const ISIM = { anlatici: null, nine: null, naze: 'NAZÊ', baran: 'BARAN', dilan: 'DILAN', silo: 'APÊ SILO' };

export const SENARYO = {
  id: 'dengedayike-02', baslik: 'Dengê Dayikê · Beşa 2 · Du Deng', bolum: 2, ad: 'Du Deng', hedefSure: 125, kuyruk: 0.5,
  muzik: { dosya: 'dengedayike-02.wav', ses: 0.3 },
  kanca: { soru: 'Diya we li zeviyê ye. Kî li malê ye?', soruTr: 'Anneniz tarlada. Evdeki kim?', yazi: 'Du deng. Yek dayik.', yaziTr: 'İki ses. Tek anne.' },
  vuruslar: [
    { id: 'k0', sahne: 'kanca', sure: 1.6, kim: 'naze', ses: { bas: 0.3, metin: 'Dilan, were hundir.' }, tr: 'Dilan, içeri gel.', efekt: [{ t: 0, ad: 'cirk', ses: 0.35 }] },
    { id: 'k0b', sahne: 'kanca', sure: 1.8, kim: 'naze', ses: { bas: 0.05, metin: 'Dilan, neçe hundir!' }, tr: 'Dilan, içeri girme!' },
    { id: 'n1', sahne: 'harman', sure: 2.4, kim: 'nine', ses: { bas: 0.4, metin: 'Hebû tune bû…' }, tr: 'Bir varmış, bir yokmuş…', efekt: [{ t: 0, ad: 'tipi', ses: 0.14 }] },
    { id: 'n2', sahne: 'harman', sure: 3.2, kim: 'nine', ses: { bas: 0.3, metin: 'Dengê dayikê, şev û roj, ji zeviyê gazî dikir.' }, tr: 'Annenin sesi, gece gündüz tarladan çağırıyordu.' },
    { id: 'baslik', sahne: 'baslik', sure: 2.8, efekt: [{ t: 0.15, ad: 'darbe', ses: 0.7 }, { t: 1.25, ad: 'tin', ses: 0.35 }] },
    { id: 'a4', sahne: 'tandir', sure: 3, kim: 'anlatici', ses: { bas: 0.4, metin: 'Ji wê rojê ve, Dilan her tim li diya xwe dinêrî.' }, tr: 'O günden sonra Dilan gözünü annesinden ayırmadı.', efekt: [{ t: 0.1, ad: 'ates', ses: 0.35 }] },
    { id: 'a5', sahne: 'tandir', sure: 3, kim: 'anlatici', ses: { bas: 0.3, metin: 'Nanê ku wê dipijand, hundirê wî xav dima.' }, tr: 'Annesinin pişirdiği ekmeğin içi çiğ kalıyordu.', efekt: [{ t: 0.1, ad: 'ates', ses: 0.3 }] },
    { id: 'a6', sahne: 'kopek', sure: 3, kim: 'anlatici', ses: { bas: 0.4, metin: 'Kûçikê malê, her ku ew didît, dewtiya.' }, tr: 'Evin köpeği onu her gördüğünde havlıyordu.', efekt: [{ t: 0.1, ad: 'ewtin', ses: 0.55 }, { sesten: 1.6, ad: 'ewtin', ses: 0.6 }] },
    { id: 'a7', sahne: 'gece', sure: 2.6, kim: 'anlatici', ses: { bas: 0.4, metin: 'Û êdî ji Baran re lorî negot.' }, tr: 'Ve artık Baran\'a ninni söylemiyordu.', efekt: [{ t: 0.1, ad: 'cirk', ses: 0.3 }] },
    { id: 'b8', sahne: 'gece', sure: 2.4, kim: 'baran', ses: { bas: 0.3, metin: 'Dayê, ji min re lorîyekê bibêje…' }, tr: 'Anne, bana bir ninni söyle…', efekt: [{ sondan: 2.2, ad: 'cirk', ses: 0.4 }] },
    { id: 'z9', sahne: 'gece', sure: 2.4, kim: 'naze', ses: { bas: 0.3, metin: 'Razê, lawo. Ez li vir im.' }, tr: 'Uyu, oğlum. Ben buradayım.' },
    { id: 'd10', sahne: 'gece', sure: 2.2, kim: 'dilan', ses: { bas: 0.3, metin: 'Çima tu nêzîkî me nabî?' }, tr: 'Neden bize yaklaşmıyorsun?' },
    { id: 'a11', sahne: 'pencere', sure: 2.8, kim: 'anlatici', ses: { bas: 0.4, metin: 'Wê şevê, Dilan ji pencereyê li zeviyê nêrî.' }, tr: 'O gece Dilan pencereden tarlaya baktı.', efekt: [{ t: 0.1, ad: 'cirk', ses: 0.35 }] },
    { id: 'z12', sahne: 'pencere', sure: 3.2, kim: 'naze', ses: { bas: 0.3, metin: 'Dilan… keça min… ez li geliyê me…' }, tr: 'Dilan… kızım… ben vadideyim…' },
    { id: 'd13', sahne: 'pencere', sure: 1.6, kim: 'dilan', kuyruk: 0.6, ses: { bas: 0.2, metin: 'Dayê?!' }, tr: 'Anne?!' },
    { id: 'a14', sahne: 'berbang', sure: 3.2, kim: 'anlatici', ses: { bas: 0.5, metin: 'Bi berbangê re, Dilan werîsek hilda û ber bi geliyê ve çû.' }, tr: 'Şafakla birlikte Dilan bir ip aldı ve vadiye doğru gitti.', efekt: [{ t: 0.1, ad: 'adim', ses: 0.25, tekrar: 8, aralik: 0.4 }, { t: 0, ad: 'tipi', ses: 0.12 }] },
    { id: 's15', sahne: 'berbang', sure: 3.2, kim: 'silo', ses: { bas: 0.3, metin: 'Keça min, li pey dengê ku ji geliyê tê neçe.' }, tr: 'Kızım, vadiden gelen sesin peşinden gitme.' },
    { id: 'd16', sahne: 'berbang', sure: 2.2, kim: 'dilan', ses: { bas: 0.3, metin: 'Ew diya min e, Apê Silo.' }, tr: 'O benim annem, Apê Silo.' },
    { id: 's17', sahne: 'berbang', sure: 2.4, kim: 'silo', kuyruk: 0.8, ses: { bas: 0.3, metin: 'Ma diya te ne li malê ye?' }, tr: 'Annen evde değil mi?' },
    { id: 'a18', sahne: 'geli', sure: 3, kim: 'anlatici', ses: { bas: 0.5, metin: 'Dilan werîs bi darekê ve girê da û daket jêr.' }, tr: 'Dilan ipi bir ağaca bağladı ve aşağı indi.', efekt: [{ t: 0.3, ad: 'gicirti', ses: 0.35 }, { sesten: 1.8, ad: 'pof', ses: 0.3 }] },
    { id: 'a19', sahne: 'geli', sure: 2.8, kim: 'anlatici', ses: { bas: 0.4, metin: 'Li ser stiriyekê, tiştekî sor dilerizî…' }, tr: 'Bir dikenin üstünde kırmızı bir şey titriyordu…', efekt: [{ t: 0, ad: 'tipi', ses: 0.14 }] },
    { id: 'd20', sahne: 'geli', sure: 2, kim: 'dilan', ses: { bas: 0.3, metin: 'Laçika diya min…' }, ku: 'Laçikê diya min…', tr: 'Annemin yazması…' },
    { id: 'z21', sahne: 'geli', sure: 2.6, kim: 'naze', ses: { bas: 0.3, metin: 'Dilan… ez li vir im…' }, tr: 'Dilan… buradayım…' },
    { id: 'a22', sahne: 'geli', sure: 3.2, kim: 'anlatici', ses: { bas: 0.4, metin: 'Lê werîs têr nekir. Dilan, bi laçikê re, vegeriya malê.' }, tr: 'Ama ip yetmedi. Dilan yazmayla eve döndü.', efekt: [{ t: 0.2, ad: 'gicirti', ses: 0.3 }] },
    { id: 'a23', sahne: 'ev', sure: 3.2, kim: 'anlatici', ses: { bas: 0.5, metin: 'Diya wê li ber derî sekinîbû… û laçikeke sor li serê wê bû.' }, tr: 'Annesi kapıda duruyordu… ve başında kırmızı bir yazma vardı.' },
    { id: 'd24', sahne: 'ev', sure: 3.2, kim: 'dilan', ses: { bas: 0.3, metin: 'Laçika diya min li geliyê bû… ya li serê wê ji ku hat?' }, ku: 'Laçikê diya min li geliyê bû… ya li serê wê ji ku hat?', tr: 'Annemin yazması vadideydi… onun başındaki nereden geldi?' },
    { id: 'z25', sahne: 'ev', sure: 2.8, kim: 'naze', kuyruk: 0.750, ses: { bas: 0.4, metin: 'Tu li ku bûyî, keça min? Were hundir.' }, tr: 'Neredeydin, kızım? İçeri gel.', efekt: [{ sondan: 0.7, ad: 'vurus', ses: 0.8 }] },
    { id: 'kapanis', sahne: 'kapanis', sure: 6.5, final: true, kim: 'nine', ses: { bas: 0.6, metin: 'Dê bidome…' }, tr: 'Devam edecek…', efekt: [{ t: 0.2, ad: 'gicirti', ses: 0.4 }] },
  ],
};
