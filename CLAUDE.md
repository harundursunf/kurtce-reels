# Kürtçe Reels · paranormal dizi

Instagram'da **Kürtçe**, bölümlü, cinli-perili hikâyeler: cinayet, sorgu, her bölüm sonunda bir sonrakini merak ettiren kanca.
Türkçede bu tür çok, Kürtçede boşluk var. Kullanıcı Türkçe konuşur; video metinleri Kürtçe, notlar ve dokümanlar Türkçe.

## Altyapı
`C:\reelsvideo`daki Türkçe Reels altyapısının (Remotion + Gemini TTS + numpy müzik/efekt) mantığı burada yeniden kurulur;
`C:\reelsvideo`ya dokunulmaz. Nasıl çalıştığı: `notlar/01-turkce-altyapi-nasil-yapiliyor.md`. `node_modules` oradan kopyalandı (Remotion 4.0.535).

## Kararlar
- **Stil: 3 · Renkli 2D animasyon** (kullanıcı seçti, 2026-12-05). Kod `src/stiller/Animasyon.jsx`.
- **Lehçe: Kurmancî.** Kullanıcı örnek metni okunaklı buldu.
- **Sayfa antoloji olacak:** her hikâye ayrı bir dizi. **İlk hikâye: *Derzî* (İğne)**, elk/meyreman inancı üstüne.
  Bu hikâyede "cin mi, insan mı?" belirsizliği yok: elk gerçek; soru "iğneyi kim çekti, neden?".
  Taslak: `notlar/03-derzi-senaryo-taslak.md`. Folklor kaynağı: `notlar/02-hikaye-arastirmasi.md`.
- **Kanal: Instagram @hebutunebuu** ("Hebû tune bû" = bir varmış bir yokmuş; kullanıcı açtı). Ad alanı önerisi:
  "Hebû Tune Bû | Kürtçe Paranormal Hikayeler" (kullanıcı "cin hikayeleri" demek istemedi). Her bölüm anlatıcının "Hebû tune bû…" sözüyle açılır.
  Sayfada **genel hikâyeler de** paylaşılacak, yalnızca korku değil (2026-12-05); ad alanında "Paranormal" yerine örn. "Kürtçe Hikâyeler" önerildi.
- **Profil fotoğrafı (kesin, 2026-12-05):** yazı + kilim halkası (ilk turdaki 6): koyu zemin, kırmızı kilim halkası, hilal, "HEBÛ / TUNE BÛ"
  (Montserrat 900), kırmızı çizgi, "ÇÎROKÊN KURDÎ". Yüklenecek dosya `ciktilar/hebutunebuu-profil.png` (1080×1080). Kod `src/profil/Profil.jsx`
  → `P6`; öteki denemeler `ciktilar/profil/` (`PP-Hepsi.png` resimli 1–6, `L-Hepsi.png` aynı tarzda 5 çeşit). Yeniden çıkarmak:
  `node araclar/pp-kareleri.mjs PP-6` (ayrı giriş ve paket, `Root.jsx`'e ve `out/bundle`'a dokunmaz; başka sohbette render sürerken çalıştırma).
- **Anlatıcı: erkek, normal anlatıcı** (korku filmi sesi değil; yer yer gergin, kilit cümlelerde fısıltı). Nine sesi denendi, beğenilmedi.
  Erkek denemeleri: `ses-ornekleri/anlatici-A-Charon.wav` (sakin, derin), `-B-Enceladus` (fısıltılı, yakın), `-C-Algenib` (pürüzlü köylü).
  Araç `araclar/ses-ornek.mjs` (`--bekle N`: dakikada 3 sınırı için). Kullanıcı Gemini kotasını (günde 10) idareli harcamamızı
  istiyor: istekleri boşa harcama. Ücretliye geçmeyecek. İkinci hesabın anahtarı `c:\KürtçeReels\.gemini-key` dosyasında
  (2026-12-05 kondu, çalışıyor, `gemini-3.8-flash-tts` erişilebilir); araç önce ona bakar, yoksa `C:\reelsvideo\.gemini-key`.
  Kalan hak API'den okunamaz: AI Studio'nun kullanım sayfasında görünür. Günlük hak Pasifik gece yarısı (Türkiye 11:00) yenilenir.
- **Beğenilenler (2026-12-05):** Anlatıcı B (Enceladus) ve nine Sulafat. Öneri: nine = çerçeve (her bölümü "Hebû tune bû…" ile açar,
  efsane kısmı ve "Dê bidome…"), B = olaylar ve gerilim. Kullanıcı onayı bekleniyor. Hecê'nin sesi nineden belirgin farklı olmalı.
