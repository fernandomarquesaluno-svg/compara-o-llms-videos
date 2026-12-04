import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {AUDIO, baseline, parsePlan} from '../src/study.ts';
import {probe, renderVideo, verifyAudio, verifyVideo} from '../scripts/media.ts';
import {brief, plan} from './fixture.ts';

const temporary = mkdtempSync(join(tmpdir(), 'teste-remotion-'));
try {
  const assets = join(temporary, 'assets');
  mkdirSync(assets);
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi',
    '-i', 'sine=frequency=440:sample_rate=48000:duration=120', '-c:a', 'pcm_s16le', join(assets, AUDIO)]);
  verifyAudio(probe(join(assets, AUDIO)));

  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi',
    '-i', 'color=c=teal:s=320x320', '-frames:v', '1', '-threads', '1', join(assets, 'figura.png')]);

  const fixtures = {baseline: baseline(brief), plano: parsePlan(plan, brief)};
  for (const [name, renderedPlan] of Object.entries(fixtures)) {
    const output = join(temporary, name + '.mp4');
    renderVideo({brief, plan: renderedPlan, audio: AUDIO}, assets, output, '0-11');
    const media = probe(output, true);
    verifyVideo(media, 12);
    console.log(JSON.stringify({fixture: name, streams: media.streams.map((stream) => ({
      codec: stream.codec_name, width: stream.width, height: stream.height,
      fps: stream.avg_frame_rate, frames: stream.nb_read_frames, duration: stream.duration,
    })), seconds: media.format.duration}));
  }
} finally {
  rmSync(temporary, {recursive: true, force: true});
}
