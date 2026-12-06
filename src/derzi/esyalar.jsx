import React from 'react';
// Derzî eşyaları · stil 3. Yerel koordinat: alt orta (0,0).

// Dergûş (beşik): sallanma ayağı, direkler, kutu, üstünde desenli örtü, kemer tutamak. Örtünün altında bebek tümseği.
// bos: örtü yana atılmış, beşik boş (Derzî 3 sonu).
export const Dergus = ({ aci = 0, bos = false }) => (
  <g transform={`rotate(${aci} 0 0)`}>
    <path d="M-185 -22 Q 0 22 185 -22 L 185 -6 Q 0 38 -185 -6 Z" fill="#5a3a22" />
    <rect x={-142} y={-196} width={18} height={180} rx={4} fill="#6b4428" />
    <rect x={124} y={-196} width={18} height={180} rx={4} fill="#6b4428" />
    <rect x={-150} y={-150} width={300} height={92} rx={8} fill="#8a5a34" />
    <path d="M-140 -104 L 140 -104 M-140 -86 L 140 -86" stroke="#a8743f" strokeWidth={4} />
    <path d="M-133 -196 C -100 -262, 100 -262, 133 -196" stroke="#6b4428" strokeWidth={14} fill="none" strokeLinecap="round" />
    {bos ? (
      <g>
        <rect x={-142} y={-168} width={284} height={22} rx={6} fill="#1e140c" />
        <path d="M100 -160 Q 150 -170 178 -130 L 196 -20 Q 170 -10 150 -30 L 140 -120 Z" fill="#b83a3a" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${156 + i * 10} ${-110 + i * 30} l 9 10 l -9 10 l -9 -10 Z`} fill="#f2cc8f" />)}
      </g>
    ) : (
      <g>
        <path d="M-160 -150 Q -150 -186 -60 -188 Q -30 -214 10 -196 Q 90 -192 160 -152 L 166 -96 Q 0 -86 -166 -96 Z" fill="#b83a3a" />
        {[-110, -60, -10, 40, 90, 135].map((x, i) => <path key={i} d={`M${x} -128 l 12 14 l -12 14 l -12 -14 Z`} fill="#f2cc8f" />)}
        <path d="M-166 -100 Q 0 -90 166 -100" stroke="#8c2a26" strokeWidth={8} fill="none" />
      </g>
    )}
  </g>
);

// Gaz lambası: taban, hazne, cam şişe, alev. titre: 0–1 alev boyu.
export const Lamba = ({ titre = 1 }) => (
  <g>
    <ellipse cx={0} cy={-6} rx={30} ry={8} fill="#6d5a3a" />
    <path d="M-24 -10 Q -30 -44 0 -48 Q 30 -44 24 -10 Z" fill="#9c7f4c" />
    <rect x={-8} y={-58} width={16} height={12} fill="#6d5a3a" />
    <path d="M-12 -58 Q -26 -90 -10 -122 L 10 -122 Q 26 -90 12 -58 Z" fill="#e8f1ff" opacity={0.35} stroke="#e8f1ff" strokeWidth={2} />
    <path d={`M0 ${-64 - 30 * titre} Q 9 -76 0 -64 Q -9 -76 0 ${-64 - 30 * titre} Z`} fill="#ffcf5a" />
    <path d={`M0 ${-66 - 18 * titre} Q 5 -72 0 -66 Q -5 -72 0 ${-66 - 18 * titre} Z`} fill="#fff6d0" />
  </g>
);

// At (yandan, sağa bakar). Gövde ~ x -210..320, y -470..0. orgu: yele örülmüş; ter: ter parıltıları; kil: örgüye takılı uzun siyah saç teli.
const YELE = 'M192 -438 C 160 -410, 130 -370, 100 -310';
const bez = (t, p) => { const [a, b, c, d] = p; const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
export const Hesp = ({ renk = '#7a4b2e', koyu = '#5e3920', yele = '#2a1a12', orgu = false, ter = false, kil = false }) => (
  <g>
    <path d="M-172 -292 C -218 -262, -228 -182, -206 -108" stroke={yele} strokeWidth={30} strokeLinecap="round" fill="none" />
    <path d="M-176 -280 C -208 -240, -214 -170, -222 -122" stroke={yele} strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.7} />
    <rect x={-100} y={-210} width={24} height={194} rx={10} fill={koyu} />
    <rect x={146} y={-210} width={24} height={194} rx={10} fill={koyu} />
    <rect x={-104} y={-22} width={32} height={22} rx={4} fill="#2a1d16" />
    <rect x={142} y={-22} width={32} height={22} rx={4} fill="#2a1d16" />
    <ellipse cx={0} cy={-250} rx={175} ry={78} fill={renk} />
    <ellipse cx={-118} cy={-238} rx={72} ry={74} fill={renk} />
    <ellipse cx={112} cy={-248} rx={62} ry={74} fill={renk} />
    <rect x={-138} y={-214} width={28} height={198} rx={12} fill={renk} />
    <rect x={108} y={-214} width={28} height={198} rx={12} fill={renk} />
    <rect x={-142} y={-22} width={36} height={22} rx={4} fill="#2a1d16" />
    <rect x={104} y={-22} width={36} height={22} rx={4} fill="#2a1d16" />
    <path d="M95 -305 C 130 -370, 160 -410, 192 -434 L 240 -408 C 215 -350, 195 -290, 170 -222 C 150 -200, 120 -200, 100 -230 Z" fill={renk} />
    <path d="M188 -440 C 210 -452, 235 -440, 252 -420 L 312 -362 C 322 -350, 318 -330, 300 -326 L 268 -326 C 250 -330, 240 -350, 232 -372 L 205 -405 Z" fill={renk} />
    <path d="M196 -440 L 200 -472 L 212 -444 Z M206 -442 L 214 -470 L 222 -440 Z" fill={koyu} />
    <ellipse cx={238} cy={-410} rx={6} ry={5} fill="#1d1410" />
    <circle cx={240} cy={-412} r={1.8} fill="#fff" />
    <ellipse cx={305} cy={-340} rx={4.5} ry={3.5} fill="#1d1410" />
    <path d="M300 -329 Q 290 -331 280 -329" stroke="#1d1410" strokeWidth={2.5} fill="none" />
    <path d="M200 -446 q -8 16 4 28" stroke={yele} strokeWidth={10} strokeLinecap="round" fill="none" />
    <path d={YELE} stroke={yele} strokeWidth={orgu ? 12 : 24} strokeLinecap="round" fill="none" />
    {orgu && [0.08, 0.24, 0.4, 0.56, 0.72, 0.88].map((t, i) => {
      const x = bez(t, [192, 160, 130, 100]), y = bez(t, [-438, -410, -370, -310]);
      return (
        <g key={i}>
          {[0, 1, 2, 3].map((j) => <ellipse key={j} cx={x - 4 - j * 3} cy={y + 10 + j * 14} rx={7} ry={9} fill={yele} />)}
          <rect x={x - 22} y={y + 58} width={14} height={6} rx={2} fill="#c0392b" />
          {kil && i === 3 && <path d={`M${x - 14} ${y + 60} C ${x - 30} ${y + 100}, ${x + 6} ${y + 130}, ${x - 18} ${y + 180} S ${x - 40} ${y + 240}, ${x - 22} ${y + 280}`} stroke="#0d0a0c" strokeWidth={2.2} fill="none" />}
        </g>
      );
    })}
    {ter && (
      <g stroke="#ffffff" strokeLinecap="round" fill="none" opacity={0.55}>
        <path d="M-70 -306 q 30 -8 60 0" strokeWidth={5} /><path d="M20 -314 q 25 -6 50 2" strokeWidth={4} />
        <path d="M-150 -286 q 15 -10 30 -8" strokeWidth={4} /><path d="M130 -300 q 20 6 30 22" strokeWidth={4} />
        <path d="M160 -380 q 12 10 16 28" strokeWidth={3} />
        {[[-40, -280], [60, -270], [-110, -260], [10, -240], [120, -320]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#fff" stroke="none" />)}
      </g>
    )}
  </g>
);

// MEYREMAN · sırtı dönük, çömelmiş; uzun, karmakarışık siyah saç başını, sırtını örter ve yere dökülür; solgun uzun parmaklı eller,
// sivri siyah tırnaklar; sağ omzunda saçın arasından çıkan iğne. don 0–1: başını çevirir (saçın solundan solgun yanak ve parlayan göz).
// Yerel (0,0) = yer, orta; boy ~440. Yüz ayrıntısı yok (tek göz ışığı yeter).
export const Meyreman = ({ don = 0, parilti = 1, f = 0 }) => {
  const ten = '#c3bfae', sac = '#0d0a0c';
  const sal = Math.sin(f / 11) * 2.5;
  const el = (x0, yon) => [[-118, 0], [-96, 1], [-74, 2]].map(([y, i]) => {
    const x = x0 + yon * (14 + i * 4);
    return (
      <g key={`${x0}${i}`}>
        <path d={`M${x0 - yon * 4} ${y - 4} C ${x0 + yon * 4} ${y - 10}, ${x - yon * 6} ${y - 8}, ${x} ${y}`} stroke={ten} strokeWidth={12} strokeLinecap="round" fill="none" />
        <path d={`M${x} ${y - 4} L ${x + yon * 30} ${y + 24} L ${x - yon * 2} ${y + 6} Z`} fill="#120c0e" />
      </g>
    );
  });
  return (
    <g>
      <path d="M-120 0 C -130 -120, -100 -230, -40 -280 L 60 -280 C 120 -230, 140 -120, 130 0 Z" fill="#1a1418" />
      {el(-122, -1)}
      {el(128, 1)}
      <g transform={`skewX(${sal})`}>
        <path d="M-92 -300 C -112 -380, -62 -442, 0 -442 C 70 -442, 112 -390, 102 -300 C 132 -200, 152 -80, 162 10 L 122 -10 L 112 22 L 82 -6 L 62 26 L 30 -4 L 0 28 L -30 -4 L -60 24 L -86 -6 L -112 20 L -142 -10 C -132 -100, -112 -210, -92 -300 Z" fill={sac} />
        {[-62, -32, -2, 28, 58, 88].map((x, i) => <path key={i} d={`M${x} -424 C ${x + 12} -300, ${x - 14} -160, ${x + 6} -8`} stroke="#2e252b" strokeWidth={2.5} fill="none" />)}
      </g>
      <line x1={72} y1={-300} x2={122} y2={-384} stroke="#dfe4ea" strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={72} cy={-298} r={5} fill="#5a0d12" />
      <g opacity={parilti} transform="translate(122 -384)">
        <circle r={16} fill="#fff6c8" opacity={0.35} />
        <path d="M0 -18 L 2.8 -2.8 L 18 0 L 2.8 2.8 L 0 18 L -2.8 2.8 L -18 0 L -2.8 -2.8 Z" fill="#fffbe6" />
      </g>
      <g opacity={Math.min(1, don * 1.5)} transform={`translate(${-22 * don} 0)`}>
        <path d="M-58 -404 C -84 -404, -106 -386, -106 -362 C -106 -338, -96 -318, -78 -312 C -68 -310, -60 -316, -58 -326 Z" fill="#b5b1a0" />
        <path d="M-58 -404 C -84 -404, -106 -386, -106 -362" stroke="#9d9886" strokeWidth={3} fill="none" />
        <ellipse cx={-84} cy={-366} rx={12} ry={8} fill="#2a2228" />
        <circle cx={-84} cy={-366} r={20} fill="#f6f0b0" opacity={0.5 * don} />
        <circle cx={-84} cy={-366} r={3.8} fill="#f6f0b0" />
        <path d="M-66 -406 C -74 -380, -66 -350, -76 -316 M-98 -392 C -101 -370, -96 -350, -100 -332" stroke={sac} strokeWidth={2.5} fill="none" />
      </g>
    </g>
  );
};

// SANDIK (sindoq): boyalı ahşap, metal köşeler. ac 0–1 kapak açılır (yukarı katlanır); açıkken altın sikkeler ve yazmaya sarılı bir şey.
// yazma 0–1: yazma açılır, iğne görünür; parilti: iğne parıltısı. Yerel (0,0) = alt orta; gövde 280 × 150.
export const Sindoq = ({ ac = 0, yazma = 0, parilti = 0 }) => {
  const kapak = ac > 0.5 ? (
    <g>
      <rect x={-146} y={-170 - 120 * ac} width={292} height={124 * ac} rx={6} fill="#3e2214" />
      <rect x={-130} y={-156 - 120 * ac} width={260} height={110 * ac - 10} rx={4} fill="#2e180c" />
    </g>
  ) : (
    <g>
      <rect x={-146} y={-188 + 10 * ac} width={292} height={38} rx={6} fill="#7a4428" />
      <rect x={-146} y={-188 + 10 * ac} width={292} height={6} fill="#9aa0a8" opacity={0.8} />
    </g>
  );
  const ic = (
    <g>
      <rect x={-136} y={-168} width={272} height={20} fill="#1a0f08" />
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-120 + i * 18} cy={-160 - (i % 3) * 6} r={9} fill="#f2c14e" stroke="#b8860b" strokeWidth={2} />)}
      <g transform="translate(-10 -176)">
        <rect x={-50 - 40 * yazma} y={-10} width={100 + 80 * yazma} height={22} rx={4} fill="#efe6d6" />
        {Array.from({ length: 5 + Math.round(4 * yazma) }, (_, i) => <path key={i} d={`M${-40 - 40 * yazma + i * 22} 0 l 6 6 l -6 6 l -6 -6 Z`} fill="#b83a3a" />)}
        {yazma > 0.3 && <line x1={-30} y1={4} x2={40} y2={-8} stroke="#dfe4ea" strokeWidth={3.5} strokeLinecap="round" />}
        {yazma > 0.3 && (
          <g opacity={parilti} transform="translate(40 -8)">
            <circle r={18} fill="#fff6c8" opacity={0.4} />
            <path d="M0 -20 L 3 -3 L 20 0 L 3 3 L 0 20 L -3 3 L -20 0 L -3 -3 Z" fill="#fffbe6" />
          </g>
        )}
      </g>
    </g>
  );
  return (
    <g>
      {ac > 0.5 && kapak}
      {ac > 0.5 && ic}
      <rect x={-140} y={-150} width={280} height={150} rx={6} fill="#6b3a22" />
      <rect x={-120} y={-130} width={110} height={110} rx={8} fill="none" stroke="#d9a441" strokeWidth={4} />
      <rect x={10} y={-130} width={110} height={110} rx={8} fill="none" stroke="#d9a441" strokeWidth={4} />
      {[-65, 65].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-75} r={22} fill="#2f6b5a" />
          {[0, 1, 2, 3, 4, 5].map((k) => <ellipse key={k} cx={x + Math.cos((k * Math.PI) / 3) * 22} cy={-75 + Math.sin((k * Math.PI) / 3) * 22} rx={9} ry={5} fill="#d9a441" transform={`rotate(${k * 60} ${x + Math.cos((k * Math.PI) / 3) * 22} ${-75 + Math.sin((k * Math.PI) / 3) * 22})`} />)}
        </g>
      ))}
      {[[-140, -150], [118, -150], [-140, -22], [118, -22]].map(([x, y], i) => <rect key={i} x={x} y={y} width={22} height={22} fill="#9aa0a8" />)}
      <rect x={-12} y={-150} width={24} height={30} rx={3} fill="#9aa0a8" />
      {ac <= 0.5 && kapak}
    </g>
  );
};

// AYAKTA MEYREMAN · uzun, ince, baştan ayağa siyah saç; solgun uzun parmaklı kollarla göğsünde kundak tutar; tek göz ışığı.
// Yerel (0,0) = ayak ortası; boy ~540. Kapanış kartı (Derzî 3 → 4) için.
// igne: omzunda iğne; uzan 0–1: kollar öne (tırnaklar uzanır); goz 0–1: göz ışığı (1 = parlak, iki göz); diz 0–1: diz çöker, baş eğilir.
export const MeyremanAyakta = ({ f = 0, kundak = true, igne = false, uzan = 0, goz = 0.4, diz = 0 }) => {
  const ten = '#c3bfae', sac = '#0d0a0c';
  const sal = Math.sin(f / 12) * 2;
  return (
    <g transform={`translate(0 0) scale(1 ${1 - 0.38 * diz})`}>
      <g transform={`skewX(${sal})`}>
        <path d="M-56 -470 C -66 -548, 66 -552, 64 -470 C 92 -380, 104 -200, 116 0 L 92 -16 L 80 12 L 56 -12 L 30 14 L 0 -12 L -30 14 L -56 -12 L -80 12 L -96 -16 L -116 0 C -104 -200, -88 -380, -56 -470 Z" fill={sac} />
        {[-40, -14, 12, 38].map((x, i) => <path key={i} d={`M${x} -530 C ${x + 10} -360, ${x - 10} -180, ${x + 6} -10`} stroke="#2e252b" strokeWidth={2.5} fill="none" />)}
      </g>
      {kundak && (
        <g>
          <ellipse cx={4} cy={-300} rx={52} ry={34} fill="#e9e2d0" />
          <path d="M-40 -312 Q 4 -280 48 -316 M-44 -292 Q 4 -262 46 -296" stroke="#c9c1ae" strokeWidth={4} fill="none" />
          <circle cx={-22} cy={-310} r={12} fill="#e8c4a4" />
        </g>
      )}
      {uzan > 0 ? (
        <g>
          {[-1, 1].map((k) => {
            const ex = k * (60 + 150 * uzan), ey = -400 + 40 * uzan;
            return (
              <g key={k}>
                <path d={`M${k * 62} -420 C ${k * 100} -410, ${(ex + k * 62) / 2} ${ey - 30}, ${ex} ${ey}`} stroke={ten} strokeWidth={11} strokeLinecap="round" fill="none" />
                {[0, 1, 2, 3].map((i) => <path key={i} d={`M${ex} ${ey - 8 + i * 6} L ${ex + k * 46} ${ey - 24 + i * 18} L ${ex + k * 6} ${ey + i * 6} Z`} fill="#120c0e" />)}
              </g>
            );
          })}
        </g>
      ) : (
        <g>
          <path d="M-60 -400 C -90 -360, -80 -320, -30 -300" stroke={ten} strokeWidth={11} strokeLinecap="round" fill="none" />
          <path d="M64 -400 C 92 -360, 86 -320, 40 -296" stroke={ten} strokeWidth={11} strokeLinecap="round" fill="none" />
          {[[-30, -300], [-24, -290], [-18, -282]].map(([x, y], i) => <path key={i} d={`M${x} ${y} L ${x + 26} ${y + 22} L ${x + 4} ${y + 4} Z`} fill="#120c0e" />)}
          {[[40, -296], [34, -286], [28, -278]].map(([x, y], i) => <path key={`b${i}`} d={`M${x} ${y} L ${x - 24} ${y + 22} L ${x - 4} ${y + 4} Z`} fill="#120c0e" />)}
        </g>
      )}
      {igne && (
        <g>
          <line x1={48} y1={-446} x2={96} y2={-520} stroke="#dfe4ea" strokeWidth={4.5} strokeLinecap="round" />
          <circle cx={48} cy={-444} r={5} fill="#5a0d12" />
          <g transform="translate(96 -520)"><circle r={15} fill="#fff6c8" opacity={0.35} /><path d="M0 -16 L 2.6 -2.6 L 16 0 L 2.6 2.6 L 0 16 L -2.6 2.6 L -16 0 L -2.6 -2.6 Z" fill="#fffbe6" /></g>
        </g>
      )}
      <g transform={`rotate(${diz * 18} 0 -470)`}>
        <circle cx={-16} cy={-486} r={16 + 14 * goz} fill="#f6f0b0" opacity={0.25 + 0.3 * goz} />
        <ellipse cx={-16} cy={-486} rx={6} ry={4} fill="#f6f0b0" />
        {goz > 0.6 && <g><circle cx={18} cy={-486} r={16 + 14 * goz} fill="#f6f0b0" opacity={0.25 + 0.3 * goz} /><ellipse cx={18} cy={-486} rx={6} ry={4} fill="#f6f0b0" /></g>}
      </g>
    </g>
  );
};