- Karakter ses denemeleri: `ses-ornekleri/rojin-Leda.wav`, `rojin-Despina.wav`, `bese-Kore.wav`, `hece-Gacrux.wav`.
- **Altyazı:** Kürtçe büyük, hemen altında küçük Türkçe çeviri (kullanıcı istedi); konuşanın adı küçük renkli hap. Yazı tipi Baloo 2
  (Fredoka'da kalın konturla î şapkası ĩ gibi görünüyordu). En alta değil, 1170–1500 arasına (1500 altını Instagram örter).
- Video öncesi kare onayı: `ciktilar/derzi/D1-Kapi.png`, `D1-Tandir.png` (kod `src/derzi/`).
- Derzî kararları: sorgucu Rojîn (ölen gelinin kız kardeşi), katil kaynana Besê (silahı elk), dönem eski yıllar (telefonsuz köy),
  finalde iğne Rojîn'de kalır.

## Yazı stili: 2 · SİNEMA (kesin, 2026-12-05)
Kullanıcı sinemayı seçti; `Derzi1` varsayılanı `yazi = 2`. Sol üstte kırmızı dikey çizgili ince başlık (HEBÛ TUNE BÛ / Derzî — Beşa N /
@hebutunebuu, Montserrat); altta yarı saydam koyu kutuda satır bir kerede; konuşanın adı satır başında pembe; anlatıcı italik; Türkçe
çeviri altında daha açık kutuda, italik. Yeni bölümler bu stille yapılır. Yayın dosyası: `ciktilar/derzi-01-yayin.mp4`.

## Antoloji ilkesi (kullanıcı, 2026-12-05)
Kullanıcı çok sayıda hikâye paylaşacak: kanal geneli öğeler (profil fotoğrafı, marka, başlık/kapanış dili) tek bir hikâyeye (Derzî)
dayanmasın; hikâyeye özel olan yalnızca bölümün kendisi ve kapanış kancası.

## Hikâye 2: Dengê Dayikê (Annenin Sesi) · seçildi (2026-12-05) · 3 bölüm × ~2 dk
Xapxapok inancı (annenin sesiyle çocuğu çağırır, yaklaştıkça uzaklaşır). Ters köşe: tarladan çağıran yaralı gerçek anne, evdeki anne
yaratık; ipucu "Xapxapok asla yaklaşmaz". Plan `notlar/04-dengedayike-plan.md` (bölümler, kişiler, görünüm, son seçenekleri A/B/C),
1. bölüm metni `metinler/dengedayike-01-metin.md` (onay bekliyor). Yaz/hasat görünümü, Derzî'den farklı yüzler ve sesler.

## Görsel üretici denemesi (2026-12-05) · REDDEDİLDİ, silindi
Gemini API ücretsiz hesapta görsel üretmiyor (görsel modelleri 429, kota 0). Yerel Stable Diffusion (OpenVINO, işlemci) kurulup 5 stil
+ derinlikle canlandırma denendi; kullanıcı beğenmedi, model ve örnekler tamamen silindi. Kullanıcı **kodla çizdiğimiz yapıda** kalmak,
ama daha gerçekçi görünen kod stilleri görmek istiyor (bkz. "Stil denemeleri 2").

## Bulutta render: GitHub Actions (kullanıcı seçti, 2026-12-06) · bilgisayar ısınmasın
Depo `harundursunf/kurtce-reels` (2026-12-07'den beri herkese açık) (GitHub girişi bilgisayarda kayıtlı; anahtar `git credential fill` ile alınır, ekrana yazılmaz).
`.gitignore`: node_modules, out, ciktilar, ses-ornekleri, public/film, `.gemini-key*`. İş akışı `.github/workflows/render.yml`:
`hazirla` (kare sayısı → parça matrisi) · `parca` (her parça ayrı sunucuda, sessiz, `--gl=swangle`, `--concurrency=2`) · `birlestir`
(ses `yalnizSes` props'uyla 3B çizilmeden, ffmpeg ile birleştirme, "video" çıktısı 7 gün). Araç `node araclar/bulut.mjs
baslat <Komp> <ad> [parca=10] [ses_props] | durum | bekle | indir | log`. Bulut hızı ~4 sn/kare/sunucu; DengeDayike-1 10 parçayla
~40 dk, ~170 dakika kota (özel depo ayda 2000 dk ücretsiz). Kod değişince önce `git push` (bulut depodaki hâli çizer).
Yalnız ses değiştiyse yeniden çizme: `npx remotion render src/index.jsx <Komp> out/sesyeni/ses.wav --codec=wav --props='{"yalnizSes":true}'`
+ ffmpeg ile videoya yeniden bağla. Yerel parçalı render (molalı) `araclar/parcali-render.mjs` de var.

## Hikâye 3: "Ez ji te natirsim" (değirmen, Reşê Şevê) · 4 bölüm × ~3 dk (kullanıcı, 2026-12-07)
Plan `notlar/05-degirmen-plan.md` (Miro, Hesenê Aşvan, Şêro, Gulîzer; Hesen'in üç kuralı; son A/B seçilecek). 1. bölüm metni
`metinler/natirsim-01-metin.md` (onay bekliyor; Miro ve Hesen için yeni ses seçilecek). **Anlatım kuralları** (kullanıcı onayladı):
nine çerçevesi aynen; erkek anlatıcı >%50; her bölüm ortadan heyecanlı bir kesitle açılır, sonra "… berê" + "Hebû tune bû…";
her karakter ilk göründüğünde anlatıcı tanıtır (+ isim etiketi).
**Görsel: 1 · Sinema** (kullanıcı seçti): `src/stiller3/` (sahne `sahneAs.js`: gürültü dokuları, `mergeVertices` ile yumuşak kayalar,
fiziksel ışık birimleri: meşale 30 cd alevin üstünde, ay 2.2; insan oranlarında `Miro4`; eklemli `ResheSheve`), görüntü işleme
`RenderStilleri.jsx` (EffectComposer: bloom 0.55/0.45/eşik 0.97, yakın çekimde alan derinliği, OutputPass, turkuaz-turuncu renk +
gren + vinyet). Öteki 5 stil denemesi `ciktilar/stiller3/AS-Hepsi.png`. Kare başına ~1,6 sn (bu PC), yağlı boya 4,4 sn.
Zayıf nokta: yakın çekim yüzleri manken gibi; geniş/orta çekim ve siluet ağırlıklı anlatım, karakter modelleri üretimde iyileşecek.
**Reşê Şevê tasarımı (kullanıcı onayladı, `ciktilar/stiller3/AS-Varlik2.png`):** A+B karışımı `pelerin2`/`pelerin3`: öne eğik küçük
kukulete, kemikli omuzlar, dizde yırtık pelerin, yenlerden dizlerin altına inen iskelet kollar ve dal gibi parmaklar, ince uzun bacaklar;
canlı gölge (ışık almaz, kenarları duman, kameraya döner; `GolgeVarlik` + tuvale çizilmiş siluet, `sahneAs.js`). Arkasındaki kaya
ay ışığıyla aydınlatılır (`arkaAy`) ki siluet okunsun. Öneri: hikâye boyunca kollar sarkık, 4. bölüm dorugunda kol uzanır (`pelerin3`),
finalde kara tilkiye dönüşür. Elenenler: A duman siluet, B düz pelerin, C sahipsiz gölge (gölge düşüren görünmez şekil, ileride kullanılabilir).
**Beşa 1 "Aş" HAZIR (2026-12-08) · yayın `ciktilar/natirsim-01-yayin.mp4` (202 sn; bulut 20 parça ~25 dk):** senaryo `src/senaryo/natirsim-01.js`, video `src/natirsim/Bolum1.jsx` → `Natirsim-1`
(~202 sn). Sesler: nine Sulafat, anlatıcı Enceladus, **Miro = Achird, Hesen = Orus** (kullanıcı örneklerden seçti). Nine kaydı kaymıştı
(Reşê Şevê n4'e geçmişti) → `--kesim nine=2.4,10.1,18.4,25.2,28.9`; "Dê bidome…" Derzî 1'in fısıltısı. Süre 220→202 sn: cümle içi
0,5 sn üstü duraklar 0,5'e indirildi (20 ms geçiş), kuyruk 0,4. Dünyalar `src/natirsim/dunyalar.js` (bogazKur: gece/akşam/şafak modları,
`lamba(k)`, `buyuyenGolge(kaynak, hedef, o)`; hundirKur: değirmen içi, `kapiAc`; gundKur), kişiler `src/natirsim/kisiler4.js` (`Insan4`,
`Miro`, `Hesen` iri + bıyık + yanak izi + unlu önlük; saç bandı yüzün arkasında; göz kapanınca parıltı gizli), çizim `UcSinema.jsx`
(EffectComposer, bloom eşik 0.97, odak verilince alan derinliği). Ekran yazıları: isim etiketi (vuruşta `etiket`), kural sayıları
(`kural`), "Heft şev berê…", kapı aralığı maskesi. Ortam sesi `public/efekt/irmak.wav`, `cark.wav`; müzik `--dizi saba` (yeni)
`--gece 137 --donus 153.4 --vurus 167.1 --ara 168 --kapanis 195.9 --motifler 62,80,98,120`. Ses ölçümü temiz. Bulut `--gl=swangle`
ile composer çalışıyor (denendi). Ders: point/sprite malzemesinde doku yoksa kare çizilir (`noktaDoku`); kamera değirmen duvarının
içinde kalmasın (ön duvar z −9.43…−8.98).
**Beşa 2 "Kevirê Reş" HAZIR (2026-12-09) · yayın `ciktilar/natirsim-02-yayin.mp4` (kısa, 2:58, 100 MB) ve `natirsim-02-tam-yayin.mp4` (3:29, 116 MB); bulut #7 26 dk, #8 50 dk; ses ölçümü temiz (−25,1 dB):** kullanıcı en fazla **2:59** istedi →
iki sürüm: `Natirsim-2` (Reels, 178,3 sn; 7 anlatıcı cümlesi çıkar: a12 a15 a20 a24 a27 a34 a40, a7/a21/a36 ikinci yarıları kesik →
`src/veri/natirsim-02-kisa.json`, `public/ses/natirsim-02/a7k.wav` …) ve `Natirsim-2-Tam` (YouTube, 209 sn). Senaryo
`src/senaryo/natirsim-02.js` (`SENARYO`, `SENARYO_KISA`), video `src/natirsim/Bolum2.jsx` (`surum(SEN, veri)` fabrikası; kısada olmayan
vuruş varsa sahne görüntüyle geçer). Müzik `natirsim-02.wav` / `natirsim-02-kisa.wav` (`--dizi saba`, gece a30, donus a35). Yeni:
**Gulîzer** (`Gulizer()`: `Insan4` + `etek`, `yazma`, `kep:false`; ses **Vindemiatrix**, örnekler `ses-ornekleri/gulizer-*.wav`
Pulcherrima/Erinome da var, kullanıcıya sorulmadı), `NazarBoncugu`, ırmağın üstündeki kayalık `zinarG` (+ `zinarAy`: sol duvar ay
ışığında, gölge siluet okunsun; gölge `rs.kok.scale` ile yükselir en fazla 0.8 ≈ 5 m), değirmen içinde sandık + kilit + kanlı gömlek
(`kirasDoku`, yakada ŞÊRO; yakın çekimde `kam.up = -x`). "kevir" `soz`'da "kevır"; anlatıcı tarifine "unhurried, calm pace"; duraklar
sıkıştırılmadı. Anlatıcı kaydı a24–a28'de kaymıştı: sessizlik haritasıyla `--kesim` (3.8 yine 503). Ders: dikey karede ikili çekim için
kamera ~3,8 m uzakta olmalı; yuzKamera'yı başka kişinin içine düşürme (m33 siyah çıkmıştı).
**Beşa 3 "Şêro" (2026-12-09, bulutta render, 172,7 sn ≤ 2:59):** metin `metinler/natirsim-03-metin.md` (onaylı), senaryo
`src/senaryo/natirsim-03.js`, video `src/natirsim/Bolum3.jsx` → `Natirsim-3`. Yeni ses **Şêro = Puck** (kullanıcı onayladı; k0 ve s10
aynı söz). 5 istek `.gemini-key-3`. Anlatıcıda "çerx sekinî" a23'e kaymıştı → `--kesim` (a22|a23 = 67,95). Geçmiş sahneler (`kesit`,
`gRoj`, `gSev`, `gCok`) `d.gecmis` ile solgun/soğuk/titrek (UcSinema renk geçişi) + köşede "PAYÎZA BORÎ". Yeni: `Sero()` (kisiler4),
`kirasDoku` dışa açık, çarkın önünde tahta **iskele** (yalnız 3. bölüm; çark değirmenin sağ duvarının yanında, ön duvar onu kapatıyordu),
çarka sıkışan dal, sıçrama damlaları, kırık bacağa tahta atel, yatan kişiye yukarıdan kamera (`kam.up` baş yönü). Efektler
`araclar/efekt-natirsim.py` → `su.wav`, `krak.wav`. Müzik `--gece` a22, `--donus` a27. Ders: meşale yüze yakınsa yüz patlar
(ışığı ×0,3, kolu yana); yuzKamera'nın düştüğü yerde başka kişi/duvar olmasın (siyah kare).
**Beşa 3 yayın (2026-12-09):** `ciktilar/natirsim-03-yayin.mp4` (172,8 sn, 179 MB; geçmiş sahnelerin greni dosyayı büyütüyor), ses temiz.
**Beşa 4 · SON HAZIR (2026-12-09) · yayın `ciktilar/natirsim-04-yayin.mp4` (174,1 sn, 84 MB, ses temiz) · hikâye bitti (4 bölüm):** kullanıcı **son B**'yi seçti (ertesi sabah un el değmemiş, tilki izleri köye gider)
+ ninenin dersi + kullanıcının eklediği "Gava tu rû bi rû lê binêrî… tu dibînî ku ew ne ewqas mezin e." + "Hebû… tune bû." (DawiKart,
`hikaye="EZ JI TE NATIRSIM"`). Metin `metinler/natirsim-04-metin.md`, senaryo `src/senaryo/natirsim-04.js`, video `Bolum4.jsx` →
`Natirsim-4`. k0/m17 = 1. bölümün açılış kaydı, h20 = h7 + yankı (`kim: 'arsivM'/'arsivH'`, istek atılmaz). 5 istek `.gemini-key`.
Anlatıcıda a15–a19 bir cümle kaymıştı (gemini-3.8 dinletmesi doğru saniyeleri verdi) → `--kesim`. Yeni: `Tilki()` (kara tilki, parlayan
göz), kırağı (`qiravDoku`), kırağıda koyu izler (`izler2` kopyası) ve köye giden beyaz izler. **Ders:** boğaz zemini gürültüyle 0–0,15
kabarık; yere konan düzlemler ışınla zemin yüksekliğine oturtulmalı (yoksa toprağın altında kalır). Kesit kamerası 1. bölümle aynı.
**Son A'ya dönüldü (kullanıcı, 2026-12-09):** izler köye gitmez (b31/b32 çıktı, kayıtları duruyor); şafakta taşta yenmiş un + pati izleri.
4. bölüm yayın 165,7 sn (bulutta birleştirme sırada beklediği için parçalar indirilip yerelde birleştirildi; ses `yalnizSes` ile yerelde).
**YouTube filmleri (2026-12-09, kullanıcı: "ara bölümler olmadan, film tadında", hem dikey hem yatay):** 11:36, bölüm başları 0:00 · 3:15 ·
6:27 · 9:02. Kesilen: 2–4. bölümlerin kesiti, "… berê", tekrarlanan "Hebû tune bû…", başlık kartı; 1–3'ün "Dê bidome…" kapanışı; ninenin
bölüm başı efsane sözleri kalır; 2. bölüm tam sürüm. **Dikey** `ciktilar/natirsim-film-dikey.mp4`: `node araclar/ns-film.mjs` (yayın
mp4'lerinden ffmpeg, render yok). **Yatay** `ciktilar/natirsim-film-yatay.mp4` (1920×1080): `src/film/NatirsimFilm.jsx` →
`Natirsim-Film-Yatay` (bölümler `yatay` prop'uyla: `UcSinema gen/yuk`, kamera oranı 16:9, `AltyaziYatay` motor'da, başlık/son kartı
kaydırılır), bulutta 20 parça ~80 dk; bir parça hata verdi → API `rerun-failed-jobs`. Ham çıktı 3,2 GB: belleğe değil `curl` ile diske
indir (yönlendirme adresi `redirect:'manual'` ile alınır). YouTube metni `ciktilar/youtube/natirsim-youtube.txt`. Kullanıcı yatayı
YouTube için istiyor (normal sayfada sığar, yan çevirince tam ekran).
**Depo herkese açık (2026-12-07, kullanıcı istedi; commit e-postası görünür, sorun değil dedi):** GitHub Actions render ücretsiz ve sınırsız.

## Blender denemesi (2026-12-10) · GitHub'da çalışıyor, yön kararı kullanıcıda
Kullanıcı "Blender'la çok iyi videolar yapamaz mıyız" dedi. İş akışı `.github/workflows/blender.yml` (Blender 5.2.5 önbellekli,
xvfb), sahne `blender/degirmen.py` (Ez ji te natirsim boğazı tamamen koddan: kaya perdeleri, değirmen, çark, ırmak, ağaçlar, otlar,
kepenekli Miro, meşale, sis, ay; `--kamera genis,yakin,cark --ornek N --yuzde N --motor cycles|eevee --anim a-b`). Araç:
`node araclar/bulut.mjs blender <betik> "<args>"`, `kareler <hedef> [çalıştırma no]`. Kareler `ciktilar/blender/deneme2-cycles|eevee/`.
**Süre (GitHub, 4 çekirdek, GPU yok):** Cycles yarım boy 32 örnek ~63 sn/kare (tam boy ~4 dk), EEVEE yazılımla tam boy ~3,5 dk
(GPU'suz EEVEE hızlı değil). three.js ~4 sn/kare. 3 dk'lık bölüm Cycles'la ~300 sunucu-saat (20 paralel ≈ 15 saat).
**Ders:** ışık, sis, yansıma Blender'da belirgin iyi; ama koddan kurulan karakter ve yapılar yine kaba (Miro ilkel şekiller).
Beğenilen Blender videolarının kalitesi hazır modellerden (Poly Haven, MakeHuman/MPFB, Mixamo) ve GPU'dan gelir.
Bu bilgisayarda Blender çalıştırma izni verilmedi (`.blender/` indirildi, git dışı, kullanılmıyor).
**Kullanıcı önerimi seçti (1. yol): Blender = model atölyesi, çizim three.js'te kalır.** Karakterler MakeHuman ile:
`blender/insan.py` (bulutta, `node araclar/bulut.mjs blender blender/insan.py "--karakter miro --dolap hayir" 5.2.5 evet`):
MPFB 2.0.18 + CC0 sistem varlıkları (önbellekli) → `KARAKTERLER` (phenotype, hedefler, ten/göz/kaş/kirpik/saç/kıyafet) → şekil
anahtarları ve değiştiriciler işlenir, 1 kat inceltme → `<ad>.glb` (163 kemik: çene, göz kapağı `orbicularis03/04`, parmaklar),
`dokular/`, `bilgi.json`, önizleme. `--dolap kiyafet|sac` seçenekleri yan yana çizer (`--glb hayir` ile hızlı). Varlık adları tam
eşleşir (`male_` ≠ `female_`). Miro: 1,65 m, `young_caucasian_male` + three.js'te esmer çarpan, `short04` saç (kumun altına oturur),
`eyebrow001`, `eyelashes01`, `male_casualsuit05` (ceket+gömlek+pantolon) + `shoes01`. Model `public/model/miro.glb` (21 MB, henüz git'te değil).
three.js: `src/mh/MiroKarsilastirma.jsx` (`glbYukle`, `mhHazirla`: opak gövde, saça alfa kesme, **göz tek yüzlü sade malzeme**
(GLB'nin iki yüzlüsünde göz kara çıkıyordu), kıyafet dokusu renk tonuna göre yeniden boyanır `yenidenBoya`, kum kafatasından
ölçülüp kafa kemiğine bağlanır; `MIRO_GIYIM`), `src/mh/mhKisi.js` (Insan4 benzeri arayüz: `poz({sagIleri, sagYan, sagDirsek,
sagTut, basX, basY, agiz, kirp, kas, govdeX})`, `yuru`, `avuc`). Kareler `ciktilar/mh/MH-Hepsi.png` (eski/yeni yüz ve boy),
deneme klibi `ciktilar/mh/MH-Canli.mp4` (meşale kaldırma, tutma, kırpma, konuşma, baş çevirme). Kalan: meşale gölgesi basamaklı
(gölge haritası 2048), yürüme denenmedi, aynı modelden birden çok kişi için `SkeletonUtils.clone`.

## Stilize (Pixar benzeri) deneme · yeni hikâye için (kullanıcı, 2026-12-10)
Kullanıcı bir Pixar tarzı görsel gösterdi: "yeni bir hikâyede yaparız; bir erkek bir kadın çiz, evde otursunlar, heykel gibi olmasın;
gerekirse parça parça yaparız". Betik `blender/ev.py` (bulutta Cycles, `node araclar/bulut.mjs blender blender/ev.py "--kamera ikili,erkek,kadin
--ornek 48 --yuzde 50" 5.2.5 evet`; yarım boy kare ~50 sn), ortak `blender/mh.py` (`kur`, `abart`: hedefler 1'in ötesi + `HS.refit`,
`yonlendir/dondur/yerel` kemik pozu iskelet uzayında, `el_kapa`, `bak` (baş + gözler bir noktaya), `boya`, `boya_duz`). Kişiler:
Ferzende (uzun yüz, büyük burun/kulak, yarı kısık gözler, yan gülümseme, el hareketi) ve Nesrin (iri göz, yuvarlak yüz, istikan tutar);
ENHANCED_SSS ten, ifade birimleri (`mouth-corner-puller`, `eye-*-slit`, `eyebrows-*-up`), baş kemiği ×1,15. Mekân: sedir + minder,
kilim (numpy ile çizilen desen), sini + istikan + çaydanlık, pencereden güneş (portal), kirişli tavan. Kareler `ciktilar/blender/ev3/`.
**Ders (önemli):** MakeHuman gövdesi giysisizdir. Kıyafet adı tek dize verilince `bul` harflere bölüp yanlış eşleştirdi; kadın giysisiz
çizildi (çıktı GitHub'dan ve diskten silindi). Artık `mh.kur` kıyafeti TAM adla arar, bulunamazsa ya da giydirilemezse çizim başlamadan durur.
**Saç ve ışık (kullanıcı istedi, aynı gün):** MakeHuman saçı yerine `mh.sac_kur(govde, rig, 'daginik'|'topuz', renk)`: kafa derisinden
kesilen taban (saç çizgisi alında yüksek, yanda kulak üstü, ensede aşağı) + yüzeye sarılan kalın konik tutamlar (BVH ile yüzeye yatık),
kafa kemiğine bağlı. Işık: sıcak yumuşak ana ışık yüzlere, iki arka ışık (sıcak/soğuk), çok hafif dolgu, kısık gök + güneş, koyu sıva.
**Pixar'a yaklaştırma (2026-12-10, ev7–ev9; kullanıcı "gerçeğe yakınlığı yakala, önerini de yap"):** son kareler
`ciktilar/blender/ev9/ev-hepsi.png`. Ten `mh.ten_stilize(govde, ton, duzle)`: ENHANCED_SSS grubunun kopyası, doku %55 sıcak düz tonla
karışır, gözenek ve normal haritası kısık. Göz: MPFB `PROCEDURAL_EYES` (`k['goz']`: koyu kahve iris, iris/ak 0,42–0,44, cila 1);
**ders:** göz grubunda kornea kırılan camdır, caustics kapalıyken iris ve ak kapkara çıkar → `_kornea_saydam` kornea bölgesini alpha ile
saydam yapar. Gözler `eye-*-opened-up` ile açık (slit iri gözü kısık gösteriyordu). Kaş `mh.kas_kur`: MakeHuman kaş kartının orta
çizgisi boyunca kalın, dışa sivrilen şeritler, ağırlıklar gövdeden (`orbicularis` hariç), kart gizli. Saç = **kütle + tutam**: kafa
derisi yüzeyi, yere göre kalınlığı değişen kabuğa çevrilir (Solidify + ağırlık grubu, saç çizgisinde incelir; Ferzende en kalın 22 mm),
üstüne elips kesitli yassı şerit tutamlar (`_serit_mesh`), komşular aynı yöne akar (Ferzende: sol yanda ayrım, yana-geriye).
Işık: **ışık bağlama** (light linking): ana ve iki arka ışık yalnız `kisiler` koleksiyonunu aydınlatır → duvarda leke yok, arka plan
koyu, yüzler parlak; oda için tavan ışığı + gaz lambası (arka duvarda raf, nokta ışık). **Ders:** alan ışığında `spread` daraltılınca
enerji koni içinde toplanır, görüntü patlar (ev7). Duvar koyu sıcak sıva.
**Hareketli klip (6 sn, 144 kare, 24 fps):** `--anim 0-143`; her kare taban pozdan (`mh.taban_kaydet/yukle`) bağımsız kurulur:
`poz_e/poz_k(t)` çene (hece dalgası), el/kol jesti, baş sallama, kaş (`mh.kas_kaldir`), göz kırpma (`mh.kirp`: orbicularis03/04),
nefes; Nesrin 4,25 sn'den kahkaha (çene, baş geriye, alt kapak yukarı). Çekimler: 0–2 ikili, 2–4 Ferzende yakın, 4–6 Nesrin yakın, yavaş
itme. İstikan kadının `wrist.L` kemiğine bağlı. **İş akışı artık parçalı:** `node araclar/bulut.mjs blender <betik> "<args>" 5.2.5 evet
<parça> [fps]` → `plan` + `ciz (i)` matrisi (betiğe `--parca i/N`) + `birlestir` (kare_*.png → `klip.mp4`, ffmpeg); `kareler` son
tamamlanan çalıştırmayı indirir. Duran kareler 3 parçayla ~2 dk; yarım boy kare 70–80 sn, kurulum ~10 sn.
**İlk klip HAZIR:** `ciktilar/blender/klip/ev-klip1.mp4` (6 sn, %60 boy 32 örnekle çizilip 1080×1920'ye büyütüldü, sessiz; 20 sunucu
~10 dk). Kareler `ciktilar/blender/klip1/`. **Ders:** sunucular farklı Ubuntu imajı alabiliyor (bir parçada `libegl1` yoktu) → paketler
tek tek kurulur; GitHub imajında ffmpeg yok → birleştirmede kurulur. Düşen parça için yalnız o kareler: args'a `--parca i/N` eklenip
parca=1 ile başlatılır (betik ilk `--parca`yı okur); `node araclar/bulut.mjs parcalar <no> <hedef>` parça eklerini indirir (yavaş, ~5 dk).
**Sesli diyalog "Gerew" (2026-12-10, kullanıcı: "sesli Kürtçe diyalog; bacak oturduğu yere, eller birbirine girmesin"):** senaryo
`src/senaryo/ev-diyalog.js` (Ferzende = **Sadachbia**, Nesrîn = **Laomedeia**; 2 istek `.gemini-key`; n2'nin başındaki 1,85 sn sessizlik
kesildi, ham `_n2-ham.wav`), zaman + ağız (sesin RMS'inden kare kare) `python -I araclar/ev-diyalog-zaman.py` → `blender/ev-diyalog.json`
(bulut okur, git'te) + `ciktilar/blender/klip/ev-diyalog.wav`. Çizim `--diyalog 0-379 --ornek 32 --yuzde 70` (20 parça), kontrol karesi
`--kamera ikili,bacak,el,elyakin --an 1.0,14.8`. Birleştirme + altyazı (Segoe UI; Kürtçe, Türkçe, ad) `python -I araclar/ev-diyalog-birlestir.py
<kare klasörü>` → `ciktilar/blender/klip/ev-diyalog.mp4` (+ `-yazisiz`). **İçe geçme çözücü `blender/carpisma.py`:** köşeler en yakın kemiğe
etiketlenir; minder/sedir/yastık/zemin kutu testleri (en yakın yüz): kalça → kaldır, yastık → öne it, baldır/ayak → baldırı aç (≤0,5),
yetmezse diz kalkar (uzun bacak), havadaki ayağın ucu iner; diz minder önünden ≥11 cm önde. Eller: kol IK (`kol_ik`, `el_yon`,
`el_hedefle`; yetişmezse spine03 eğilir), uyluğa yukarıdan ışınla; içe geçme **kemik ekseninden yüzeye** ölçülür (üçgen normali
güvenilmez: MakeHuman gövdesi kıyafet altında maskeli, kıyafet açık kabuk), el maskesi yalnız deri. El sıkışma: avuçlar karşılıklı,
`h` (yarı ara) ve parmak kapama ikili aramayla 1,5 mm altına; uyluktaki eller her karede sabitlenir. Kare başına ölçüm `sureler-N.json`.
**İlk sesli diyalog HAZIR:** `ciktilar/blender/klip/ev-diyalog.mp4` (15,8 sn, altyazılı) ve `ev-diyalog-yazisiz.mp4`; kareler `ciktilar/blender/klip2/`.
Ölçüm: 380 karede mobilya/zemin içe geçme 0 mm; el sıkışmada 7 kare 3–9 mm giriyordu → karede ölçüp arayı açan adım + `--kareler`
ile yalnız o kareler yeniden çizildi (hepsi 0 mm). 20 sunucu ~35 dk (kare ~92 sn, %70 boy, 32 örnek). Kullanıcı çizimi "çok beğenmedi":
neyin (yüz, vücut, oda, renk) beğenilmediği sorulacak.
**Kodla heykel (2026-12-10, kullanıcı: "yüzler heykel gibi, saç çok parlak; gönderdiğim gibi yap" — örnek: uzun iri burunlu, kalın kaşlı,
bıyıklı, kıvırcık mat saçlı stilize iki adam):** `blender/heykel.py`. `noktalar()` yüz işaretlerini ağdan bulur (burun ucu/kökü/altı,
dudak, kulak); `heykel()` yeni şekil anahtarı + `HS.refit`: burun ekseni öne uzar, kesit uca doğru büyür (`yumru`), sarkma açısı;
kulak, kaş kemeri, uzun alt yüz, dudak. **Ders:** kökten ölçek burnu aşağı hortum yapar; taban ağda burun ucunda az köşe var, uç
sivri kalır → `burun_topu()`: inceltmeden SONRA Cast (küre) değiştiricisi, köşe grubu yalnız uçta, merkez kafa kemiğine bağlı boş
nesne → iri yuvarlak uç. `sakal_isaretle/sakal_golgesi` (noktalı koyu gölge, burun ve dudak hariç), `biyik_kur` (dudağa ışınla, burna
çarparsa arkasından), `kivircik_kur` (kalın kütle + iç içe kalın "C" bukleler). Saç ve ten mat (pürüz 0,6–0,8, cila 0).
Kullanıcı: "burnu o kadar abartma, yan görünüş kötü, saçlar kalın; tel tel çiz, sakalı da" → **tel tel saç `blender/tel.py`**: Blender saç
eğrileri (`bpy.data.hair_curves`, `add_curves`) + Cycles Principled Hair (melanin, cila yok, `cycles_curves.shape='THICK'`); kılavuz
tutamlardan çocuk teller (`cocuklar`: kökte diske dağılır, uca doğru toplanır, deriye girmez); teller kemiğe bağlı (saç/bıyık kafa,
kaş `oculi01.L/R`, sakal: ağız çizgisi altı `jaw`, üstü kafa). Nesrîn topuz ~25 bin tel, Ferzende kıvırcık ~12 bin tel + bıyık 2 bin
+ kısa sakal 16 bin; kaş kalınlığı `kas_kur(kalin)` (kadında dar bant). Işık bağlamada CURVES de `kisiler`e girer. Burun (2.2, 1.2, 1.0,
10) + yumru 0,7 + top 15,5 mm. Kareler `ciktilar/blender/tel2/hepsi.png` → kullanıcı **reddetti** ("saçlar aşırı kötü"; örnek: kabarık, iri yumuşak dalgalı,
favori ve ense dolu). **Saç baştan `blender/sac2.py` (`tara`):** kuaför taraması: kılavuz kökten tarama yönünde uzar, kafa+boyun+kulak
yüzeyinden (dışa normal) hacim kadar uzak tutulur (`hacim(s)`), iri yumuşak dalga (5–7 cm boy), yerçekimi; çocuk teller (115–120)
ve her tel noktası kafadan en az 1,5 mm dışarıda. Biçimler `geri_dalgali` (Ferzende: geriye, yanlar kulak üstünden, ense kısa, uçlar
yukarı) ve `kut_dalgali` (Nesrîn: yandan ayrık, çene hizası, öndekiler gözden uzağa). Koyu taban saç çizgisinden 1,5 cm içeride (yoksa
alında şerit), kulak çevresi kafa derisinden çıkarılır (yoksa kulak kask gibi örtülür). Kareler `ciktilar/blender/sac5/hepsi.png`
(kullanıcı: "biraz oldu gibi, devam"). **Dudak senkronu + canlı yüz:** `faceunits01` (ARKit 52, CC0) iş akışında indirilir
(`~/mh/faceunits01.zip`, önbellek `mpfb-2.0.18-sistem-2`), `mh.hazirla` açar, `mh.yuz_birimleri(govde)` yükler ve alt ağlara aktarır
(`FaceService.load_targets/interpolate_targets`; anahtar adları ARKit adları). `araclar/ev-diyalog-zaman.py` → `dudak`: Kürtçe harf →
ağız şekli (A E I O U W M F S K), metin parçaları (noktalama) sesin sessizlik bölümlerine eşlenir, harfler ağırlıkla yayılır,
Gauss geçişle karışır, çene sesin şiddetiyle ölçeklenir; `vurgu` (şiddet tepeleri). `ev.py` `yuz()`: her karede birimler + çene kemiği
(16°), gülümseme + yanak/gamze, kahkahada göz kısılır, vurguda kaş ve baş, `sakkad` göz kaçamakları. Kontrol `ciktilar/blender/dudak1/`.
**Yeni yüz + saç + dudak senkronuyla diyalog HAZIR (2026-12-10):** `ciktilar/blender/klip/ev-diyalog.mp4` (+ `-yazisiz`), kareler
`ciktilar/blender/klip3/`; 20 sunucu, parça başına 22–26 dk. Ölçüm: 380 karede mobilya/zemin içe geçme yok, el sıkışmada 63 karenin
hepsi ≤1,5 mm. Kullanıcı onayı bekleniyor.
Sonra (MakeHuman `faceunits01`/`visemes02` paketleri,
`https://files.makehumancommunity.org/functional/<paket>.zip`) ve canlı yüz.

## YouTube: Dengê Dayikê tek parça film (2026-12-07) · bu bilgisayarda, bulut kotası harcamadan
3B bölümler yeniden çizilmez (~500 dk bulut olurdu): `node araclar/dd-film.mjs` yayın videolarını ffmpeg ile birleştirir (ortada dikey
608×1080 altyazılı video, arkada aynı görüntünün bulanık/karartılmış hâli, üstte saydam yan katman `DD-Film-Yan` n=1..3, sonda 10 sn
`DD-Film-Son` + 3. bölümün kapanış sesi + rüzgâr). Kod `src/film/DengeDayikeFilm.jsx`. Kesim: 1. bölüm baştan, 2–3 başlık kartından;
hepsi kapanış kartından önce biter. Çıktı `ciktilar/dengedayike-film-youtube.mp4` (5:49, ~4 dk'da çıkar). Bölüm başları 0:00 · 1:51 · 3:24 ·
son kart 5:38. Remotion parçaları varsa yeniden çizilmez (`--remotion` ile zorla).
YouTube metinleri `ciktilar/youtube/dengedayike-youtube.txt` (başlık seçenekleri, açıklama + kaynaklar Subaşı 2022 / Öztürk 2023,
etiketler, yükleme ayarları); küçük resim `YT-DD-Kucukresim` → `ciktilar/youtube/dengedayike-kucukresim.jpg` (iki anne + kırmızı "?").

## Dengê Dayikê · Beşa 3 "Lorî" · SON BÖLÜM (2026-12-07, bulutta render)
Kullanıcı **A · Kural** sonunu seçti (B Döngü, C Şüphe elendi). Metin `metinler/dengedayike-03-metin.md`, senaryo
`src/senaryo/dengedayike-03.js`, video `src/dengedayike/Bolum3.jsx` → `DengeDayike-3` (~146 sn). İki anne ayrı `kim`: `naze` (evdeki,
Xapxapok, göz parıltısı) ve `nazeR` (gerçek, yaralı); ikisi de Achernar, tarifleri farklı. Dünyalar: tarla (alacakaranlık: kanca,
ninni sınavı, yüksek açıdan adımlar, sarılma), ev (akşam / gece ışıklı pencereler), gelî (akşam kıyısı), **dip** (`geliDibi`, yeni: fenerle
iniş, yazmasız yatan anne ayak ucundan çekilir), oda (gerçek anne yatağın yanında, fener yanında). Yeni parçalar: `basAcik(k, acik)`
(kadında yazma/saç), `Fener()`, `DawiKart` (son bölüm kapanışı, ortak3b). Sesler 7 istek (`.gemini-key-4` 6, `-3` 1). Bölme hataları:
anlatıcıda "Heman deng." a17'ye kaymıştı, Dilan'da d7 "Dayê…"dan sonra kesilmişti → `--kesim` ile elle bölündü, kuyruklar düşük eşikle
kırpıldı. k0 ninnisi "berxê mi—"de kesildi (`ku`), z24 uzaklaşma + yankı (ham `_k0-ham`, `_d7-ham`, `_z24-ham`). Müzik
`--dizi kurdi --gece 43.47 --donus 83.62 --vurus 92.97 --ara 97.77 --kapanis 112.19 --motifler 125.6,133.0,140.0`. Ses ölçümü temiz.
gemini-3.8-flash dinletme bu sefer zaman aşımına düştü: sınırlar sessizlik haritası + harf/sn hızıyla doğrulandı.
**Değişiklik (kullanıcı, aynı gün):** tarlada ninni yok → "yalnızca annenin bildiği" soru (s14, d15, z16/r17 "Xezala min", a17); kanca
"Du dayik. Yek rû." + z11'den "…ew ne diya te ye.". Ninni yalnızca finalde: halktan derlenmiş iki lorî (Öztürk 2023, *Mukaddime* 14(2)
s. 398 ve ~400; YouTube açıklamasına kaynak) `ses-ornek.mjs` ile Achernar'a söyletildi; kullanıcı `lori-gercek2`yi beğendi (tarif: berrak,
tatlı, yakın; "yorgun/kısık" tarifi ezgiyi bozdu). r27 = Lorî 1 (odada), r28 = "Dê hayê hayê" (evin dışı), `lori3.wav` kalanı Bolum3
`ArkaLori` ile ninenin sözlerinin altında kısık. Ninni −4,5 dB; müzik ninni boyunca −10 dB, finalde tel motifi yok. Süre ~156 sn.

## Dengê Dayikê · Beşa 2 "Du Deng" (2026-12-07, bulutta render)
Metin `metinler/dengedayike-02-metin.md` (onaylı; havlamak = "dewtiya", ewtîn), senaryo `src/senaryo/dengedayike-02.js`, video
`src/dengedayike/Bolum2.jsx` → `DengeDayike-2` (~115 sn). Ortak 3B parçalar `src/dengedayike/ortak3b.jsx` (kam3Yap, UcDunya, isikDuzeni,
GOK gökleri, KancaYazi, BaslikKart, KapanisKart); yeni eşyalar `src/uc/esyalar3.jsx` (Kopek/havla, KuruAgac, ip, DalganYazma, Diken,
Ekmek/kir). Efekt `ewtin` (havlama). Sesler 1. bölümle aynı; `.gemini-key-4`'ten 6 + 1 istek. a22'de ses "bi laçikê" yerine
"**bê** laçikê" (yazmasız!) demişti: cümle "Dilan, bi laçikê re, vegeriya malê." diye yeniden okutuldu (ham `_a22-ilk.wav`).
Dilan "Laçikê" der (`ku`). "Dê bidome…" 1. bölümden. Yayın `ciktilar/dengedayike-02-yayin.mp4`; z25 "Were hundir" sonu kesikti: tam
kayıttan yeniden alındı, z25 `kuyruk` 0,75 (zaman çizelgesi değişmedi), yalnız ses yeniden bağlandı. Uzak sesler k0b, z12, z21 yankılı. Sıradaki: 3. bölüm (final A/B/C seçilecek).

## Dengê Dayikê · Beşa 1 "Bang" HAZIR (2026-12-07) · yayın `ciktilar/dengedayike-01-yayin.mp4`
Senaryo `src/senaryo/dengedayike-01.js`, video `src/dengedayike/Bolum1.jsx` → `DengeDayike-1` (~118 sn) → `ciktilar/dengedayike-01.mp4`.
Sesler: nine = Sulafat, anlatıcı = Enceladus, Nazê = Achernar, Baran = Zephyr, Dilan = Aoede, Apê Silo = Charon. Nazê'nin uzaktan
çağrıları (k0, z10, z12, z17, z24) alçak geçiren + yankı (ham `_<id>-ham.wav`). Elle kesim gerekti: nine (Xapxapok kayması), Nazê
(k0'ın "were"si z7'ye kaymıştı), anlatıcı (kayıtta a2/a3 de vardı, `_atla`). "Dê bidome…" Derzî 1'den. a8 `ku`: "bi tenê".
Görsel: dört 3B dünya (tarla, ev sabah/akşam, gelî, oda), sahne başına kamera anahtarları (`kam3`), ağız `konusma`, göz kırpma, yürüme.
Yüzler `src/uc/yuz3.jsx` (biçimli kafa, iris dokulu göz, kapak, kaş, burun, dudak, kulak, deri dokusu). Efekt: `cirk` (efekt-derzi.py);
`agustos` kullanıcı "cızırtı" dediği için çıkarıldı (yerine yumuşak `tipi`). Müzik: `--dizi kurdi` (yeni), `--gece 46.88 --donus 100.55 --vurus 77.74 --kapanis 111.46 --ara 78.6`.
Hak durumu 2026-12-06 gece: `.gemini-key-4` 0, `.gemini-key-3` 1; metin modeli (dinletme) 4. anahtarda doldu.

## Dengê Dayikê görsel stili: 6 · GERÇEK 3D (kullanıcı seçti, 2026-12-05)
three.js (0.178) ile Remotion içinde. Motor `src/uc/temel.jsx` (`Uc3`: sahne her sekmede bir kez kurulur, her karede `guncelle` +
çizim; ışık `isiklar`, kamera `kameraYap`, tuval dokuları `lekeli`/`gokDoku`; rastgelelik daima remotion `random`). Karakterler
`src/uc/kisiler3.jsx` (Baran, Naze, Dilan, Silo; ön yüz +z, `poz`, `yuru`, ağız ve göz kırpma), mekânlar `src/uc/mekanlar3.jsx`
(tarla: rüzgârda dalgalanan instanced başak; ev + avlu; gelî: kenarı düz kanyon duvarları, derine doğru kararır; gece odası).
Ana kareler (onay bekliyor) `src/dengedayike/Kareler3.jsx` → `DD-K1..K5`, PNG `ciktilar/dengedayike/` (`DD-Kareler.png`).
`UstBaslik` artık `hikaye` alır (varsayılan Derzî). Render kare başına ~1,5 sn.

## Stil denemeleri 2 (2026-12-05, "daha gerçekçi" kod stilleri, Dengê Dayikê için seçim bekleniyor)
Aynı sahne (öğle, buğday tarlası, patikada arkası dönük Baran, uzakta kırmızı yazmalı kadın, kanca yazısı): ortak `src/stiller2/ortak2.jsx`.
SVG: `src/stiller2/Stiller2.jsx` → G1 Sinematik ışık · G2 Gölgeli 2D · G3 Fırça boyası · G4 Kil · G5 Dokulu manzara. Gerçek 3D:
`src/stiller2/Uc.jsx` → G6 (three.js 0.178, `npm install three` ile eklendi; WebGL headless Chrome'da yazılımla çalışıyor; kare başına
~1,5 sn, 2 dk'lık bölüm ≈ 90 dk render). Kareler `ciktilar/stiller2/` (`Stiller2-Hepsi.png`). Yeniden: `node araclar/stil-kareleri.mjs
G1-Isik G2-Golgeli G3-Boyali G4-Kil G5-Manzara G6-Uc --klasor stiller2 --kare 10`.

## Yeni hikâyeler için ilkeler (kullanıcı, 2026-12-05; Derzî'ye geri dönülmez)
- **Açılışta kanca:** her bölüm ilk 1–2 sn'de hikâyenin en çarpıcı anı ya da ekranda büyük Kürtçe soru (+ küçük Türkçe) ile açılır;
  "Hebû tune bû…" kancadan sonra gelir. Sebep: Derzî ilk saatte üç platformda 40 izlenme aldı; yavaş açılış yabancı izleyiciyi kaçırıyor
  olabilir. Kare kontrolünde ilk kareye ayrıca bakılır.
- **YouTube geliri (YPP):** YouTube yapay zekâyı yasaklamıyor ama "özgün olmayan içerik" (seri üretim, şablon tekrarı, düşük emek)
  paradan çıkarılıyor, ihlal tüm kanala yansıyabiliyor. Bu yüzden: her hikâyeye kendi mekânı/karakteri/renkleri/müzik motifi; özgün
  senaryo + folklor araştırması (açıklamada kaynak); sahne ve kamera çeşitliliği; insan katkısı görünür (öneri: kullanıcının kendi
  sesiyle kısa giriş ya da hikâyenin kaynağını anlatan bölüm); aynı videoyu kopya halinde çoğaltmamak. Çizgi film olduğu için
  "gerçekçi sentetik içerik" bildirimi gerekmez.
- Yayın: Instagram + TikTok + YouTube (Shorts ayrı bölümler, uzun video tek parça film). Küçük resim `ciktilar/youtube/`.

## Derzî 2 "Por" HAZIR (2026-12-05) · sıradaki Derzî 3 (kullanıcı: "çok daha uzun olacak")
Yayın: `ciktilar/derzi-02-yayin.mp4` (97,5 sn; ses ölçümü temiz; video sesi dinletildi, 22 cümle altyazıyla uyumlu; küçük ağız farkları:
"tirsiyan→tirsin", "kî→kê", "neynûkên→neynûkê"). Kod `src/derzi/Bolum2.jsx`; **ortak motor `src/derzi/motor.jsx`** (zaman, kamera, ağız,
sinema altyazısı, ses; vuruşta `ku` = sesin gerçekte söylediği altyazı). 3–4. bölümler motoru kullanır; Bölüm 1 kendi eski kopyasında.
Yeni sesler: Ferhat = Fenrir, Gulê'nin sesi = Leda (+ yankı, ham `_gule-ham.wav`). Yeni çizimler: `Ferhat`, `Meyreman` (`don`: baş çevirme),
Rojîn `el: 'uzan'|'lamba'`, Hecê `tesi`/`tesiDus`. "Beşa berê" kareleri `public/derzi/onceki-*.png` (`Derzi-1-Yalin`'den). Kapanış
`KapanisKanca` artık `sahne: 'el'|'ferhat'` alır. Üçüncü hesap anahtarı `.gemini-key-3` (bugün 7 istek kullanıldı); araçlara
`--anahtar <dosya>` verilir (ses-dinle'de sona yazılır). Rüzgâr dosyası 200 sn (95 sn'lik eski dosya 97 sn'lik bölümde bitmişti).

## Derzî 4 "Dawî" HAZIR (2026-12-05) · Derzî bitti (4 bölüm)
Yayın: `ciktilar/derzi-04-yayin.mp4` (174 sn; ses ölçümü temiz; video sesi 4 parçada 3.8 ile dinletildi, 37 cümle altyazıyla uyumlu).
Son 2 "Döngü" + ders cümlesi 1 ("Heta ku tu nekevî şûna wan, nebêje "ez qet wisa nakim"."). Kod `src/derzi/Bolum4.jsx`, senaryo
`src/senaryo/derzi-04.js`, metin `metinler/derzi-04-metin.md`. Sesler `.gemini-key-4`'ten 8 istek (meyreman = Leda, ayrı tarif; sonra pes
×1,25 aşağı + yankı, ham `_b2-ham.wav`, `_b5-ham.wav`; Gulê a2/g2/g4 yankılı). `bahar` klibinin sonu kesik bölünmüştü ("gu-"):
tam kayıttan uzatıldı, +3,5 dB (ham `_bahar-ham.wav`). Altyazı sese uyduruldu (`ku`): s3 "destpêkê de", n1 "nemaye"; y3'te ses
"derxist" der, yazı "derxe" kaldı. Yeni çizimler: `MeyremanAyakta` `igne/uzan/goz/diz`, Rojîn `el: 'kundak'|'igne'`, `altin`,
Zelal `el=[x,y]` + `igne`, ağız `gulus`; `OdaArka` Bolum3'ten dışa açıldı. Önceki bölüm kareleri `public/derzi/onceki4-*.png`
(`Derzi-3-Yalin`). Kapanış hikâyeye özel: DAWÎ + "Çîroka din zû tê" + hesap + hikâye çağrısı (KapanisKanca değil). Müzik aracına
`--ara` (vurus–kapanis arasında alçak drone) ve `--motifler` eklendi; Derzî 4: `--gece 45.71 --donus 28.85 --vurus 85.37
--kapanis 131.15 --ara 106 --motifler 136.4,142.2,157,168`. Hak durumu 2026-12-05 akşamı: `.gemini-key-4` 2, `.gemini-key-3` 3, ötekiler 0.

## YouTube: Derzî tek parça film (2026-12-05, kullanıcı C seçeneğini seçti)
`src/film/DerziFilm.jsx` → kompozisyon `Derzi-Film` (1920×1080, ~7:20) → `ciktilar/derzi-film-youtube.mp4`. Ortada bölümlerin yazısız
görüntüsü 4:5 pano (dikey kare y 160–1510, ×0,8), altyazı altta tam genişlikte (motor KELIME'leri, bölüm saatine çevrilmiş), solda
"HEBÛ TUNE BÛ / Derzî / İğne", sağda bölüm listesi (geçerli bölüm kırmızı), iki yanda kilim şeridi. Kesim: 1. bölüm baştan kapanışa,
2–4 başlık kartından kapanışa (açılış, "Beşa berê", "Dê bidome" çıkar); sonda 10 sn kart (DAWÎ, "Çîroka din zû tê", "Bibe abone",
hikâye çağrısı → "Yorumlara yaz"). Ses: yayın mp4'lerinden çıkarılan `public/film/derzi-0N.wav` (bölüm bileşenleri `sessiz` prop'u
alır). Bölüm başları: 0:00 · 1:14 · 2:34 · 4:34 · son kart 7:10. Kapak denemeleri (Reels): `src/kapak/Kapak.jsx`, `ciktilar/kapak/`.

## Bölüm kapakları (Instagram, 2026-12-06) · Derzî 1–4 HAZIR
Kullanıcı sensec.tv "KARGO" düzenini istedi, 1. bölümde A'yı seçti; aynı düzende 4 bölüm yapıldı. Yukarıdan aşağı: aralıklı "D E R Z Î",
büyük Kürtçe kanca (1–2 satır), bölümün kendi karesi (yazısız sürüm, `Freeze`), "BEŞA" + kırmızı kutuda numara, altta Kürtçe alıntı
(Cormorant italik) ve Türkçesi. Her şey 3:4 profil kırpmasında (y 240–1680). Yüklenecekler `ciktilar/kapak/derzi-0N-kapak.png`
(1080×1920), hepsi yan yana `KB-Hepsi.png`. Kod `src/kapak/KapakBolum.jsx` → `KAPAK_BOLUM` (bolum, kare, kirp {fx,fy,s,cy}, kanca,
alinti, alintiTr, parlaklik), kompozisyonlar `KB-Derzi-N`. Kancalar: 1 "KÊ DERZÎ RAKIR?" (bizim cümle), 2 "GUR POR NAHONIN.",
3 "TU LI ÇI DIGERÎ, ROJÎN?", 4 "TU GULÊ YÎ?" (2–4 senaryodan). Kapak kompozisyonu bölüm kadar uzun olmalı (`kapakSure`), yoksa
bölümdeki `Sequence`'lar kırpılır, kare siyah çıkar. Çıkarmak: `node araclar/stil-kareleri.mjs KB-Derzi-1 KB-Hepsi --klasor kapak --kare 0`
(çıktı `KB-Derzi-N.png`, yayın adına çevrilir). Kare seçimi: `node araclar/kareler.mjs Derzi-N-Yalin derzi-0N --oran 0.6`.
Yeni hikâyede `BOLUMLER`'e hikâye (ad, renk, bölüm bileşenleri, süreler) eklenir; renk hikâyeye özel olsun. Eski denemeler `Kapak.jsx`.
**Dengê Dayikê kapakları (2026-12-07) HAZIR:** `KB-DD-1..3` → `ciktilar/kapak/dengedayike-0N-kapak.png` (hepsi `KB-DD-Hepsi.png`). Renk buğday
altını; kancalar "KÎ GAZÎ TE DIKE?", "DU DENG. YEK DAYIK.", "KÎJAN DIYA MIN E?"; kareler 80 / 2916 / 100 (3B bölümün yazısız hâli, Freeze).
Uzun hikâye adı otomatik küçülür. Alıntı yazı tipi yeni hikâyelerde **Noto Serif** italik (`alintiNoto`): Cormorant'ta î'nin şapkası kayık
duruyordu (Derzî kapakları yayında, Cormorant'ta kaldı). Çıkarmak: `node araclar/stil-kareleri.mjs KB-DD-1 KB-DD-2 KB-DD-3 KB-DD-Hepsi
--klasor kapak --kare 0`.

## Derzî 3 "Lêpirsîn" HAZIR (2026-12-05) · sıradaki Derzî 4 (son bölüm)
Yayın: `ciktilar/derzi-03-yayin.mp4` (138 sn; ses ölçümü temiz; video sesi dinletildi, 33 cümle altyazıyla uyumlu). Kod `src/derzi/Bolum3.jsx`,
senaryo `src/senaryo/derzi-03.js`, metin `metinler/derzi-03-metin.md`. Yeni sesler: Kalo = Algenib, Zelal = Zephyr (`.gemini-key`'den 7 istek).
Yeni çizimler: `Kalo` (`elKalk`), `Zelal` (`orgu`, bez bebek), `Ferhat balta={0–1}`, `Sindoq` (`ac`, `yazma`, `parilti`), `Dergus bos`,
`MeyremanAyakta` (kundaklı); kapanış `sahne: 'zarok'`. Önceki bölüm kareleri `public/derzi/onceki3-*.png` (`Derzi-2-Yalin`).
**Ders:** ninenin, Rojîn'in ve anlatıcının kaydı otomatik yanlış bölündü (nine uyum 8,55; Rojîn "Kê girt?"i iki kez söylemiş; anlatıcıda
"Wê şevê" önceki klibe kaymış). Doğrulamayı **yalnızca gemini-3.8-flash** ile yap (3.5-flash cümleleri doğru sırada duyar ama saniyeleri
uydurur; yanlış kesimi kaçırdı). 3.8 yoğunsa (503) birazdan yeniden dene. Elle kesim aracı: `python -I araclar/elle-kes.py <video> <kim>
<id,…> <sınır,…> [--kazanc id=dB]` (sınırları en yakın sessizliğe oturtur, JSON'u günceller). Tekrarlanan söz kesilmeyip altyazıya
`ku` ile yazıldı. Kısık konuşan satırlara +2,5–4 dB (ham `_f7-ham.wav`, `_f8-ham.wav`).

## Derzî planı
**Derzî toplam 4 bölüm** (kullanıcı kararı; yayındaki 1. bölüm değişmez). Yeni plan: `notlar/03-derzi-senaryo-taslak.md` başı.
`metinler/derzi-02-metin.md` 4 bölümlük plana göre yeniden yazıldı (23 satır; sonda gom sahnesi ve Gulê'nin sesiyle "Rojîn…" kancası).
Varlığın adı **meyreman** (elk değil; kullanıcı onayladı). Türkçe altyazıda "al karısı" açıklaması yok (kullanıcı istemedi). 1. bölüm yayına hazır:
`ciktilar/derzi-01-yayin.mp4` (kullanıcı 24. sn'deki "re/da" farkını sorun saymadı).

## Kapanış kartı: 2 · SONRAKİ BÖLÜM KANCASI + hikâye çağrısı (kesin, 2026-12-05)
`src/stiller/Kapanislar.jsx` → `KapanisKanca({ r, f, dbAn, soru, soruTr, bolum })`; `Bolum1.jsx` → `Kapanis` bunu kullanır. Sıra: soru
(bir sonraki bölümden), el kapı aralığından uzanır (kapı sesi), "Dê bidome…" (nine), @hebutunebuu, "Çîrokeke te heye? Ji me re
binivîse." Kapanış vuruşu 6,5 sn. Her yeni bölümde soru ve kanca görüntüsü bir sonraki bölüme göre değişir.

### Kapanış denemeleri (kayıt)
5 örnek: 1 Sinema jeneriği · 2 Sonraki bölüm kancası (ahır kapısını kavrayan uzun tırnaklı el, "Kî li axurê ye?") · 3 Donan son
kare (yele, eski film rengi, kırmızı damga) · 4 Takip ve paylaş (rozet, düğmeler, "Çîrokeke te heye? Ji me re binivîse.") · 5 İğne
ve iplik. Kareler `ciktilar/kapanis/` (`Kapanis-Hepsi.png`), kod `src/stiller/Kapanislar.jsx`. Seçilen, `Bolum1.jsx` → `Kapanis`'a uygulanır.

### Denenen öteki stiller (kayıt)
Video beğenildi; kullanıcı yazı katmanı (üst başlık, isim, Kürtçe satır, Türkçe çeviri) için 6 seçenek istedi:
1 Şimdiki (yuvarlak) · 2 Sinema · 3 Masal kitabı · 4 Konuşma balonu · 5 Karaoke (Reels) · 6 Kilim.
Kareler `ciktilar/yazi/` (`Yazi-Hepsi.png` hepsi bir arada), kod `src/stiller/YaziStilleri.jsx`. Kullanıcı 2, 3, 4'ü videoda görmek
istedi: `Derzi1` artık `yazi` prop'u alır (1 şimdiki · 2 sinema · 3 masal · 4 balon; üst başlık `src/derzi/YaziKatmani.jsx`, altyazılar
`Bolum1.jsx` → `AltyaziSinema/Masal/Balon/Karaoke`; balon, konuşanın başını `kafa()` ile kameradan bulur; karaoke cümleyi ≤16 harflik,
noktalamada bölünen parçalara ayırır, söylenen kelime sarı kutuda). Kompozisyonlar `Derzi-1-Y2..Y5`, videolar
`ciktilar/derzi-01-yazi{2,3,4,5}.mp4`. Seçim bekleniyor.

## Sesler (kesin, 2026-12-05)
nine = Sulafat (çerçeve: açılış "Hebû tune bû…", efsane kısmı, "Dê bidome…") · anlatici = Enceladus (olaylar, gerilim, fısıltı) ·
Rojîn = Despina · Besê = Kore · Hecê = Gacrux. Tarif cümleleri `src/senaryo/derzi-01.js` → `SESLER` (aynı tarif = aynı ses).

## Bölüm üretimi (Derzî 1 ile kuruldu)
1. Senaryo: `src/senaryo/derzi-NN.js` (`SESLER`, `ISIM`, `RENK`, `SENARYO.vuruslar`: `id, sahne, sure, kim, ses{bas,metin}, tr, kirmizi, efekt`).
2. Ses: `node araclar/ses-gemini-coklu.mjs derzi-NN` (karakter başına 1 istek). `--hazir`: `public/ses/<video>/_tamami-<kim>.wav`
   elle konmuşsa istek atmadan böler (aynı metinli deneme kayıtları için). `--bol` yeniden böler.
   **Kesimi mutlaka dinleterek doğrula:** `node araclar/ses-dinle.mjs <wav> "cümle1|cümle2|…"` (Gemini metin modeli dinler, ne söylendiğini
   saniyesiyle yazar; TTS kotası harcamaz). Derzî 1'de nine kaydı (uyum hatası 2,24) yanlış bölündü: yavaş ve fısıltılı okumada sessizliğe
   göre bölme cümleleri bir satır kaydırdı, fısıltılar ("Gulê mir", "Dê bidome…") eşik altında kalıp "nefes" sanıldı. Uyum hatası > 1
   ise sınırları ses-dinle çıktısına göre elle kes (Python ile; fısıltıya +4–7 dB). Render sonrası da videonun sesini dinlet, altyazı
   zamanlarıyla karşılaştır (kullanıcı ses ve yazının "tam uyuşmasını" istiyor).
3. Efekt: `python -I araclar/efekt-derzi.py` (ruzgar, gicirti, kapi, adim, darbe, tin, ates, toynak, pof, vurus → `public/efekt/`).
4. Müzik: `python -I araclar/muzik-derzi.py derzi-NN --sure … --gece … --donus … --vurus … --kapanis …` (Hicaz tel motifi, drone,
   gecede kalp atışı, vurusta kesilir).
5. Görsel: `src/derzi/BolumN.jsx` (sahneler + kamera anahtarları + kelime kelime altyazı + ağız), parçalar `kisiler.jsx`, `esyalar.jsx`,
   `Bolum1Kareler.jsx` (KapiSahnesi, TandirSahnesi, Etiket, Kar…). `src/Root.jsx`'e kayıt.
6. Kontrol: `node araclar/kareler.mjs Derzi-N derzi-NN` → `out/kontrol/` temas sayfaları.
7. Render: `node araclar/render.mjs Derzi-N ciktilar/derzi-NN.mp4` (arka planda, ~20 dk).

## Geçmiş (2026-12-05) · görsel stil seçimi
Aynı sahne (gece köy evi, pencerede kadın, ağaç dibinde uzun cin) altı stilde çizildi; kullanıcı seçecek:
1 Siluet · 2 Noir çizgi roman · 3 Renkli 2D animasyon · 4 Kâğıt kesik · 5 Dosya/sorgu (true crime) · 6 Güvenlik kamerası/VHS.
Kareler `ciktilar/stiller/` (`Stiller-Hepsi.png` = hepsi yan yana). Kod `src/stiller/`, ortak sahne `src/stiller/sahne.jsx`.
Yeniden çıkarmak: `node araclar/stil-kareleri.mjs [Kompozisyon ...]` (~45 sn). Gerçekçi görsel isteniyorsa yedinci yol:
görsel üretici çizer, biz koddan canlandırırız (Türkçe projedeki ders: insan yüzü elle SVG ile çizilmez).

## Açık konular
- Dizi adı henüz yok ("Şeva Reş" = Kara Gece yalnızca yer tutucu).
- Gemini TTS'in Kürtçe okuması denenmedi: stil seçilince 2–3 sesle kısa örnek (ses başına 1 istek; günde 10 istek kotası).
- Kürtçe metinleri yayından önce kullanıcı (ya da anadili Kürtçe biri) kontrol eder.

## Çalışma düzeni
Seçimler PNG kare görerek yapılır. Sıra: metin → kareler → ses → müzik → render. Makine 7,4 GB RAM, GPU yok: aynı anda tek render,
`--concurrency=2`. Yazı tiplerinde `latin-ext` şart (ê î û ş ç).
