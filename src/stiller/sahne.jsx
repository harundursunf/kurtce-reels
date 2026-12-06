// Bütün stil denemelerinde aynı sahne: gece, köy evi (düz dam, kiriş uçları, merdiven), pencerede bir kadın,
// aralık kapı, çıplak ağaç, ağacın yanında uzun bir cin. Stil yalnızca renk, filtre ve doku değiştirir; kıyas adil olsun.
import { random } from 'remotion';

export const DAG_UZAK = 'M0 905 L110 830 L210 875 L340 770 L455 850 L560 805 L680 885 L800 790 L930 860 L1080 805 L1080 1175 L0 1175 Z';
export const DAG_YAKIN = 'M0 1010 L150 955 L270 995 L410 935 L545 1005 L700 965 L850 1015 L985 975 L1080 995 L1080 1175 L0 1175 Z';
export const ZEMIN = 'M0 1162 Q 300 1140 560 1160 T 1080 1152 L1080 1920 L0 1920 Z';

export const Yildizlar = ({ n = 60, renk = '#fff', seed = 'y', maxY = 700, kacin = [730, 520, 190] }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = random(`${seed}x${i}`) * 1080;
      const y = 110 + random(`${seed}y${i}`) * (maxY - 110);
      if (Math.hypot(x - kacin[0], y - kacin[1]) < kacin[2]) return null;
      return <circle key={i} cx={x} cy={y} r={0.9 + random(`${seed}r${i}`) * 2.3} fill={renk} opacity={0.3 + random(`${seed}o${i}`) * 0.65} />;
    })}
  </g>
);

// r: { arka, arkaCati, duvar, yan, cati, kiris, cerceve, pencere, kadin, kapi, kapiIsik, merdiven }
export const Ev = ({ r, parlak = 1, parlaFiltre, golge }) => (
  <g>
    <g filter={golge}>
      <rect x={-30} y={985} width={185} height={182} fill={r.arka} />
      <rect x={-40} y={964} width={205} height={24} fill={r.arkaCati ?? r.cati} />
    </g>
    <g filter={golge}>
      <rect x={150} y={905} width={410} height={262} fill={r.duvar} />
      {r.yan && <rect x={150} y={905} width={410} height={24} fill={r.yan} />}
      <rect x={128} y={878} width={455} height={30} fill={r.cati} />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={170 + i * 46} y={907} width={15} height={13} fill={r.kiris} />)}
    </g>
    {parlaFiltre && <rect x={186} y={938} width={138} height={126} fill={r.pencere} opacity={0.8 * parlak} filter={parlaFiltre} />}
    <rect x={205} y={955} width={100} height={92} fill={r.cerceve} />
    <rect x={213} y={963} width={84} height={76} fill={r.pencere} opacity={0.7 + 0.3 * parlak} />
    <path d="M220 1039 Q221 1012 232 1004 Q226 995 228 985 Q231 970 244 969 Q258 970 260 985 Q262 996 256 1004 Q268 1012 270 1039 Z" fill={r.kadin} />
    <rect x={253} y={963} width={4} height={76} fill={r.cerceve} />
    <rect x={213} y={999} width={84} height={4} fill={r.cerceve} />
    <rect x={468} y={948} width={42} height={26} fill={r.kapi} />
    <rect x={415} y={1040} width={76} height={127} fill={r.kapi} />
    {r.kapiIsik && parlaFiltre && <rect x={480} y={1036} width={22} height={131} fill={r.kapiIsik} opacity={0.55} filter={parlaFiltre} />}
    {r.kapiIsik && <rect x={489} y={1044} width={5} height={123} fill={r.kapiIsik} />}
    <g stroke={r.merdiven} strokeWidth={7} strokeLinecap="round" filter={golge}>
      <line x1={586} y1={1166} x2={566} y2={884} />
      <line x1={626} y1={1166} x2={606} y2={884} />
      {Array.from({ length: 9 }, (_, i) => {
        const t = (i + 0.5) / 9;
        return <line key={i} x1={586 - 20 * t} y1={1166 - 282 * t} x2={626 - 20 * t} y2={1166 - 282 * t} />;
      })}
    </g>
  </g>
);

export const Agac = ({ renk, golge }) => (
  <g filter={golge}>
    <path d="M848 1172 Q 872 1142 873 1100 L 900 1100 Q 901 1145 926 1172 Z" fill={renk} />
    <g stroke={renk} fill="none" strokeLinecap="round">
      <path d="M886 1170 C 893 1080, 869 1000, 887 925" strokeWidth={34} />
      <path d="M884 965 C 842 905, 802 885, 760 832" strokeWidth={15} />
      <path d="M887 942 C 922 882, 962 862, 1012 802" strokeWidth={15} />
      <path d="M881 992 C 932 972, 982 982, 1045 950" strokeWidth={10} />
      <path d="M887 930 C 881 880, 896 840, 881 790" strokeWidth={11} />
      <path d="M770 842 C 750 802, 760 772, 740 742" strokeWidth={6} />
      <path d="M1002 812 C 1022 772, 1052 762, 1072 722" strokeWidth={6} />
      <path d="M881 802 C 861 772, 851 752, 831 722" strokeWidth={5} />
      <path d="M883 806 C 906 776, 916 761, 931 731" strokeWidth={5} />
      <path d="M815 872 C 790 880, 770 870, 748 880" strokeWidth={4} />
      <path d="M960 862 C 985 870, 1000 860, 1030 868" strokeWidth={4} />
    </g>
  </g>
);

// Uzun, ince, kolları dizlerinin altına inen bir figür; yüz yok, yalnızca iki göz.
export const Cin = ({ renk, goz, gozFiltre, op = 1, filtre, golge, kenar }) => (
  <g opacity={op} filter={filtre ?? golge}>
    <g fill={renk} stroke={kenar} strokeWidth={kenar ? 3 : 0}>
      <ellipse cx={770} cy={873} rx={25} ry={33} />
      <rect x={762} y={900} width={16} height={16} />
      <path d="M738 912 Q770 898 802 912 L814 1010 L822 1166 L806 1150 L796 1168 L782 1150 L770 1168 L758 1150 L744 1168 L732 1152 L718 1166 L726 1010 Z" />
    </g>
    <g stroke={renk} strokeLinecap="round" fill="none">
      <path d="M742 918 C 724 980, 716 1040, 712 1110" strokeWidth={9} />
      <path d="M798 918 C 818 980, 826 1040, 832 1105" strokeWidth={9} />
      <path d="M712 1110 L700 1150 M712 1110 L709 1156 M712 1110 L719 1153" strokeWidth={3.5} />
      <path d="M832 1105 L844 1145 M832 1105 L834 1151 M832 1105 L824 1147" strokeWidth={3.5} />
    </g>
    {gozFiltre && (
      <g filter={gozFiltre}>
        <circle cx={761} cy={872} r={8} fill={goz} />
        <circle cx={780} cy={872} r={8} fill={goz} />
      </g>
    )}
    <ellipse cx={761} cy={872} rx={4.5} ry={3} fill={goz} />
    <ellipse cx={780} cy={872} rx={4.5} ry={3} fill={goz} />
  </g>
);
