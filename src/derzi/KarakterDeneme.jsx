import React from 'react';
// Yeni karakter ve eşyaların deneme karesi (Bölüm 3 öncesi kontrol).
import { AbsoluteFill } from 'remotion';
import { Ferhat, Kalo, Zelal } from './kisiler.jsx';
import { Dergus, Sindoq, MeyremanAyakta } from './esyalar.jsx';

export const KarakterDeneme = () => (
  <AbsoluteFill style={{ background: '#4a5a7a' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <g transform="translate(190 860) scale(0.8)"><Ferhat balta={1} /></g>
      <g transform="translate(470 860) scale(0.8)"><Ferhat balta={0} /></g>
      <g transform="translate(820 860) scale(0.8)"><Kalo elKalk={1} /></g>
      <g transform="translate(150 1360) scale(0.9)"><Zelal orgu={0.25} /></g>
      <g transform="translate(470 1360) scale(0.8)"><Sindoq ac={1} yazma={1} parilti={1} /></g>
      <g transform="translate(820 1360) scale(0.8)"><Dergus bos /></g>
      <rect x={0} y={1420} width={1080} height={500} fill="#1b1e2e" />
      <g transform="translate(300 1900) scale(0.75)"><Sindoq ac={0} /></g>
      <g transform="translate(760 1900) scale(0.8)"><MeyremanAyakta /></g>
    </svg>
  </AbsoluteFill>
);
