import { Composition } from 'remotion';
import { STILLER } from './stiller/liste.jsx';
import { Hepsi } from './stiller/Hepsi.jsx';
import { D1Kapi, D1Tandir } from './derzi/Bolum1Kareler.jsx';
import { Derzi1, DERZI1_SURE } from './derzi/Bolum1.jsx';
import { YAZI_STILLERI, YaziHepsi } from './stiller/YaziStilleri.jsx';
import { KAPANISLAR, KapanisHepsi } from './stiller/Kapanislar.jsx';
import { KarakterDeneme } from './derzi/KarakterDeneme.jsx';
import { MHKarsilastirma, MH_CEKIMLER } from './mh/MiroKarsilastirma.jsx';
import { MhCanli } from './mh/MhCanli.jsx';
import { Derzi2, DERZI2_SURE } from './derzi/Bolum2.jsx';
import { Derzi3, DERZI3_SURE } from './derzi/Bolum3.jsx';
import { Derzi4, DERZI4_SURE } from './derzi/Bolum4.jsx';
import { Kapak, KAPAKLAR, YTKucukresim } from './kapak/Kapak.jsx';
import { KapakBolum, KAPAK_BOLUM, KapakBolumHepsi, kapakSure } from './kapak/KapakBolum.jsx';
import { DerziFilm, FILM_SURE } from './film/DerziFilm.jsx';
import { S1Isik, S2Golgeli, S3Boyali, S4Kil, S5Manzara } from './stiller2/Stiller2.jsx';
import { S6Uc } from './stiller2/Uc.jsx';
import { DD_KARELER } from './dengedayike/Kareler3.jsx';
import { DengeDayike1, DD1_SURE } from './dengedayike/Bolum1.jsx';
import { DengeDayike2, DD2_SURE } from './dengedayike/Bolum2.jsx';
import { DengeDayike3, DD3_SURE } from './dengedayike/Bolum3.jsx';
import { DDFilmYan, DDFilmSon, DDKucukresim } from './film/DengeDayikeFilm.jsx';
import { RenderStili } from './stiller3/RenderStilleri.jsx';
import { Natirsim1, NS1_SURE } from './natirsim/Bolum1.jsx';
import { Natirsim2, NS2_SURE, Natirsim2Tam, NS2_TAM_SURE } from './natirsim/Bolum2.jsx';
import { Natirsim3, NS3_SURE } from './natirsim/Bolum3.jsx';
import { Natirsim4, NS4_SURE } from './natirsim/Bolum4.jsx';
import { NatirsimFilmYatay, NSF_SURE } from './film/NatirsimFilm.jsx';

const STILLER2 = [['G1-Isik', S1Isik], ['G2-Golgeli', S2Golgeli], ['G3-Boyali', S3Boyali], ['G4-Kil', S4Kil], ['G5-Manzara', S5Manzara], ['G6-Uc', S6Uc]];

