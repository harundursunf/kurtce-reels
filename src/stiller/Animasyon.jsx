// STİL 3 · Renkli 2D animasyon: düz renkli çizgi film; mor-lacivert gece, sıcak toprak ev, el fenerli genç (sade yüz,
// ağız sese göre açılabilir), fenerin ışığında cin. Mustafa Bey'in vektör (B) karakterlerine en yakın stil.
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { F, METIN } from './ortak.jsx';
import { DAG_UZAK, DAG_YAKIN, ZEMIN, Yildizlar, Ev, Agac, Cin } from './sahne.jsx';

const Genc = ({ f }) => {
  const nefes = Math.sin(f / 7) * 2;
  const ten = '#e8b48a', sac = '#2b1d16', ceket = '#2f7f8a', ceketK = '#246670', pantolon = '#2b2f45';
  return (
    <g transform={`translate(0 ${nefes * 0.4})`}>
      <path d="M582 1040 L578 1165" stroke={pantolon} strokeWidth={30} strokeLinecap="round" />
      <path d="M628 1040 L640 1165" stroke={pantolon} strokeWidth={30} strokeLinecap="round" />
      <ellipse cx={574} cy={1171} rx={28} ry={12} fill="#16161f" />
      <ellipse cx={650} cy={1171} rx={28} ry={12} fill="#16161f" />
      <path d="M566 918 C 552 960, 548 1000, 548 1030" stroke={ceketK} strokeWidth={26} strokeLinecap="round" fill="none" />
      <circle cx={548} cy={1036} r={14} fill={ten} />
      <path d="M560 905 Q610 885 660 905 L672 1052 Q610 1066 548 1052 Z" fill={ceket} />
      <path d="M612 900 L612 1058" stroke={ceketK} strokeWidth={4} />
      <path d="M560 905 Q 585 925 600 900 M 625 900 Q 640 925 660 905" stroke={ceketK} strokeWidth={5} fill="none" />
      <path d="M652 916 C 680 930, 708 950, 734 962" stroke={ceket} strokeWidth={28} strokeLinecap="round" fill="none" />
      <g transform="rotate(14 760 968)">
        <rect x={740} y={956} width={52} height={22} rx={5} fill="#c9ccd6" />
        <rect x={786} y={951} width={14} height={32} rx={4} fill="#eef0f5" />
      </g>
      <circle cx={742} cy={966} r={15} fill={ten} />
      <rect x={598} y={880} width={28} height={26} fill="#d49e76" />
      <ellipse cx={575} cy={846} rx={11} ry={15} fill="#d49e76" />
      <circle cx={614} cy={838} r={58} fill={ten} />
      <path d="M556 842 Q 552 776 614 774 Q 672 776 674 826 Q 660 800 622 806 Q 590 808 584 832 Q 576 818 566 846 Z" fill={sac} />
      <ellipse cx={627} cy={842} rx={11} ry={14} fill="#fff" />
      <ellipse cx={656} cy={840} rx={9.5} ry={13} fill="#fff" />
      <circle cx={632} cy={844} r={5.6} fill="#1d1d28" />
      <circle cx={660} cy={842} r={5} fill="#1d1d28" />
      <circle cx={634} cy={841} r={1.8} fill="#fff" />
      <circle cx={662} cy={839} r={1.6} fill="#fff" />
      <path d="M614 816 Q 626 806 640 812" stroke={sac} strokeWidth={5} strokeLinecap="round" fill="none" />
      <path d="M648 810 Q 657 803 668 809" stroke={sac} strokeWidth={5} strokeLinecap="round" fill="none" />
      <path d="M668 848 Q 677 856 666 861" stroke="#c98f68" strokeWidth={3.5} strokeLinecap="round" fill="none" />
      <ellipse cx={650} cy={876} rx={7.5} ry={9.5} fill="#6b2c2c" />
      <path d="M578 806 q -7 12 0 18 q 7 -6 0 -18 Z" fill="#a8dcff" />
    </g>
  );
};

