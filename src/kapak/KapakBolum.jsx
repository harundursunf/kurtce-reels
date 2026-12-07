import React from 'react';
// Bölüm kapakları (Reels, 1080×1920), örnek: sensec.tv "KARGO" düzeni. Yukarıdan aşağı: aralıklı hikâye adı, iki satırlık büyük
// Kürtçe kanca, ortada bölümün kendi karesi (yazısız sürümden, Freeze ile), "BEŞA" + renkli kutuda bölüm numarası, altta küçük
// italik alıntı (Kürtçe) ve Türkçesi. Her şey 3:4 profil kırpmasının içinde (y 240–1680); alt kenar Reels sekmesinde izlenme sayısına kalır.
// Yeni bölüm: KAPAK_BOLUM'e bir satır (bolum, kare, kirp, kanca, alinti, alintiTr). kirp: karenin (fx, fy) noktası kapakta (540, cy)'ye, s ölçeğiyle.
import { AbsoluteFill, Freeze } from 'remotion';
import { F } from '../stiller/ortak.jsx';
import { MONT } from '../derzi/YaziKatmani.jsx';
import { loadFont as lNotoSerif } from '@remotion/google-fonts/NotoSerif';
// Noto Serif: Kürtçe şapkalı harfleri (î, ê, û) doğru çizer; Cormorant'ta î'nin şapkası kayık duruyordu.
const NOTO = lNotoSerif('italic', { weights: ['500'], subsets: ['latin', 'latin-ext'] }).fontFamily;
import { Derzi1, DERZI1_SURE } from '../derzi/Bolum1.jsx';
import { Derzi2, DERZI2_SURE } from '../derzi/Bolum2.jsx';
import { Derzi3, DERZI3_SURE } from '../derzi/Bolum3.jsx';
import { Derzi4, DERZI4_SURE } from '../derzi/Bolum4.jsx';
import { DengeDayike1, DD1_SURE } from '../dengedayike/Bolum1.jsx';
import { DengeDayike2, DD2_SURE } from '../dengedayike/Bolum2.jsx';
import { DengeDayike3, DD3_SURE } from '../dengedayike/Bolum3.jsx';

// sure: kapak kompozisyonu bölüm kadar uzun olmalı; yoksa bölümün içindeki Sequence'lar kompozisyon süresine kırpılır, kare siyah çıkar.
const BOLUMLER = { derzi: { ad: 'DERZÎ', renk: ['#ec4a3b', '#a8261c'], bolumler: { 1: Derzi1, 2: Derzi2, 3: Derzi3, 4: Derzi4 }, sure: { 1: DERZI1_SURE, 2: DERZI2_SURE, 3: DERZI3_SURE, 4: DERZI4_SURE } },
  // Dengê Dayikê (3B): renk buğday altını (Derzî kırmızı).
  dengedayike: { ad: 'DENGÊ DAYIKÊ', renk: ['#eab64a', '#a8701a'], alintiNoto: true, bolumler: { 1: DengeDayike1, 2: DengeDayike2, 3: DengeDayike3 }, sure: { 1: DD1_SURE, 2: DD2_SURE, 3: DD3_SURE } } };
export const kapakSure = ({ hikaye = 'derzi', bolum = 1 }) => BOLUMLER[hikaye].sure[bolum];

// Montserrat 900 büyük harf ortalama ~0,74 em: satır 960 px'e sığsın, en çok `tavan`.
const boyut = (s, tavan = 128) => Math.min(tavan, Math.floor(960 / (s.length * 0.74)));

const Resim = ({ Bolum, kare, kirp, parlaklik }) => {
  const { fx, fy, s, cy } = kirp;
  return (
    <div style={{ position: 'absolute', left: 540 - fx * s, top: cy - fy * s, width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: '0 0', filter: `brightness(${parlaklik}) saturate(0.92) contrast(1.04)` }}>
      <Freeze frame={kare}><Bolum yalin sessiz /></Freeze>
    </div>
  );
};