export const Root = () => (
  <>
    {STILLER.map(({ id, Bilesen }) => (
      <Composition key={id} id={id} component={Bilesen} durationInFrames={150} fps={30} width={1080} height={1920} />
    ))}
    <Composition id="Stiller-Hepsi" component={Hepsi} durationInFrames={150} fps={30} width={1080} height={1280} />
    <Composition id="D1-Kapi" component={D1Kapi} durationInFrames={150} fps={30} width={1080} height={1920} />
    <Composition id="D1-Tandir" component={D1Tandir} durationInFrames={150} fps={30} width={1080} height={1920} />
    <Composition id="Derzi-1" component={Derzi1} durationInFrames={DERZI1_SURE} fps={30} width={1080} height={1920} />
    {[2, 3, 4, 5].map((n) => (
      <Composition key={n} id={`Derzi-1-Y${n}`} component={Derzi1} defaultProps={{ yazi: n }} durationInFrames={DERZI1_SURE} fps={30} width={1080} height={1920} />
    ))}
    {YAZI_STILLERI.map(({ id, Bilesen }) => (
      <Composition key={id} id={id} component={Bilesen} durationInFrames={60} fps={30} width={1080} height={1920} />
    ))}
    <Composition id="Yazi-Hepsi" component={YaziHepsi} durationInFrames={60} fps={30} width={1080} height={1280} />
    {KAPANISLAR.map(({ id, Bilesen }) => (
      <Composition key={id} id={id} component={Bilesen} durationInFrames={60} fps={30} width={1080} height={1920} />
    ))}
    <Composition id="Kapanis-Hepsi" component={KapanisHepsi} durationInFrames={60} fps={30} width={1080} height={1280} />
    <Composition id="Derzi-1-Yalin" component={Derzi1} defaultProps={{ yalin: true }} durationInFrames={DERZI1_SURE} fps={30} width={1080} height={1920} />
    <Composition id="Derzi-2" component={Derzi2} durationInFrames={DERZI2_SURE} fps={30} width={1080} height={1920} />
    <Composition id="Derzi-2-Yalin" component={Derzi2} defaultProps={{ yalin: true }} durationInFrames={DERZI2_SURE} fps={30} width={1080} height={1920} />
    <Composition id="Derzi-3" component={Derzi3} durationInFrames={DERZI3_SURE} fps={30} width={1080} height={1920} />
    <Composition id="Derzi-3-Yalin" component={Derzi3} defaultProps={{ yalin: true }} durationInFrames={DERZI3_SURE} fps={30} width={1080} height={1920} />
    <Composition id="Derzi-4" component={Derzi4} durationInFrames={DERZI4_SURE} fps={30} width={1080} height={1920} />
    <Composition id="Derzi-4-Yalin" component={Derzi4} defaultProps={{ yalin: true }} durationInFrames={DERZI4_SURE} fps={30} width={1080} height={1920} />
    {KAPAKLAR.map(({ id, props }) => (
      <Composition key={id} id={id} component={Kapak} defaultProps={props} durationInFrames={60} fps={30} width={1080} height={1920} />
    ))}
    {KAPAK_BOLUM.map(({ id, props }) => (
      <Composition key={id} id={id} component={KapakBolum} defaultProps={props} durationInFrames={kapakSure(props)} fps={30} width={1080} height={1920} />
    ))}
    <Composition id="KB-Hepsi" component={KapakBolumHepsi} defaultProps={{ idler: ['KB-Derzi-1', 'KB-Derzi-2', 'KB-Derzi-3', 'KB-Derzi-4'] }} durationInFrames={9000} fps={30} width={2280} height={1070} />
    <Composition id="KB-DD-Hepsi" component={KapakBolumHepsi} defaultProps={{ idler: ['KB-DD-1', 'KB-DD-2', 'KB-DD-3'] }} durationInFrames={9000} fps={30} width={1716} height={1070} />
    <Composition id="YT-Kucukresim" component={YTKucukresim} durationInFrames={60} fps={30} width={1280} height={720} />
    <Composition id="Derzi-Film" component={DerziFilm} durationInFrames={FILM_SURE} fps={30} width={1920} height={1080} />
    {STILLER2.map(([id, B]) => <Composition key={id} id={id} component={B} durationInFrames={30} fps={30} width={1080} height={1920} />)}
    {DD_KARELER.map(([id, B]) => <Composition key={id} id={id} component={B} durationInFrames={30} fps={30} width={1080} height={1920} />)}
    <Composition id="DengeDayike-1" component={DengeDayike1} durationInFrames={DD1_SURE} fps={30} width={1080} height={1920} />
    <Composition id="DengeDayike-2" component={DengeDayike2} durationInFrames={DD2_SURE} fps={30} width={1080} height={1920} />
    <Composition id="DengeDayike-3" component={DengeDayike3} durationInFrames={DD3_SURE} fps={30} width={1080} height={1920} />
    <Composition id="DD-Film-Yan" component={DDFilmYan} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ n: 1 }} />
    <Composition id="DD-Film-Son" component={DDFilmSon} durationInFrames={300} fps={30} width={1920} height={1080} />
    {[1, 2, 3, 4, 5, 6].flatMap((n) => ['genis', 'yakin', 'alt', 'tas'].map((c) => (
      <Composition key={`AS-${n}-${c}`} id={`AS-${n}-${c}`} component={RenderStili} defaultProps={{ stil: n, cekim: c }} durationInFrames={30} fps={30} width={1080} height={1920} />
    )))}
    {['duman', 'pelerin', 'golge', 'pelerin2', 'pelerin3'].flatMap((v) => ['genis', 'alt', 'yan'].map((c) => (
      <Composition key={`AS-V-${v}-${c}`} id={`AS-V-${v}-${c}`} component={RenderStili} defaultProps={{ stil: 1, cekim: c, varlik: v }} durationInFrames={30} fps={30} width={1080} height={1920} />
    )))}
    <Composition id="Natirsim-1" component={Natirsim1} durationInFrames={NS1_SURE} fps={30} width={1080} height={1920} />
    <Composition id="Natirsim-2" component={Natirsim2} durationInFrames={NS2_SURE} fps={30} width={1080} height={1920} />
    <Composition id="Natirsim-2-Tam" component={Natirsim2Tam} durationInFrames={NS2_TAM_SURE} fps={30} width={1080} height={1920} />
    <Composition id="Natirsim-3" component={Natirsim3} durationInFrames={NS3_SURE} fps={30} width={1080} height={1920} />
    <Composition id="Natirsim-4" component={Natirsim4} durationInFrames={NS4_SURE} fps={30} width={1080} height={1920} />
    <Composition id="Natirsim-Film-Yatay" component={NatirsimFilmYatay} durationInFrames={NSF_SURE} fps={30} width={1920} height={1080} />
    <Composition id="YT-DD-Kucukresim" component={DDKucukresim} durationInFrames={DD3_SURE} fps={30} width={1280} height={720} />
    <Composition id="Karakter-Deneme" component={KarakterDeneme} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="MH-Canli" component={MhCanli} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="MH-Canli-Genis" component={MhCanli} defaultProps={{ genis: true }} durationInFrames={120} fps={30} width={1080} height={1920} />
    {MH_CEKIMLER.map((c) => <Composition key={`MH-${c}`} id={`MH-${c}`} component={MHKarsilastirma} defaultProps={{ cekim: c }} durationInFrames={30} fps={30} width={1080} height={1920} />)}
  </>
);
