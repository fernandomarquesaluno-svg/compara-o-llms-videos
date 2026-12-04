import {constants, copyFileSync, mkdirSync, mkdtempSync, rmSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {AUDIO, baseline, parsePlan, RUNS, TOOLS} from '../src/study.ts';
import {checkMaterials, MATERIALS, readJson} from './materials.ts';
import {probe, renderVideo, verifyVideo} from './media.ts';

try {
  const [condition, run, ...extra] = process.argv.slice(2);
  const conventional = condition === 'baseline' && run === undefined;
  const experimental = TOOLS.some((tool) => tool === condition) && RUNS.some((id) => id === run);
  if (extra.length || (!conventional && !experimental)) {
    throw new Error('Uso: npm run render -- baseline | npm run render -- <chatgpt-free|claude-free> <01|02|03>');
  }

  const {brief, packageId} = checkMaterials(MATERIALS);
  const plan = conventional ? baseline(brief) : parsePlan(readJson(join('study', 'runs', condition, run, 'plan.json')), brief);
  const output = resolve('out', conventional ? 'baseline.mp4' : `${condition}-${run}.mp4`);
  mkdirSync('out', {recursive: true});
  const temporary = mkdtempSync(join('out', 'render-'));
  try {
    const video = resolve(temporary, 'video.mp4');
    renderVideo({brief, plan, audio: AUDIO}, resolve(MATERIALS, 'assets'), video);
    verifyVideo(probe(video, true));
    copyFileSync(video, output, constants.COPYFILE_EXCL);
    console.log(`MP4 validado: ${output}\nPacote: ${packageId}`);
  } finally {
    rmSync(temporary, {recursive: true, force: true});
  }
} catch (error) {
  process.exitCode = 1;
  console.error(error instanceof Error ? error.message : error);
}
