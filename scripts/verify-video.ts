import {VIDEO} from '../src/study.ts';
import {probe, verifyVideo} from './media.ts';

try {
  const [file, ...extra] = process.argv.slice(2);
  if (!file || extra.length) throw new Error('Uso: npm run validate:video -- <arquivo.mp4>');
  const media = probe(file, true);
  verifyVideo(media);
  console.log(JSON.stringify({frames: VIDEO.durationInFrames, ...media}, null, 2));
} catch (error) {
  process.exitCode = 1;
  console.error(error instanceof Error ? error.message : error);
}
