import {Composition} from 'remotion';
import {AcademicVideo} from './AcademicVideo.tsx';
import {baseline, COMPOSITION, VIDEO} from './study.ts';
import type {Brief} from './study.ts';

const preview: Brief = {
  visuals: [],
  cues: [{startFrame: 0, endFrame: VIDEO.durationInFrames, title: 'Prévia da infraestrutura', caption: '', visualId: null}],
};

export function Root() {
  return <Composition id={COMPOSITION} component={AcademicVideo} {...VIDEO}
    defaultProps={{brief: preview, plan: baseline(preview), audio: null}} />;
}
