import { Siluet } from './Siluet.jsx';
import { Noir } from './Noir.jsx';
import { Animasyon } from './Animasyon.jsx';
import { Kagit } from './Kagit.jsx';
import { Dosya } from './Dosya.jsx';
import { Vhs } from './Vhs.jsx';

// id: Remotion kompozisyon adı (yalnızca ASCII), ad: kullanıcıya gösterilen ad.
export const STILLER = [
  { no: 1, id: 'S1-Siluet', ad: 'Siluet', Bilesen: Siluet },
  { no: 2, id: 'S2-Noir', ad: 'Noir çizgi roman', Bilesen: Noir },
  { no: 3, id: 'S3-Animasyon', ad: 'Renkli 2D animasyon', Bilesen: Animasyon },
  { no: 4, id: 'S4-Kagit', ad: 'Kâğıt kesik', Bilesen: Kagit },
  { no: 5, id: 'S5-Dosya', ad: 'Dosya / sorgu', Bilesen: Dosya },
  { no: 6, id: 'S6-Vhs', ad: 'Güvenlik kamerası', Bilesen: Vhs },
];
