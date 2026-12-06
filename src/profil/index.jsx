// Profil fotoğrafı önerileri için ayrı giriş: ana Root.jsx'e ve out/bundle'a dokunmadan paketlenir (araclar/pp-kareleri.mjs).
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { PP, PPHepsi } from './Profil.jsx';
import { LOGO, LogoHepsi } from './Logo.jsx';

const Root = () => (
  <>
    {[...PP, ...LOGO].map(({ id, C }) => (
      <Composition key={id} id={id} component={C} width={1080} height={1080} fps={30} durationInFrames={1} defaultProps={{ s: 1080, u: id }} />
    ))}
    <Composition id="PP-Hepsi" component={PPHepsi} width={1800} height={1320} fps={30} durationInFrames={1} />
    <Composition id="L-Hepsi" component={LogoHepsi} width={1800} height={1320} fps={30} durationInFrames={1} />
  </>
);
registerRoot(Root);