export const Animasyon = () => {
  const f = useCurrentFrame();
  const bulut = (f * 0.5) % 1400;
  return (
    <AbsoluteFill style={{ background: '#141633' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="s3-gok" x1="0" y1="0" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#11132e" />
            <stop offset="0.3" stopColor="#1f2257" />
            <stop offset="0.5" stopColor="#3b3474" />
            <stop offset="0.6" stopColor="#5a4686" />
          </linearGradient>
          <linearGradient id="s3-fener" x1="785" y1="0" x2="1080" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff3b0" stopOpacity="0.6" />
            <stop offset="1" stopColor="#fff3b0" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="s3-zemin" x1="0" y1="1150" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#1f3a48" /><stop offset="1" stopColor="#0f1d29" />
          </linearGradient>
          <filter id="s3-parla" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="8" /></filter>
        </defs>
        <rect width="1080" height="1920" fill="url(#s3-gok)" />
        <Yildizlar n={70} renk="#fff6d8" seed="s3" maxY={760} />
        <circle cx="730" cy="520" r="210" fill="#fbefc9" opacity="0.12" />
        <circle cx="730" cy="520" r="150" fill="#fbefc9" />
        <circle cx="690" cy="480" r="26" fill="#efdcae" />
        <circle cx="772" cy="566" r="38" fill="#efdcae" />
        <circle cx="768" cy="452" r="14" fill="#efdcae" />
        {[[-200, 600], [500, 470]].map(([x, y], i) => (
          <g key={i} transform={`translate(${((x + bulut) % 1400) - 200} ${y})`} fill="#2d3070" opacity="0.92">
            <rect x="0" y="20" width="300" height="40" rx="20" /><circle cx="90" cy="22" r="40" /><circle cx="170" cy="14" r="52" /><circle cx="240" cy="30" r="32" />
          </g>
        ))}
        <path d={DAG_UZAK} fill="#2a2b63" />
        <path d={DAG_YAKIN} fill="#211f4d" />
        <g transform="translate(-60 0)">
          <Ev r={{ arka: '#7d5537', arkaCati: '#4d2f1c', duvar: '#c98d5b', yan: '#a8703f', cati: '#6b3f26', kiris: '#4d2a17', cerceve: '#6b3f26', pencere: '#ffd36b', kadin: '#3a2416', kapi: '#4a2c1e', kapiIsik: '#ffd36b', merdiven: '#8a5d3b' }} parlaFiltre="url(#s3-parla)" />
        </g>
        <g transform="translate(95 0)"><Agac renk="#2b2340" /></g>
        <g transform="translate(125 0)"><Cin renk="#0c0a16" goz="#ffe066" gozFiltre="url(#s3-parla)" /></g>
        <path d={ZEMIN} fill="url(#s3-zemin)" />
        <g fill="#2a4d5c">
          {[[90, 1175], [300, 1190], [470, 1168], [760, 1185], [950, 1172]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} l 8 -26 l 6 22 l 8 -30 l 6 30 l 8 -20 l 4 24 Z`} />
          ))}
        </g>
        <polygon points="790,960 1080,792 1080,1150 790,982" fill="url(#s3-fener)" />
        <Genc f={f} />
      </svg>
      <div style={{ position: 'absolute', top: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ fontFamily: F.fredoka, fontWeight: 700, fontSize: 34, color: '#1b1b3a', background: '#ffd36b', borderRadius: 40, padding: '10px 30px', letterSpacing: '0.06em' }}>
          {METIN.dizi} · {METIN.bolum}
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1232, left: 88, width: 842, textAlign: 'center', fontFamily: F.fredoka, color: '#fff', WebkitTextStroke: '12px #0b0b22', paintOrder: 'stroke fill' }}>
        <div style={{ fontSize: 52, fontWeight: 600, color: '#e6e8ff' }}>{METIN.satir1}</div>
        <div style={{ fontSize: 104, fontWeight: 700, lineHeight: 1.1, marginTop: 10 }}>
          {METIN.satir2a}<span style={{ color: '#ffd36b' }}>{METIN.satir2k}</span>{METIN.satir2b}
        </div>
      </div>
    </AbsoluteFill>
  );
};
