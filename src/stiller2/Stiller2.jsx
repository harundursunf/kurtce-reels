import React from 'react';
// Stil denemeleri 2 · beş SVG stili (6. stil, gerçek 3D, Uc.jsx'te). Hepsi ortak2.jsx'teki aynı sahneyi çizer.
// S1 Sinematik ışık · S2 Gölgeli modern 2D · S3 Fırça boyası · S4 Kil (stop-motion) · S5 Dokulu manzara (matte painting).
import { AbsoluteFill, random } from 'remotion';
import { UFUK, YOL_X, yolYari, COCUK, BASAKLAR, basakUc, basakAci, DAG_UZAK, DAG_ORTA, TEPE, EVLER, P, Cocuk, Kadin, Kanca, Tarla } from './ortak2.jsx';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const karis = (a, b, t) => {
  const x = hex(a), y = hex(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('')}`;
};
const SVG = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>{children}</svg>;
const YOL = `M${YOL_X - 6} ${UFUK} L ${YOL_X + 6} ${UFUK} L ${YOL_X + yolYari(1960)} 1960 L ${YOL_X - yolYari(1960)} 1960 Z`;
const TARLA = `M-20 ${UFUK - 6} L 1100 ${UFUK - 6} L 1100 1960 L -20 1960 Z`;
const Evler = ({ duvar, golge, cati, pencere, cizgi }) => (
  <g>
    {EVLER.map((e, i) => (
      <g key={i}>
        <rect x={e.x} y={e.y} width={e.w} height={e.h} fill={duvar} stroke={cizgi} strokeWidth={cizgi ? 2 : 0} />
        {golge && <rect x={e.x} y={e.y} width={e.w * 0.3} height={e.h} fill={golge} />}
        <rect x={e.x - 4} y={e.y - 5} width={e.w + 8} height={7} fill={cati} />
        <rect x={e.x + e.w * 0.55} y={e.y + e.h * 0.35} width={8} height={10} fill={pencere} />
        <rect x={e.x + e.w * 0.2} y={e.y + e.h * 0.4} width={9} height={e.h * 0.6} fill={pencere} />
      </g>
    ))}
  </g>
);

// ======================================================================= 1 · SİNEMATİK IŞIK
// Hacimli güneş huzmeleri, atmosfer pusu, alan derinliği (uzak ve en ön bulanık), çocukta kenar ışığı, renk derecelendirme, gren.
export const S1Isik = () => {
  const renk = (b) => karis('#ead08e', '#b17f33', b.z);
  const basak = (b) => {
    const [ux, uy] = basakUc(b);
    const w = 0.7 + 3.4 * b.z, cy = uy + b.h * 0.07;
    return (
      <g key={b.i}>
        <line x1={b.x} y1={b.y} x2={ux} y2={uy + b.h * 0.14} stroke={karis(renk(b), '#6e5020', 0.3)} strokeWidth={w} strokeLinecap="round" />
        <ellipse cx={ux} cy={cy} rx={w * 1.7} ry={b.h * 0.11} fill={karis(renk(b), '#fff0c0', b.t * 0.25)} transform={`rotate(${basakAci(b)} ${ux} ${cy})`} />
        {b.z > 0.4 && <ellipse cx={ux + w * 0.7} cy={cy - 2} rx={w * 0.55} ry={b.h * 0.08} fill="#fff4cf" opacity={0.55} transform={`rotate(${basakAci(b)} ${ux} ${cy})`} />}
      </g>
    );
  };
  const f = {
    salvar: 'url(#s1-salvar)', gomlek: 'url(#s1-gomlek)', yelek: 'url(#s1-yelek)', kemer: '#3f5670', kol: 'url(#s1-gomlek)',
    ten: 'url(#s1-ten)', sac: 'url(#s1-sac)', ayak: '#2e2119', bohca: 'url(#s1-bohca)', bohcaDugum: '#c9d3dd',
  };
  return (
    <AbsoluteFill style={{ background: '#e9d6ae' }}>
      <SVG>
        <defs>
          <linearGradient id="s1-gok" x1="0" y1="0" x2="0" y2={UFUK} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5a8cbf" /><stop offset="0.55" stopColor="#a8c6dc" /><stop offset="1" stopColor="#f5e6c4" /></linearGradient>
          <radialGradient id="s1-gunes" cx="930" cy="130" r="760" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#fffbe6" stopOpacity="1" /><stop offset="0.25" stopColor="#fff4d0" stopOpacity="0.55" /><stop offset="1" stopColor="#fff4d0" stopOpacity="0" /></radialGradient>
          <linearGradient id="s1-pus" x1="0" y1={UFUK - 240} x2="0" y2={UFUK + 40} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#f6ead0" stopOpacity="0" /><stop offset="1" stopColor="#f6ead0" stopOpacity="0.75" /></linearGradient>
          <linearGradient id="s1-tarla" x1="0" y1={UFUK} x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#e2c27c" /><stop offset="1" stopColor="#9c6e2c" /></linearGradient>
          <linearGradient id="s1-yol" x1="0" y1={UFUK} x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#e4cfa6" /><stop offset="1" stopColor="#a8875f" /></linearGradient>
          <linearGradient id="s1-gomlek" x1="-90" y1="0" x2="110" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#a99a80" /><stop offset="0.55" stopColor="#e6dcc6" /><stop offset="1" stopColor="#fff6e2" /></linearGradient>
          <linearGradient id="s1-yelek" x1="-80" y1="0" x2="80" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#25261c" /><stop offset="1" stopColor="#5d5a42" /></linearGradient>
          <linearGradient id="s1-salvar" x1="-80" y1="0" x2="80" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#3e2e1f" /><stop offset="1" stopColor="#80633f" /></linearGradient>
          <linearGradient id="s1-ten" x1="-55" y1="0" x2="60" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#9a6544" /><stop offset="1" stopColor="#e6ad84" /></linearGradient>
          <linearGradient id="s1-sac" x1="-55" y1="-560" x2="55" y2="-470" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#120c08" /><stop offset="1" stopColor="#4a3524" /></linearGradient>
          <linearGradient id="s1-bohca" x1="80" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#9fb0c0" /><stop offset="1" stopColor="#eef2f6" /></linearGradient>
          <clipPath id="s1-sag"><rect x={14} y={-620} width={220} height={640} /></clipPath>
          <filter id="s1-b1" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6" /></filter>
          <filter id="s1-b0" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.9" /></filter>
          <filter id="s1-on" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter>
          <filter id="s1-kenar" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4" /></filter>
          <filter id="s1-huzme" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22" /></filter>
          <filter id="s1-golge" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
          <filter id="s1-gren"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" stitchTiles="stitch" /><feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.10 0" /></filter>
          <radialGradient id="s1-vin" cx="540" cy="980" r="1150" gradientUnits="userSpaceOnUse"><stop offset="0.5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#1a0e04" stopOpacity="0.55" /></radialGradient>
          <linearGradient id="s1-renk" x1="0" y1="0" x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#3a6a8a" stopOpacity="0.12" /><stop offset="0.6" stopColor="#ffb347" stopOpacity="0.05" /><stop offset="1" stopColor="#5a2e08" stopOpacity="0.3" /></linearGradient>
        </defs>
        <rect width={1080} height={UFUK + 20} fill="url(#s1-gok)" />
        <g filter="url(#s1-b1)">
          <path d={DAG_UZAK} fill="#9aa8bf" />
          <path d={DAG_ORTA} fill="#a99878" />
          <path d={TEPE} fill="#b69a6c" />
          <Evler duvar="#cfae82" golge="#a68962" cati="#7d5f40" pencere="#3a2a1e" />
        </g>
        <rect width={1080} height={UFUK + 40} fill="url(#s1-pus)" />
        <path d={TARLA} fill="url(#s1-tarla)" />
        <path d={YOL} fill="url(#s1-yol)" />
        {[0.3, 0.5, 0.7].map((k, i) => <path key={i} d={`M${YOL_X - 4 + k * 8} ${UFUK} L ${YOL_X + (k - 0.5) * 2 * yolYari(1960) * 0.8} 1960`} stroke="#8f714c" strokeWidth={2 + i} opacity={0.35} />)}
        <Tarla
          basak={basak}
          kadin={<Kadin f={{ elbise: '#2a2230', yazma: '#c0261f', yuz: '#d9c4a8' }} filtre="url(#s1-b0)" />}
          cocuk={<Cocuk f={f}
            alt={<ellipse cx={-50} cy={2} rx={130} ry={22} fill="#2a1a08" opacity={0.45} filter="url(#s1-golge)" />}
            ek={<g clipPath="url(#s1-sag)" filter="url(#s1-kenar)" stroke="#fff1c8" strokeWidth={5} fill="none" opacity={0.9}>
              <path d={P.gomlek} /><path d={P.yelek} /><path d={P.salvar} /><path d={P.sac} /><path d={P.bohca} />
              <path d={P.kolSag} strokeWidth={34} opacity={0.35} />
            </g>} />}
          on={(o) => <g><g>{o.filter((b) => b.z < 0.94).map(basak)}</g><g filter="url(#s1-on)">{o.filter((b) => b.z >= 0.94).map(basak)}</g></g>}
        />
        <g filter="url(#s1-huzme)" style={{ mixBlendMode: 'screen' }}>
          {[[-0.5, 60], [-0.9, 90], [-1.3, 50], [-1.75, 80]].map(([e, w], i) => (
            <path key={i} d={`M930 110 L ${930 + e * 1500 - w} 1900 L ${930 + e * 1500 + w} 1900 Z`} fill="#fff3d0" opacity={0.16} />
          ))}
        </g>
        <rect width={1080} height={1920} fill="url(#s1-gunes)" style={{ mixBlendMode: 'screen' }} />
        <rect width={1080} height={1920} fill="url(#s1-renk)" />
        <rect width={1080} height={1920} fill="url(#s1-vin)" />
        <rect width={1080} height={1920} filter="url(#s1-gren)" />
      </SVG>
      <Kanca />
    </AbsoluteFill>
  );
};

// ======================================================================= 2 · GÖLGELİ MODERN 2D
// Temiz biçimler, her nesnede ışık + gölge tonu (cel), keskin düşen gölge, ince koyu kontur, yüzeyli dağlar.
const DAG_NOKTA = [[-20, 920], [70, 870], [150, 900], [290, 790], [410, 875], [520, 835], [640, 900], [770, 812], [890, 880], [1000, 830], [1100, 865]];
export const S2Golgeli = () => {
  const basak = (b) => {
    const [ux, uy] = basakUc(b);
    const w = 0.8 + 3 * b.z, cy = uy + b.h * 0.07, a = basakAci(b);
    if (b.z < 0.12) return <line key={b.i} x1={b.x} y1={b.y} x2={ux} y2={uy} stroke="#c8963c" strokeWidth={w} />;
    return (
      <g key={b.i}>
        <line x1={b.x} y1={b.y} x2={ux} y2={uy + b.h * 0.14} stroke="#a3722a" strokeWidth={w} strokeLinecap="round" />
        <ellipse cx={ux} cy={cy} rx={w * 1.7} ry={b.h * 0.11} fill="#f1c862" transform={`rotate(${a} ${ux} ${cy})`} />
        <ellipse cx={ux - w * 0.7} cy={cy + 1} rx={w * 0.9} ry={b.h * 0.1} fill="#c99437" transform={`rotate(${a} ${ux} ${cy})`} />
      </g>
    );
  };
  const f = { salvar: '#7a5a3a', gomlek: '#f2e8d2', yelek: '#4b4b37', kemer: '#3c5a7a', kol: '#f2e8d2', ten: '#e2a87f', sac: '#2a1c12', ayak: '#3b2a20', bohca: '#e3ebf2', bohcaDugum: '#9fb3c6' };
  const golge = { salvar: '#000', gomlek: '#000', yelek: '#000', kemer: '#000', kol: '#000', ten: '#000', sac: '#000', ayak: '#000', bohca: '#000' };
  return (
    <AbsoluteFill style={{ background: '#cfe6f2' }}>
      <SVG>
        <defs>
          <linearGradient id="s2-gok" x1="0" y1="0" x2="0" y2={UFUK} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#6fa8de" /><stop offset="1" stopColor="#d4eaf4" /></linearGradient>
          <linearGradient id="s2-tarla" x1="0" y1={UFUK} x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#e9c56a" /><stop offset="1" stopColor="#c08c38" /></linearGradient>
          <clipPath id="s2-sol"><path d="M-220 -640 L -10 -640 C 14 -480, -28 -300, 6 20 L -220 20 Z" /></clipPath>
        </defs>
        <rect width={1080} height={UFUK + 20} fill="url(#s2-gok)" />
        {[[160, 300, 1], [700, 210, 1.3], [980, 420, 0.8]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            {[[-70, 10, 46], [-20, -14, 60], [40, 0, 50], [90, 16, 36]].map(([dx, dy, r], j) => <circle key={`g${j}`} cx={dx} cy={dy + 10} r={r} fill="#b7cfe6" />)}
            {[[-70, 10, 46], [-20, -14, 60], [40, 0, 50], [90, 16, 36]].map(([dx, dy, r], j) => <circle key={j} cx={dx} cy={dy} r={r * 0.92} fill="#fbfdff" />)}
          </g>
        ))}
        <circle cx={930} cy={150} r={64} fill="#fff6c4" /><circle cx={930} cy={150} r={92} fill="none" stroke="#fff6c4" strokeWidth={6} opacity={0.5} />
        <path d={DAG_UZAK} fill="#8e9cc0" />
        {DAG_NOKTA.slice(0, -1).map(([x, y], i) => {
          const [nx, ny] = DAG_NOKTA[i + 1];
          return ny > y ? <path key={i} d={`M${x} ${y} L ${nx} ${ny} L ${nx} 1000 L ${x + (nx - x) * 0.2} 1000 Z`} fill="#b5c1dc" /> : null;
        })}
        <path d={DAG_ORTA} fill="#a59966" stroke="#5b5236" strokeWidth={2} />
        <path d={TEPE} fill="#c4a56f" stroke="#5b4630" strokeWidth={2} />
        <Evler duvar="#dcb682" golge="#ac8558" cati="#6e4c2e" pencere="#2f2118" cizgi="#4a3420" />
        <path d={TARLA} fill="url(#s2-tarla)" />
        <path d={YOL} fill="#d8bd8c" stroke="#8e6f45" strokeWidth={2} />
        <Tarla
          basak={basak}
          kadin={<Kadin f={{ elbise: '#2c2333', yazma: '#d02a22', yuz: '#e6cdb0' }} />}
          cocuk={<g>
            <path d="M-50 0 L -300 70 L -170 84 L 58 4 Z" fill="#7a5320" opacity={0.5} />
            <Cocuk f={f} cizgi={{ renk: '#2b1d12', en: 3 }} />
            <g clipPath="url(#s2-sol)" opacity={0.26} style={{ mixBlendMode: 'multiply' }}><Cocuk f={golge} /></g>
            <g stroke="#fffaf0" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.8}>
              <path d="M30 -436 Q 60 -432 74 -418" /><path d="M22 -548 Q 44 -540 50 -520" /><path d="M58 -250 Q 66 -180 60 -90" />
            </g>
          </g>}
        />
      </SVG>
      <Kanca />
    </AbsoluteFill>
  );
};

// ======================================================================= 3 · FIRÇA BOYASI
// Fırça darbeleri (renk titremeli kısa vuruşlar), dalgalı kenarlar (yer değiştirme süzgeci), tuval dokusu.
export const S3Boyali = () => {
  const basak = (b) => {
    if (b.i % 2) return null;
    const [ux, uy] = basakUc(b);
    const w = 1.6 + 5 * b.z, cy = uy + b.h * 0.08;
    const r = karis(karis('#f0cf7c', '#a8722a', b.z), b.t > 0.5 ? '#fff0b8' : '#8a5a1c', 0.25);
    return (
      <g key={b.i}>
        <path d={`M${b.x} ${b.y} Q ${b.x + b.egim * b.h * 0.3} ${b.y - b.h * 0.6}, ${ux} ${uy + b.h * 0.15}`} stroke={karis(r, '#6a4a1a', 0.35)} strokeWidth={w} strokeLinecap="round" fill="none" />
        <path d={`M${ux - b.egim * 6} ${cy + b.h * 0.1} L ${ux} ${uy}`} stroke={r} strokeWidth={w * 2.4} strokeLinecap="round" />
      </g>
    );
  };
  const vurus = Array.from({ length: 700 }, (_, i) => {
    const y = UFUK + random(`v${i}`) ** 1.3 * 940, x = random(`vx${i}`) * 1080, z = (y - UFUK) / 930;
    const r = karis(karis('#e8c878', '#9c6a28', z), random(`vc${i}`) > 0.5 ? '#f6dc96' : '#7d5420', 0.35);
    return <line key={i} x1={x} y1={y} x2={x + 6 + 20 * z} y2={y - 3 - 10 * z} stroke={r} strokeWidth={4 + 12 * z} strokeLinecap="round" opacity={0.8} />;
  });
  const gokVurus = Array.from({ length: 120 }, (_, i) => {
    const y = random(`g${i}`) * (UFUK - 80), x = random(`gx${i}`) * 1080;
    const r = karis('#5d8cbc', '#f2e4c4', y / UFUK + (random(`gc${i}`) - 0.5) * 0.3);
    return <line key={i} x1={x} y1={y} x2={x + 60 + random(`gl${i}`) * 80} y2={y + (random(`gd${i}`) - 0.5) * 20} stroke={r} strokeWidth={26 + random(`gw${i}`) * 30} strokeLinecap="round" opacity={0.55} />;
  });
  const f = { salvar: '#6e5134', gomlek: '#eadfc6', yelek: '#3f3f2c', kemer: '#3a5672', kol: '#eadfc6', ten: '#d99c74', sac: '#24170e', ayak: '#2f2219', bohca: '#dfe6ee', bohcaDugum: '#93a8bc' };
  return (
    <AbsoluteFill style={{ background: '#e6d3a8' }}>
      <SVG>
        <defs>
          <linearGradient id="s3-gok" x1="0" y1="0" x2="0" y2={UFUK} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#5c8bbb" /><stop offset="1" stopColor="#f0e1c0" /></linearGradient>
          <filter id="s3-boya" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="3" seed="7" result="t" />
            <feDisplacementMap in="SourceGraphic" in2="t" scale="10" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="s3-tuval"><feTurbulence type="turbulence" baseFrequency="0.55 0.7" numOctaves="2" seed="2" stitchTiles="stitch" /><feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 0.22 0" /></filter>
          <filter id="s3-yumusak" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
          <radialGradient id="s3-vin" cx="540" cy="960" r="1150" gradientUnits="userSpaceOnUse"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#2a1806" stopOpacity="0.5" /></radialGradient>
        </defs>
        <g filter="url(#s3-boya)">
          <rect width={1080} height={UFUK + 20} fill="url(#s3-gok)" />
          <g filter="url(#s3-yumusak)">{gokVurus}</g>
          <circle cx={930} cy={150} r={70} fill="#fff6d6" opacity={0.95} />
          <path d={DAG_UZAK} fill="#94a0b8" />
          {Array.from({ length: 50 }, (_, i) => <line key={i} x1={random(`dx${i}`) * 1080} y1={830 + random(`dy${i}`) * 140} x2={random(`dx${i}`) * 1080 + 40} y2={830 + random(`dy${i}`) * 140 + 18} stroke={random(`dc${i}`) > 0.5 ? '#b8c2d4' : '#7c879f'} strokeWidth={10} strokeLinecap="round" opacity={0.6} />)}
          <path d={DAG_ORTA} fill="#a39066" />
          <path d={TEPE} fill="#b5976a" />
          <Evler duvar="#d0ad7e" golge="#9c7c56" cati="#6e5034" pencere="#33241a" />
          <rect x={0} y={UFUK - 6} width={1080} height={970} fill="#c99c4e" />
          {vurus}
          <path d={YOL} fill="#cdb48a" />
          {Array.from({ length: 60 }, (_, i) => { const y = UFUK + 40 + random(`yy${i}`) * 900, hw = yolYari(y) * 0.8; return <line key={i} x1={YOL_X - hw + random(`yx${i}`) * 2 * hw} y1={y} x2={YOL_X - hw + random(`yx${i}`) * 2 * hw + 16} y2={y + 4} stroke={random(`yc${i}`) > 0.5 ? '#e6d2ac' : '#a88a62'} strokeWidth={5 + (y - UFUK) / 70} strokeLinecap="round" opacity={0.7} />; })}
          <Tarla
            basak={basak}
            kadin={<Kadin f={{ elbise: '#2b2230', yazma: '#bd2a22', yuz: '#d8c2a4' }} />}
            cocuk={<Cocuk f={f}
              alt={<ellipse cx={-50} cy={2} rx={130} ry={22} fill="#3a2410" opacity={0.45} filter="url(#s3-yumusak)" />}
              ek={<g strokeLinecap="round" fill="none">
                <path d="M40 -430 Q 70 -420 80 -380" stroke="#fffaee" strokeWidth={10} opacity={0.7} />
                <path d="M-70 -400 Q -84 -330 -80 -290" stroke="#b7a586" strokeWidth={12} opacity={0.6} />
                <path d="M44 -540 Q 56 -520 52 -496" stroke="#5a4028" strokeWidth={8} opacity={0.7} />
                <path d="M50 -230 Q 62 -150 56 -60" stroke="#a07a52" strokeWidth={12} opacity={0.6} />
                <path d="M-56 -230 Q -66 -150 -54 -60" stroke="#4a3622" strokeWidth={12} opacity={0.6} />
              </g>} />}
          />
        </g>
        <rect width={1080} height={1920} filter="url(#s3-tuval)" style={{ mixBlendMode: 'multiply' }} />
        <rect width={1080} height={1920} fill="url(#s3-vin)" />
      </SVG>
      <Kanca />
    </AbsoluteFill>
  );
};

// ======================================================================= 4 · KİL (STOP-MOTION)
// Her şey yumuşak hacimli: radyal gradyan, parlak nokta (specular), yumuşak ortam gölgesi, el yapımı kenar, minyatür (tilt-shift) bulanıklığı.
export const S4Kil = () => {
  const basak = (b) => {
    if (b.i % 2) return null;
    const [ux, uy] = basakUc(b);
    const w = 1.6 + 6 * b.z, cy = uy + b.h * 0.08, a = basakAci(b);
    return (
      <g key={b.i}>
        <line x1={b.x} y1={b.y} x2={ux} y2={uy + b.h * 0.15} stroke={karis('#c8963a', '#9a6a22', b.z)} strokeWidth={w} strokeLinecap="round" />
        <ellipse cx={ux} cy={cy} rx={w * 1.5} ry={b.h * 0.12} fill="url(#s4-basak)" transform={`rotate(${a} ${ux} ${cy})`} />
        {b.z > 0.3 && <ellipse cx={ux + w * 0.5} cy={cy - b.h * 0.05} rx={w * 0.35} ry={w * 0.6} fill="#fff" opacity={0.6} transform={`rotate(${a} ${ux} ${cy})`} />}
      </g>
    );
  };
  const rg = (id, a, b) => <radialGradient id={id} cx="0.68" cy="0.28" r="0.85"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient>;
  const f = { salvar: 'url(#s4-salvar)', gomlek: 'url(#s4-gomlek)', yelek: 'url(#s4-yelek)', kemer: 'url(#s4-kemer)', kol: '#efe3c8', ten: 'url(#s4-ten)', sac: 'url(#s4-sac)', ayak: '#3a2a22', bohca: 'url(#s4-bohca)', bohcaDugum: '#9fb3c8' };
  return (
    <AbsoluteFill style={{ background: '#f1e4c8' }}>
      <SVG>
        <defs>
          <linearGradient id="s4-gok" x1="0" y1="0" x2="0" y2={UFUK} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#8fc0e6" /><stop offset="1" stopColor="#f6e9cd" /></linearGradient>
          {rg('s4-bulut', '#ffffff', '#cfdce8')}{rg('s4-gunes', '#fffbe0', '#ffc94a')}
          {rg('s4-basak', '#ffe9a6', '#c38a2a')}{rg('s4-salvar', '#a07c54', '#523a22')}{rg('s4-gomlek', '#fffaf0', '#cdbb98')}
          {rg('s4-yelek', '#77745a', '#2e2e1e')}{rg('s4-kemer', '#5d7ea0', '#2c4460')}{rg('s4-ten', '#f6c6a0', '#b97c56')}
          {rg('s4-sac', '#5a4030', '#160e08')}{rg('s4-bohca', '#ffffff', '#b8c6d4')}{rg('s4-ev', '#e8c79a', '#a8845c')}
          <linearGradient id="s4-dag" x1="0" y1="780" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#b7c6e0" /><stop offset="1" stopColor="#7d8db0" /></linearGradient>
          <linearGradient id="s4-tepe" x1="0" y1="900" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#d8bc84" /><stop offset="1" stopColor="#a08052" /></linearGradient>
          <linearGradient id="s4-tarla" x1="0" y1={UFUK} x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#efcf7c" /><stop offset="1" stopColor="#b88534" /></linearGradient>
          <filter id="s4-el" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="9" result="t" /><feDisplacementMap in="SourceGraphic" in2="t" scale="4" xChannelSelector="R" yChannelSelector="G" result="d" /><feDropShadow in="d" dx="-8" dy="10" stdDeviation="8" floodColor="#3a2410" floodOpacity="0.35" /></filter>
          <filter id="s4-uzak" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.6" /></filter>
          <filter id="s4-on" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6" /></filter>
          <filter id="s4-yum" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" /></filter>
          <filter id="s4-iz"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="12" stitchTiles="stitch" /><feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0 0.12  0 0 0 0.13 0" /></filter>
        </defs>
        <g filter="url(#s4-uzak)">
          <rect width={1080} height={UFUK + 20} fill="url(#s4-gok)" />
          <circle cx={920} cy={170} r={70} fill="url(#s4-gunes)" />
          {[[180, 300, 1], [720, 230, 1.2]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>{[[-60, 10, 44], [-10, -14, 58], [48, 4, 46]].map(([dx, dy, r], j) => <circle key={j} cx={dx} cy={dy} r={r} fill="url(#s4-bulut)" />)}</g>
          ))}
          <path d="M-20 930 Q 60 858 150 902 Q 270 760 410 878 Q 520 812 640 900 Q 770 792 900 884 Q 1000 822 1100 868 L 1100 1000 L -20 1000 Z" fill="url(#s4-dag)" />
          <path d={TEPE} fill="url(#s4-tepe)" />
          {[[40, 930, 74, 38], [128, 918, 96, 46], [236, 932, 64, 34], [312, 948, 58, 28]].map(([x, y, w, h], i) => (
            <g key={i}><rect x={x} y={y} width={w} height={h} rx={8} fill="url(#s4-ev)" /><rect x={x + w * 0.2} y={y + h * 0.35} width={10} height={h * 0.65} rx={4} fill="#4a3426" /></g>
          ))}
        </g>
        <path d={TARLA} fill="url(#s4-tarla)" />
        <path d={YOL} fill="#dcc196" />
        <rect y={UFUK} width={1080} height={940} filter="url(#s4-iz)" />
        <Tarla
          basak={basak}
          kadin={<g filter="url(#s4-yum)"><Kadin f={{ elbise: '#3a2c40', yazma: '#d63a2e', yuz: '#efd6bc' }} /></g>}
          cocuk={<g>
            <ellipse cx={-40} cy={4} rx={130} ry={22} fill="#3a2410" opacity={0.4} filter="url(#s4-yum)" />
            <Cocuk f={f} filtre="url(#s4-el)" ek={<g>
              <ellipse cx={-30} cy={-280} rx={80} ry={10} fill="#2a1a10" opacity={0.25} filter="url(#s4-yum)" />
              <ellipse cx={24} cy={-546} rx={16} ry={9} fill="#fff" opacity={0.5} filter="url(#s4-yum)" />
              <ellipse cx={52} cy={-428} rx={20} ry={7} fill="#fff" opacity={0.55} filter="url(#s4-yum)" />
              <ellipse cx={118} cy={-262} rx={8} ry={12} fill="#fff" opacity={0.6} filter="url(#s4-yum)" />
            </g>} />
          </g>}
          on={(o) => <g><g>{o.filter((b) => b.z < 0.93).map(basak)}</g><g filter="url(#s4-on)">{o.filter((b) => b.z >= 0.93).map(basak)}</g></g>}
        />
      </SVG>
      <Kanca />
    </AbsoluteFill>
  );
};

// ======================================================================= 5 · DOKULU MANZARA (MATTE PAINTING)
// Prosedürel dokular: gerçekçi bulutlar, kaya yüzeyleri, sıra sıra tarla dokusu; yakın başaklarda kılçıklar; doğal gün ışığı.
export const S5Manzara = () => {
  const basak = (b) => {
    if (b.z < 0.45) return null;
    const [ux, uy] = basakUc(b);
    const w = 0.9 + 3 * b.z, cy = uy + b.h * 0.08, a = basakAci(b);
    const r = karis('#e3c27a', '#a8772e', b.z * 0.8 + b.t * 0.2);
    return (
      <g key={b.i}>
        <line x1={b.x} y1={b.y} x2={ux} y2={uy + b.h * 0.15} stroke={karis(r, '#5e4418', 0.35)} strokeWidth={w} strokeLinecap="round" />
        <g transform={`rotate(${a} ${ux} ${cy})`}>
          <ellipse cx={ux} cy={cy} rx={w * 1.5} ry={b.h * 0.115} fill={r} />
          {[-1, -0.4, 0.3, 1].map((k, j) => <line key={j} x1={ux + k * w} y1={cy - b.h * 0.05} x2={ux + k * w * 3} y2={uy - b.h * 0.12} stroke={karis(r, '#f4e2b0', 0.4)} strokeWidth={0.7} />)}
          <ellipse cx={ux + w * 0.6} cy={cy} rx={w * 0.45} ry={b.h * 0.09} fill="#f7e6b6" opacity={0.45} />
        </g>
      </g>
    );
  };
  const f = {
    salvar: 'url(#s5-salvar)', gomlek: 'url(#s5-gomlek)', yelek: 'url(#s5-yelek)', kemer: '#3d5570', kol: 'url(#s5-gomlek)',
    ten: 'url(#s5-ten)', sac: '#1f150d', ayak: '#2c2018', bohca: 'url(#s5-bohca)', bohcaDugum: '#aebccb',
  };
  const doku = (id, frek, oct, seed, m) => (
    <filter id={id} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency={frek} numOctaves={oct} seed={seed} stitchTiles="stitch" /><feColorMatrix type="matrix" values={m} /></filter>
  );
  return (
    <AbsoluteFill style={{ background: '#efe2c4' }}>
      <SVG>
        <defs>
          <linearGradient id="s5-gok" x1="0" y1="0" x2="0" y2={UFUK} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#3f78b4" /><stop offset="0.6" stopColor="#9bbcd8" /><stop offset="1" stopColor="#efe2c4" /></linearGradient>
          {doku('s5-bulut', '0.0032 0.011', 6, 11, '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.7 -1.3')}
          {doku('s5-bulutG', '0.0032 0.011', 6, 11, '0 0 0 0 0.55  0 0 0 0 0.62  0 0 0 0 0.72  0 0 0 2.4 -1.35')}
          {doku('s5-kaya', '0.011 0.034', 5, 3, '0 0 0 0 0.24  0 0 0 0 0.24  0 0 0 0 0.3  0 0 0 1.6 -0.55')}
          {doku('s5-toprak', '0.03 0.08', 4, 6, '0 0 0 0 0.36  0 0 0 0 0.26  0 0 0 0 0.14  0 0 0 1.3 -0.45')}
          {doku('s5-sira1', '0.5 0.035', 3, 5, '0 0 0 0 0.5  0 0 0 0 0.34  0 0 0 0 0.1  0 0 0 1.4 -0.5')}
          {doku('s5-sira2', '0.22 0.018', 3, 8, '0 0 0 0 0.48  0 0 0 0 0.32  0 0 0 0 0.1  0 0 0 1.3 -0.45')}
          {doku('s5-isik', '0.35 0.02', 2, 4, '0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.8  0 0 0 1.2 -0.7')}
          <clipPath id="s5-dagK"><path d={DAG_UZAK} /></clipPath>
          <clipPath id="s5-ortaK"><path d={DAG_ORTA} /><path d={TEPE} /></clipPath>
          <clipPath id="s5-tarlaK"><path d={`${TARLA} ${YOL}`} clipRule="evenodd" /></clipPath>
          <linearGradient id="s5-pus" x1="0" y1={UFUK - 220} x2="0" y2={UFUK + 30} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#efe2c4" stopOpacity="0" /><stop offset="1" stopColor="#efe2c4" stopOpacity="0.7" /></linearGradient>
          <linearGradient id="s5-tarla" x1="0" y1={UFUK} x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#dcbc72" /><stop offset="1" stopColor="#a1722f" /></linearGradient>
          <linearGradient id="s5-yol" x1="0" y1={UFUK} x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#dcc6a0" /><stop offset="1" stopColor="#9c7d58" /></linearGradient>
          <radialGradient id="s5-gunes" cx="940" cy="120" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#fffdf0" stopOpacity="1" /><stop offset="0.12" stopColor="#fff8e0" stopOpacity="0.8" /><stop offset="1" stopColor="#fff8e0" stopOpacity="0" /></radialGradient>
          <linearGradient id="s5-gomlek" x1="-90" y1="0" x2="110" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#b8aa8e" /><stop offset="1" stopColor="#f1e8d4" /></linearGradient>
          <linearGradient id="s5-yelek" x1="-80" y1="0" x2="80" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#2c2c20" /><stop offset="1" stopColor="#56543e" /></linearGradient>
          <linearGradient id="s5-salvar" x1="-80" y1="0" x2="80" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4a3726" /><stop offset="1" stopColor="#7c6040" /></linearGradient>
          <linearGradient id="s5-ten" x1="-55" y1="0" x2="60" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#a16c4a" /><stop offset="1" stopColor="#dea47c" /></linearGradient>
          <linearGradient id="s5-bohca" x1="80" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#a9b8c6" /><stop offset="1" stopColor="#eef2f5" /></linearGradient>
          <filter id="s5-y" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" /></filter>
          <filter id="s5-g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter>
        </defs>
        <rect width={1080} height={UFUK + 20} fill="url(#s5-gok)" />
        <rect y={60} width={1080} height={UFUK - 200} filter="url(#s5-bulutG)" transform="translate(0 14)" />
        <rect y={60} width={1080} height={UFUK - 200} filter="url(#s5-bulut)" />
        <rect width={1080} height={UFUK} fill="url(#s5-gunes)" />
        <path d={DAG_UZAK} fill="#8c99b2" />
        <g clipPath="url(#s5-dagK)"><rect y={760} width={1080} height={260} filter="url(#s5-kaya)" opacity={0.7} /></g>
        <path d={DAG_ORTA} fill="#9a8a64" /><path d={TEPE} fill="#ad9064" />
        <g clipPath="url(#s5-ortaK)"><rect y={880} width={1080} height={140} filter="url(#s5-toprak)" /></g>
        <Evler duvar="#c7a274" golge="#99795a" cati="#6c5034" pencere="#2e2018" />
        <rect width={1080} height={UFUK + 40} fill="url(#s5-pus)" />
        <path d={TARLA} fill="url(#s5-tarla)" />
        <g clipPath="url(#s5-tarlaK)">
          <rect y={UFUK} width={1080} height={300} filter="url(#s5-sira1)" />
          <rect y={UFUK + 200} width={1080} height={760} filter="url(#s5-sira2)" opacity={0.85} />
          <rect y={UFUK} width={1080} height={940} filter="url(#s5-isik)" opacity={0.5} />
        </g>
        <path d={YOL} fill="url(#s5-yol)" />
        {Array.from({ length: 90 }, (_, i) => { const y = UFUK + 30 + random(`t${i}`) ** 0.8 * 920, hw = yolYari(y) * 0.9; const x = YOL_X - hw + random(`tx${i}`) * 2 * hw; return <ellipse key={i} cx={x} cy={y} rx={1 + (y - UFUK) / 160} ry={0.6 + (y - UFUK) / 320} fill={random(`tc${i}`) > 0.5 ? '#7a5e3e' : '#efe0c2'} opacity={0.7} />; })}
        <Tarla
          basak={basak}
          kadin={<g filter="url(#s5-y)" opacity={0.92}><Kadin f={{ elbise: '#2a2230', yazma: '#b8261f', yuz: '#d4bea2' }} /></g>}
          cocuk={<Cocuk f={f}
            alt={<ellipse cx={-50} cy={2} rx={130} ry={20} fill="#2c1c0a" opacity={0.5} filter="url(#s5-g)" />}
            ek={<g fill="none" strokeLinecap="round">
              <g stroke="#7d705a" strokeWidth={3} opacity={0.5}><path d="M-60 -410 Q -50 -360 -62 -300" /><path d="M20 -430 Q 30 -380 18 -330" /></g>
              <g stroke="#3a2c1c" strokeWidth={3} opacity={0.5}><path d="M-40 -240 Q -30 -170 -44 -90" /><path d="M36 -240 Q 46 -160 34 -80" /><path d="M-6 -150 L -40 -40" /></g>
              <g stroke="#3b2a1c" strokeWidth={1.6} opacity={0.7}>{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${-44 + i * 7} ${-548 + Math.abs(i - 7) * 2} Q ${-40 + i * 7} -510 ${-46 + i * 7.5} -468`} />)}</g>
            </g>} />}
        />
      </SVG>
      <Kanca />
    </AbsoluteFill>
  );
};