export const KapakBolum = ({ hikaye = 'derzi', bolum = 1, kare = 0, kirp = { fx: 540, fy: 960, s: 1, cy: 1100 }, kanca = [], alinti = '', alintiTr = '', parlaklik = 0.86, izgara = false }) => {
  const h = BOLUMLER[hikaye];
  const Bolum = h.bolumler[bolum];
  const golge = '0 4px 0 rgba(0,0,0,0.35), 0 6px 26px rgba(0,0,0,0.9)';
  return (
    <AbsoluteFill style={{ background: '#09080d', overflow: 'hidden' }}>
      <Resim Bolum={Bolum} kare={kare} kirp={kirp} parlaklik={parlaklik} />
      {/* Üstte yazı için koyu alan, altta BEŞA ve alıntı için; kenarlarda vinyet */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, #09080d 0%, #09080d 27%, rgba(9,8,13,0.55) 36%, rgba(9,8,13,0) 45%, rgba(9,8,13,0) 62%, rgba(9,8,13,0.7) 74%, rgba(9,8,13,0.94) 86%, #09080d 100%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 55% at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)' }} />

      <div style={{ position: 'absolute', top: 292, left: 0, right: 0, textAlign: 'center', fontFamily: MONT, fontWeight: 800, fontSize: Math.min(84, Math.floor(980 / (h.ad.length * 1.16))), letterSpacing: '0.42em', paddingLeft: '0.42em', color: '#e9e4dc', textShadow: '0 4px 18px rgba(0,0,0,0.8)' }}>{h.ad}</div>
      <div style={{ position: 'absolute', top: 418, left: 40, right: 40, textAlign: 'center', fontFamily: MONT, fontWeight: 900, color: '#fff', lineHeight: 1.14, textShadow: golge }}>
        {kanca.map((s, i) => <div key={i} style={{ fontSize: boyut(s) }}>{s}</div>)}
      </div>

      <div style={{ position: 'absolute', top: 1338, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30 }}>
        <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 168, lineHeight: 1, color: '#fff', letterSpacing: '0.01em', textShadow: '0 6px 0 rgba(0,0,0,0.45), 0 10px 34px rgba(0,0,0,0.95)' }}>BEŞA</div>
        <div style={{ width: 196, height: 196, borderRadius: 30, background: `linear-gradient(180deg, ${h.renk[0]} 0%, ${h.renk[1]} 100%)`, boxShadow: '0 10px 30px rgba(0,0,0,0.75), inset 0 3px 0 rgba(255,255,255,0.28), inset 0 -6px 0 rgba(0,0,0,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONT, fontWeight: 900, fontSize: 158, lineHeight: 1, color: '#fff', textShadow: '0 4px 10px rgba(0,0,0,0.35)' }}>{bolum}</div>
      </div>
      <div style={{ position: 'absolute', top: 1548, left: 60, right: 60, textAlign: 'center', textShadow: '0 2px 10px #000' }}>
        {/* Derzî kapakları Cormorant (yayında); yeni hikâyeler Noto Serif (alintiNoto) */}
        <div style={{ fontFamily: h.alintiNoto ? NOTO : F.cormorant, fontStyle: 'italic', fontWeight: h.alintiNoto ? 500 : 600, fontSize: h.alintiNoto ? 42 : 50, lineHeight: 1.1, color: 'rgba(255,255,255,0.9)' }}>{alinti}</div>
        {alintiTr ? <div style={{ fontFamily: MONT, fontStyle: 'italic', fontWeight: 500, fontSize: 30, color: 'rgba(255,255,255,0.6)', marginTop: 8 }}>{alintiTr}</div> : null}
      </div>
      {izgara ? <div style={{ position: 'absolute', left: 0, right: 0, top: 240, height: 1440, border: '6px solid #4fc3f7', boxSizing: 'border-box' }} /> : null}
    </AbsoluteFill>
  );
};

// Kancalar ve alıntılar senaryodaki cümlelerden (1. bölümün kancası "Kê derzî rakir?" bizim; kullanıcı A'yı seçti, 2026-12-06).
export const KAPAK_BOLUM = [
  { id: 'KB-Derzi-1', props: { bolum: 1, kare: 1685, kirp: { fx: 668, fy: 1138, s: 1.31, cy: 1345 },
    kanca: ['KÊ DERZÎ', 'RAKIR?'], alinti: '“Li vê malê dîwar jî dibihîzin.”', alintiTr: 'Bu evde duvarlar bile duyar.' } },
  { id: 'KB-Derzi-2', props: { bolum: 2, kare: 2673, kirp: { fx: 548, fy: 900, s: 1.3, cy: 1163 }, parlaklik: 1,
    kanca: ['GUR POR', 'NAHONIN.'], alinti: '“Ji qelşa derî, Rojînê ew dît…”', alintiTr: 'Kapının aralığından onu gördü…' } },
  { id: 'KB-Derzi-3', props: { bolum: 3, kare: 3774, kirp: { fx: 485, fy: 865, s: 1.8, cy: 1150 }, parlaklik: 1,
    kanca: ['TU LI ÇI DIGERÎ,', 'ROJÎN?'], alinti: '“Me ew girt… ew ê me bigire.”', alintiTr: 'Biz onu tuttuk… o da bizi tutacak.' } },
  { id: 'KB-Derzi-4', props: { bolum: 4, kare: 2226, kirp: { fx: 666, fy: 740, s: 1.5, cy: 1216 }, parlaklik: 1,
    kanca: ['TU GULÊ YÎ?'], alinti: '“Kî derziyê bigire, derzî jî wî digire.”', alintiTr: 'İğneyi kim tutarsa, iğne de onu tutar.' } },
  // Dengê Dayikê (2026-12-07): kancalar bölümlerin kendi sözlerinden (1. bölüm kancası, 2. bölüm kancası, Baran'ın sorusu).
  { id: 'KB-DD-1', props: { hikaye: 'dengedayike', bolum: 1, kare: 80, kirp: { fx: 580, fy: 1150, s: 1.15, cy: 1010 }, parlaklik: 0.95,
    kanca: ['KÎ GAZÎ', 'TE DIKE?'], alinti: '“Xapxapok tu carî nêzîk nabe.”', alintiTr: 'Xapxapok asla yaklaşmaz.' } },
  { id: 'KB-DD-2', props: { hikaye: 'dengedayike', bolum: 2, kare: 2916, kirp: { fx: 520, fy: 930, s: 1.6, cy: 960 }, parlaklik: 1,
    kanca: ['DU DENG.', 'YEK DAYIK.'], alinti: '“Çima tu nêzîkî me nabî?”', alintiTr: 'Neden bize yaklaşmıyorsun?' } },
  { id: 'KB-DD-3', props: { hikaye: 'dengedayike', bolum: 3, kare: 100, kirp: { fx: 540, fy: 800, s: 1.0, cy: 960 }, parlaklik: 1,
    kanca: ['KÎJAN DIYA', 'MIN E?'], alinti: '“Ne her dengê ku navê te dizane, dostê te ye.”', alintiTr: 'Adını bilen her ses dostun değildir.' } },
];

// Seçim sayfası: kapaklar yan yana, mavi çerçeve = profil ızgarasının 3:4 kırpması.
export const KapakBolumHepsi = ({ idler = KAPAK_BOLUM.map((k) => k.id) }) => {
  const liste = KAPAK_BOLUM.filter((k) => idler.includes(k.id));
  const g = 1080 * 0.5;
  return (
    <AbsoluteFill style={{ background: '#1c1c1f', flexDirection: 'row', gap: 24, padding: 24 }}>
      {liste.map((k, i) => (
        <div key={k.id}>
          <div style={{ fontFamily: MONT, fontWeight: 700, fontSize: 30, color: '#ffd36b', marginBottom: 10 }}>Beşa {k.props.bolum} · kare {k.props.kare}</div>
          <div style={{ width: g, height: 1920 * 0.5, position: 'relative', overflow: 'hidden' }}>
            <div style={{ width: 1080, height: 1920, transform: 'scale(0.5)', transformOrigin: '0 0' }}><KapakBolum {...k.props} izgara /></div>
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
