// Zaman çizelgesi. İki şema var:
//   1. zamanla(parcalar): Gün 8'in eski yolu (ses dosyası süresinden dilimler).
//   2. zamanCizelgesi(S, klipler): yeni yol (C:\tarih video'dan uyarlandı). Senaryodaki bütün zamanlar vuruşun kendi
//      başlangıcına göredir (göreli); seslendirme yeniden üretilince vuruşlar uzar ya da kısalır, yazılar, efektler ve
//      sahneler kendiliğinden kayar. Hem animasyon (src/motor.jsx) hem araçlar (senaryo-yaz.mjs, ses-gemini.mjs) bunu kullanır.
export const FPS = 30;
export const kare = (s) => Math.round(s * FPS);

// ---------------------------------------------------------------- Eski şema (Gün 8)
export const zamanla = (parcalar, { bas = 12, ara = 10, son = 75 } = {}) => {
  let t = bas;
  const dilimler = parcalar.map((p) => {
    const kare = Math.ceil(p.sure * FPS);
    const d = { ...p, bas: t, kare };
    t += kare + ara;
    return d;
  });
  dilimler.forEach((d, i) => { d.bitis = i < dilimler.length - 1 ? dilimler[i + 1].bas : t - ara + son; });
  return { dilimler, toplam: t - ara + son };
};

// ---------------------------------------------------------------- Yeni şema
// Vuruş: { id, sure: planlanan en az süre, ses: { bas, metin, soz }, kuyruk: ses bittikten sonra kalan süre (yoksa S.kuyruk, o da yoksa 0,55), yazi, efekt }
// klipler: araclar/ses-gemini.mjs'in yazdığı { id: { sure, duraklar } }. Klip yoksa planlanan süre ve ses.bit kullanılır.
export const zamanCizelgesi = (S, klipler = {}) => {
  let t = 0;
  const vuruslar = S.vuruslar.map((v) => {
    const klip = v.ses ? klipler[v.id] : null;
    const sesBas = v.ses ? (v.ses.bas ?? 0.35) : 0;
    const sesBit = klip ? sesBas + klip.sure : v.ses ? (v.ses.bit ?? v.sure - 0.5) : 0;
    const sure = Math.max(v.sure, v.ses ? sesBit + (v.kuyruk ?? S.kuyruk ?? 0.55) : 0);
    const d = { ...v, bas: t, bit: t + sure, sure, sesBas: t + sesBas, sesBit: t + sesBit, klip, okunus: S.okunus || [] };
    t += sure;
    return d;
  });
  return { vuruslar, toplam: t, V: Object.fromEntries(vuruslar.map((v) => [v.id, v])) };
};

const harfler = (x) => x.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]/gu, '');

// Cümlede harf oranı → klipteki saniye. Duraklar (sessizlikler) atlanır: harfler yalnızca sesli bölümlere dağıtılır.
export const harfZamani = (klip, oran) => {
  const bolum = [];
  let a = 0;
  for (const [d0, d1] of klip.duraklar) { bolum.push([a, d0]); a = d1; }
  bolum.push([a, klip.sure]);
  let kalan = oran * bolum.reduce((t, [x, y]) => t + y - x, 0);
  for (const [x, y] of bolum) { if (kalan < y - x) return x + kalan; kalan -= y - x; }
  return klip.sure;
};

// Yazılışı okunuşundan farklı kelimeler (senaryoda okunus: [['Excel', 'Eksel']]). Yazı parçası, okunan metinde bu dönüşümle aranır.
const okunusHali = (metin, okunus = []) => okunus.reduce((m, [a, b]) => m.split(a).join(b), metin);

