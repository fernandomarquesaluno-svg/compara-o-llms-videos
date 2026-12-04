import {VIDEO} from '../src/study.ts';
import type {Brief, Plan} from '../src/study.ts';

export const brief: Brief = {
  visuals: [{id: 'figura', file: 'figura.png', alt: 'Quadrado sintético', credit: 'Fixture de teste'}],
  cues: [
    {startFrame: 0, endFrame: 6, title: 'Teste de renderização', caption: 'Primeiro trecho', visualId: 'figura'},
    {startFrame: 6, endFrame: VIDEO.durationInFrames, title: 'Segundo trecho', caption: 'Legenda de teste', visualId: null},
  ],
};

export const plan: Plan = {
  scenes: [
    {startFrame: 0, endFrame: 5, title: 'Cena sintética', body: 'Fixture', visualId: 'figura', layout: 'destaque', motion: 'fade'},
    {startFrame: 5, endFrame: VIDEO.durationInFrames, title: 'Fim do teste', body: '', visualId: null, layout: 'texto', motion: 'deslize'},
  ],
};
