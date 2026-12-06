# Türkçe Reels altyapısı · nasıl yapılıyor (notlar)

Kaynak: `C:\eğitmen\reels-videolari\` (00–50 notları) ve asıl proje `C:\reelsvideo` (`CLAUDE.md`, `stil.md`, `kural.md`).
Kürtçe dizi bu altyapıyı **kopyalayarak** kurulacak; `C:\reelsvideo`'ya dokunulmaz.

## Bir cümlede
Kamera yok: 1080×1920, 30 fps, her kare Remotion (React) ile koddan çizilir. Ses Gemini TTS ile üretilir, müzik ve efektler
Python/numpy ile sentezlenir (telif yok). Çıktı H.264 MP4 (`--crf=16`) + AAC.

## Akış (sıra önemli: metin → kareler → ses → müzik → render)
1. **Senaryo** `src/senaryo/<video>.js`: tek kaynak. İki dışa aktarım:
   - `SESLER`: karakter → `{ ses: 'Charon', stil: 'doğal dilde okuma yönergesi' }`
   - `SENARYO`: `id`, `etiket`, `hedefSure`, `okunus` (yazılış→okunuş), `muzik`, `vuruslar[]`
   - Vuruş: `id`, `sahne`, `sure` (en az), `kim`, `ses { bas, metin, soz (TTS'e giden, <short pause>), ton }`,
     `balon` (ekrana yazılan kısa replik), `balonBas`, `ekran` (sahne tarifi), `efekt [{ t | sesten | sondan, ad, ses, tekrar, aralik }]`,
     işaretler `nabiz`, `donus`, `final`; kapanışa ayrı `sahne: 'kapanis'`.
2. **Seslendirme** `node araclar/ses-gemini-coklu.mjs <video>`
   - Uç: `POST https://generativelanguage.googleapis.com/v1beta/interactions`, başlık `x-goog-api-key`.
     Gövde: `model`, `input: [{ type:'user_input', content:[{ type:'text', text, annotations:[{ type:'speech_metadata', style }] }] }]`,
     `response_format: { type:'audio' }`, `generation_config: { speech_config: [{ voice }] }`. Cevap base64 PCM/WAV, 24 kHz mono.
   - Model `gemini-3.8-flash-tts` (yedek `gemini-2.5-flash-preview-tts`; kota dolarsa `...-lite-tts`, bir videonun hepsi aynı modelden).
   - **Karakter başına tek istek**: o karakterin bütün cümleleri `<long pause>` ile birleştirilir, kayıt sessizliklerden dinamik
     programlamayla cümlelere bölünür ("uyum hatası" 1'in altı iyi). `--bol` yeniden böler (istek harcamaz), `--kesim kim=1.2,4.5` elle.
   - Ücretsiz katman: **günde 10 istek, dakikada 3** → karakterler arasında 25 sn beklenir. Metin kesinleşmeden ses üretilmez.
   - Çıktı: `public/ses/<video>/<id>.wav`, ham `_tamami-<kim>.wav`, süre + duraklar `src/veri/<video>-ses.json`.
   - Ses seçimi: `node araclar/ses-karakter-ornek.mjs <karakter> "<stil>" "<metin>" Ses1 Ses2` (ses başına 1 istek) → dinle, seç.
     Türkçede seçilenler: Charon (tok, yaşlı erkek), Puck (genç, telaşlı), Orus (anlatıcı). Adaylar: Algieba, Alnilam, Iapetus, Fenrir, Achird.
   - Anahtar `C:\reelsvideo\.gemini-key` (okunmaz, paylaşılmaz).
3. **Zamanlama** `src/zaman.js → zamanCizelgesi`: vuruş süresi ses klibinden çıkar; ses uzarsa her şey kendiliğinden kayar.
   Cümle içi anlar (bir satırın düşmesi vb.) **kayıttaki duraklardan okunur**, tahminle yazılmaz.
4. **Görsel** `src/<Video>.jsx` + `src/Root.jsx` kaydı. İskeletler: `motor.jsx` (`PivotVideo`, sahne sahne) ve `cizim.jsx`
   (`CizimVideo`: tek büyük dünya sayfası, kamera anahtar kareleri arasında kesmesiz kayar, `tema` ile zemin/renk değişir).
   - Konuşan netleşir ve %3 büyür, dinleyen %55'e solar. Balon kelimeleri ses hızında belirir, kuyruk konuşana bakar.
   - Vektör karakter (`Vektor.jsx`): ağız klibin o anında ses varsa açılır (`sesVar`), göz 118 karede bir kırpar, kafa hafif sallanır.
   - **Ders:** gerçekçi insan yüzü elle SVG ile çizilmez (12 deneme reddedildi). Ya görsel üreticiden PNG (`karakter-kes.py` keser,
     arka planı saydamlaştırır), ya da sade vektör karakter.
5. **Müzik ve efekt**: `muzik-*.py <video> --sure --nabiz --donus --final --kapanis` (videoya özel sentez; diyalogda ses 0.28,
   konuşurken kısılır). Efektler `efekt-*.py` ile sentez → `public/efekt/*.wav`. Kullanıcı geçişte whoosh/vuu istemiyor.
6. **Kontrol**: `node araclar/kareler.mjs <Kompozisyon> <video>` → her vuruştan bir kare, 6'şar kare tek temas sayfasında.
7. **Render**: `node araclar/render.mjs <Kompozisyon> ciktilar/<video>.mp4` (arka planda, log `out/log/`), `--concurrency=2`.
   Makine 7,4 GB RAM, GPU yok: aynı anda tek render, 70 sn video ≈ 20 dk. Ardından `ses-olc.py --ozet`: SESSİZ / KISIK / TAŞMA kalmaz.

## Ekran yerleşimi (Reels arayüzü)
Üst bar ~256 px · sahne 340–1100 · ekran yazısı 1170–1500 · **1500 altı boş** (Instagram açıklaması) · sağdan 150 px boşluk (beğeni düğmeleri).
Yazı tiplerinde `latin-ext` alt kümesi şart (Kürtçe ê î û ş ç için de).

## Kullanıcının çalışma tercihleri (Türkçe projeden)
- Seçimi **PNG kare görerek** yapar: önce tek kare, sonra video. Kararları tek mesajda verir.
- Sadelik ve gerçeklik sever; "kimse çirkin olmasın".
- Her bölüm için yeni sohbet; proje klasöründe açılır, `CLAUDE.md` kendiliğinden okunur.

## Kürtçe dizide farklı olacaklar (açık konular)
- **Gemini TTS'in Kürtçe okuması denenmedi.** İlk iş: 2–3 sesle kısa Kürtçe örnek (her ses 1 istek), kulakla kontrol.
  Kötü çıkarsa yazılışı okunuşa çeviren `okunus` eşlemesi ya da başka bir ses servisi düşünülür.
- Lehçe (Kurmancî / Zazakî / Soranî) kullanıcıya sorulacak; metin ve ses seçimi buna bağlı.
- Pivot Yazılım kuralları (marka, "ÖRNEK VERİ", yasak kelimeler) bu diziye **uygulanmaz**; bu bir hikâye kanalı.
- Bölüm sonu merak kancası (cliffhanger) ve sorgu sahneleri yeni kalıp; Mustafa Bey'in "bir soru, bir saat" kalıbı yerine.
