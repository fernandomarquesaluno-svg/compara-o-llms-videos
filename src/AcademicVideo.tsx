import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {VideoProps} from './study.ts';

export function AcademicVideo({brief, plan, audio}: VideoProps) {
  const frame = useCurrentFrame();
  const scene = plan.scenes.find(({endFrame}) => frame < endFrame);
  const cue = brief.cues.find(({endFrame}) => frame < endFrame);
  if (!scene || !cue) throw new Error(`Quadro ${frame} fora da linha do tempo`);

  const visual = brief.visuals.find(({id}) => id === scene.visualId);
  const progress = interpolate(frame - scene.startFrame, [0, Math.min(14, scene.endFrame - scene.startFrame)], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const featured = scene.layout === 'destaque';

  return (
    <AbsoluteFill style={{backgroundColor: '#101b2b', color: '#f3f6ff', fontFamily: 'DejaVu Sans, sans-serif'}}>
      {audio && <Audio src={staticFile(audio)} />}
      <div style={{
        position: 'absolute', inset: '76px 100px 185px', display: 'flex',
        flexDirection: featured ? 'column' : 'row', justifyContent: 'center', alignItems: 'center', gap: featured ? 26 : 72,
        opacity: scene.motion === 'fade' ? 0.25 + 0.75 * progress : 1,
        transform: scene.motion === 'deslize' ? `translateY(${(1 - progress) * 30}px)` : undefined,
      }}>
        <div style={{width: !featured && visual ? '44%' : '100%', textAlign: visual && !featured ? 'left' : 'center'}}>
          <div style={{fontSize: featured ? 52 : 68, fontWeight: 700, lineHeight: 1.13, overflowWrap: 'anywhere'}}>
            {scene.title}
          </div>
          {scene.body && <div style={{marginTop: 25, color: '#d3e2f5', fontSize: 32, overflowWrap: 'anywhere'}}>{scene.body}</div>}
        </div>
        {visual && (
          <div style={{width: featured ? '100%' : '54%', textAlign: 'center'}}>
            <Img src={staticFile(visual.file)} alt={visual.alt} style={{width: '100%', height: featured ? 450 : 610, objectFit: 'contain'}} />
            <div style={{color: '#d3e2f5', fontSize: 22, overflowWrap: 'anywhere'}}>{visual.credit}</div>
          </div>
        )}
      </div>
      {cue.caption && (
        <div style={{
          position: 'absolute', bottom: 52, left: 140, right: 140, textAlign: 'center',
          background: '#080f19', padding: '16px 28px', fontSize: 36, lineHeight: 1.22, overflowWrap: 'anywhere',
        }}>
          {cue.caption}
        </div>
      )}
    </AbsoluteFill>
  );
}
