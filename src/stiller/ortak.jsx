// Stil denemeleri için ortak yazı tipleri. Kürtçe harfler (ê î û ş ç) için latin-ext şart.
import { loadFont as lCinzel } from '@remotion/google-fonts/Cinzel';
import { loadFont as lCormorant } from '@remotion/google-fonts/CormorantGaramond';
import { loadFont as lBangers } from '@remotion/google-fonts/Bangers';
import { loadFont as lPatrick } from '@remotion/google-fonts/PatrickHand';
import { loadFont as lFredoka } from '@remotion/google-fonts/Fredoka';
import { loadFont as lAmatic } from '@remotion/google-fonts/AmaticSC';
import { loadFont as lCourier } from '@remotion/google-fonts/CourierPrime';
import { loadFont as lElite } from '@remotion/google-fonts/SpecialElite';
import { loadFont as lKalam } from '@remotion/google-fonts/Kalam';
import { loadFont as lVT } from '@remotion/google-fonts/VT323';
import { loadFont as lOswald } from '@remotion/google-fonts/Oswald';
import { loadFont as lBaloo } from '@remotion/google-fonts/Baloo2';

const alt = ['latin', 'latin-ext'];
lCormorant('italic', { weights: ['600'], subsets: alt });
export const F = {
  cinzel: lCinzel('normal', { weights: ['700'], subsets: alt }).fontFamily,
  cormorant: lCormorant('normal', { weights: ['600', '700'], subsets: alt }).fontFamily,
  bangers: lBangers('normal', { weights: ['400'], subsets: alt }).fontFamily,
  patrick: lPatrick('normal', { weights: ['400'], subsets: alt }).fontFamily,
  fredoka: lFredoka('normal', { weights: ['500', '600', '700'], subsets: alt }).fontFamily,
  amatic: lAmatic('normal', { weights: ['700'], subsets: alt }).fontFamily,
  courier: lCourier('normal', { weights: ['400', '700'], subsets: alt }).fontFamily,
  elite: lElite('normal', { weights: ['400'], subsets: alt }).fontFamily,
  kalam: lKalam('normal', { weights: ['700'], subsets: alt }).fontFamily,
  vt: lVT('normal', { weights: ['400'], subsets: alt }).fontFamily,
  oswald: lOswald('normal', { weights: ['500', '600'], subsets: alt }).fontFamily,
  // Altyazı: Fredoka'da kalın konturla î/ê şapkası dolup ĩ gibi görünüyordu; Baloo 2'nin şapkası daha yüksek ve açık.
  baloo: lBaloo('normal', { weights: ['600', '700', '800'], subsets: alt }).fontFamily,
};

// Örnek metin (Kurmancî). Dizi adı yer tutucu: "Şeva Reş" = Kara Gece.
export const METIN = {
  dizi: 'ŞEVA REŞ',
  bolum: 'BEŞA 1',
  satir1: 'Li ber derî kesek sekinîbû.', // Kapının önünde biri duruyordu.
  satir2a: 'Ew ne ', satir2k: 'mirov', satir2b: ' bû.', // O, insan değildi.
};
