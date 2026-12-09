import React from 'react';
// "Ez ji te natirsim" YATAY tek parça film (1920×1080, YouTube). Kullanıcı (2026-12-09): bölüm araları olmadan, film tadında; son A.
// Bölümler kendi bileşenleriyle `yatay` çizilir (3B sahne 16:9, altyazı alt ortada). Kesilen ara parçalar (dikey film aracıyla aynı,
// araclar/ns-film.mjs): 2–4. bölümlerin açılış kesiti, "… berê", tekrarlanan "Hebû tune bû…", başlık kartı; 1–3. bölümlerin
// "Dê bidome…" kapanışı. 2. bölüm tam sürüm. Parça sınırlarında 0,3 sn kararma.
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { FPS, zamanCizelgesi } from '../zaman.js';
import { Natirsim1 } from '../natirsim/Bolum1.jsx';
import { Natirsim2Tam } from '../natirsim/Bolum2.jsx';
import { Natirsim3 } from '../natirsim/Bolum3.jsx';
import { Natirsim4 } from '../natirsim/Bolum4.jsx';
import { SENARYO as S1 } from '../senaryo/natirsim-01.js';
import { SENARYO as S2 } from '../senaryo/natirsim-02.js';
import { SENARYO as S3 } from '../senaryo/natirsim-03.js';
import { SENARYO as S4 } from '../senaryo/natirsim-04.js';
import v1 from '../veri/natirsim-01-ses.json';
import v2 from '../veri/natirsim-02-ses.json';
import v3 from '../veri/natirsim-03-ses.json';
import v4 from '../veri/natirsim-04-ses.json';

const kare = (s) => Math.round(s * FPS);
const Z1 = zamanCizelgesi(S1, v1.klipler), Z2 = zamanCizelgesi(S2, v2.klipler), Z3 = zamanCizelgesi(S3, v3.klipler), Z4 = zamanCizelgesi(S4, v4.klipler);
const ara = (Z, son) => [[Z.V.n2.bas, Z.V.baslik.bas], [Z.V.baslik.bit, son]];
const PARCALAR = [
  { C: Natirsim1, a: 0, b: Z1.V.kapanis.bas, bolum: 1 },
  ...ara(Z2, Z2.V.kapanis.bas).map(([a, b]) => ({ C: Natirsim2Tam, a, b, bolum: 2 })),
  ...ara(Z3, Z3.V.kapanis.bas).map(([a, b]) => ({ C: Natirsim3, a, b, bolum: 3 })),
  ...ara(Z4, Z4.toplam).map(([a, b]) => ({ C: Natirsim4, a, b, bolum: 4 })),
];
let T = 0;
export const NSF_PARCALAR = PARCALAR.map((p) => { const o = { ...p, A: kare(p.a), B: kare(p.b), T }; T += o.B - o.A; return o; });
export const NSF_SURE = T;
// YouTube bölüm başları (sn): her bölümün filmdeki ilk anı
export const NSF_BOLUMLER = [1, 2, 3, 4].map((n) => NSF_PARCALAR.find((p) => p.bolum === n).T / FPS);

const Kararma = () => {
  const f = useCurrentFrame(), G = 9;
  let op = 0;
  for (const p of NSF_PARCALAR) { if (p.T > 0) op = Math.max(op, interpolate(f, [p.T - G, p.T, p.T + G], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })); }
  return <AbsoluteFill style={{ background: '#000', opacity: op }} />;
};

export const NatirsimFilmYatay = ({ yalnizSes = false }) => (
  <AbsoluteFill style={{ background: '#000' }}>
    {NSF_PARCALAR.map((p, i) => (
      <Sequence key={i} from={p.T} durationInFrames={p.B - p.A} layout="none">
        <Sequence from={-p.A} layout="none"><p.C yatay yalnizSes={yalnizSes} /></Sequence>
      </Sequence>
    ))}
    {!yalnizSes && <Kararma />}
  </AbsoluteFill>
);