// Ekran yazısının parçaları, o kelimelerin seste söylendiği ana oturur. Parça okunan cümlede aranır (harf konumu, duraklar
// atlanarak saniyeye çevrilir); durak işaretinden (… , . : ? !) sonra geliyorsa sesteki durağın bitişine oturur.
// Bulunamazsa yazı parçalarının kendi oranı kullanılır. Döner: her parçanın mutlak saniyesi. Klip yoksa senaryodaki göreli t.
export const parcaZamanlari = (v) => {
  if (!v.yazi?.length) return [];
  const klip = v.klip;
  if (!klip) return v.yazi.map((p) => v.bas + p.t);
  let cumle = '';
  const durakOnce = [];
  let isaret = false;
  for (const c of (v.ses.soz || v.ses.metin).replace(/<[^>]+>/g, ' ').toLocaleLowerCase('tr')) {
    if (/[\p{L}\p{N}]/u.test(c)) { cumle += c; durakOnce.push(isaret); isaret = false; } else if (/[….,:;?!]/.test(c)) isaret = true;
  }
  const yaziToplam = v.yazi.map((p) => p.m).join(' ').length;
  let ara = 0, once = 0, onceki = -Infinity;
  return v.yazi.map((p) => {
    // p.ara: ekran yazısı sesteki metinden farklıysa, hangi kelimelerin söylendiği anda belireceği
    const h = harfler(okunusHali(p.ara || p.m, v.okunus));
    const j = h ? cumle.indexOf(h, ara) : -1;
    let an;
    if (j >= 0) {
      an = harfZamani(klip, j / cumle.length);
      ara = j + h.length;
      if (j > 0 && durakOnce[j]) {
        const puan = (d) => d[1] - d[0] - 0.15 * Math.abs(d[1] - an);
        const aday = klip.duraklar.filter((d) => d[1] >= an - 0.3 && d[1] <= an + 0.9);
        if (aday.length) an = aday.reduce((en, d) => (puan(d) > puan(en) ? d : en))[1];
      }
    } else an = (once / yaziToplam) * klip.sure;
    once += p.m.length + 1;
    const icinde = klip.duraklar.find((d) => an > d[0] && an < d[1]);
    if (icinde) an = icinde[1];
    an = Math.max(an - 0.05, onceki + 0.15, 0);
    onceki = an;
    return v.sesBas + an;
  });
};

// Efektin mutlak saniyesi. t: vuruş başından; parca: o yazı parçasının belirdiği an (+t); sesten: ses başladıktan şu kadar sonra;
// sondan: vuruş bitmeden şu kadar önce. tekrar/aralik: aynı efekti art arda çalar.
export const efektAnlari = (e, v, parcalar = parcaZamanlari(v)) => {
  const ilk = e.parca != null ? parcalar[e.parca] + (e.t || 0) : e.sondan != null ? v.bit - e.sondan : e.sesten != null ? v.sesBas + e.sesten : v.bas + (e.t || 0);
  return Array.from({ length: e.tekrar || 1 }, (_, i) => ilk + i * (e.aralik || 0.1));
};

// Sahneler: art arda gelen ve aynı `sahne` adını taşıyan vuruşlar tek sahnedir (ad verilmezse vuruşun kendi id'si).
export const sahneListesi = (Z) => {
  const liste = [];
  for (const v of Z.vuruslar) {
    const ad = v.sahne || v.id;
    const son = liste[liste.length - 1];
    if (son && son.id === ad) { son.vuruslar.push(v.id); son.bit = v.bit; son.donus ||= !!v.donus; }
    else liste.push({ id: ad, vuruslar: [v.id], bas: v.bas, bit: v.bit, donus: !!v.donus });
  }
  return liste;
};

// Müzik işaretleri (araclar/muzik-uret.py): nabız = `nabiz: true` vuruşu (yoksa 2. vuruş), hızlanma = `hizlan: true`
// (yoksa dönüşten 2,5 sn önce), dönüş = `donus: true` vuruşunun başı, kapanış = son sahnenin başı.
export const muzikIsaretleri = (Z) => {
  const sahneler = sahneListesi(Z);
  const kapanis = sahneler[sahneler.length - 1].bas;
  const dv = Z.vuruslar.find((v) => v.donus);
  const donus = dv ? dv.bas : sahneler[Math.max(1, Math.floor(sahneler.length * 0.3))].bas;
  const nv = Z.vuruslar.find((v) => v.nabiz);
  const nabiz = Math.min(nv ? nv.bas : Z.vuruslar[1]?.bas ?? 0, donus);
  const hv = Z.vuruslar.find((v) => v.hizlan);
  const hizlan = Math.max(nabiz, hv ? hv.bas : donus - 2.5);
  const y = (x) => +x.toFixed(2);
  return { sure: y(Z.toplam), nabiz: y(nabiz), hizlan: y(hizlan), donus: y(donus), kapanis: y(kapanis) };
};
