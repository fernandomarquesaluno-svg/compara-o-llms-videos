import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {baseline, parseBrief, parsePlan, RUNS, TOOLS, VIDEO} from '../src/study.ts';
import {checkMaterials, collectMaterials} from '../scripts/materials.ts';
import {verifyAudio, verifyVideo} from '../scripts/media.ts';
import {brief, plan} from './fixture.ts';

test('o contrato fixa 1920×1080, 30 FPS, 120 s e três pastas por ferramenta', () => {
  assert.deepEqual(VIDEO, {width: 1920, height: 1080, fps: 30, durationInFrames: 3600});
  assert.equal(VIDEO.durationInFrames / VIDEO.fps, 120);
  assert.equal(RUNS.length * TOOLS.length, 6);
  for (const tool of TOOLS) {
    for (const run of RUNS) {
      assert.equal(readFileSync(join('study/runs', tool, run, '.gitkeep'), 'utf8'), '');
    }
  }
});

test('briefing e plano válidos sobrevivem à serialização', () => {
  assert.deepEqual(parseBrief(JSON.parse(JSON.stringify(brief))), brief);
  assert.deepEqual(parsePlan(JSON.parse(JSON.stringify(plan)), brief), plan);
});

test('baseline cria slides estáticos nos mesmos intervalos das legendas', () => {
  const result = baseline(brief);
  assert.deepEqual(parsePlan(result, brief), result);
  result.scenes.forEach((scene, index) => {
    const cue = brief.cues[index];
    assert.equal(scene.title, cue.title);
    assert.equal(scene.visualId, cue.visualId);
    assert.equal(scene.startFrame, cue.startFrame);
    assert.equal(scene.endFrame, cue.endFrame);
    assert.equal(scene.motion, 'corte');
  });
});

test('plano rejeita lacunas e sobreposições', () => {
  for (const frame of [4, 6]) {
    const edited = structuredClone(plan);
    edited.scenes[1].startFrame = frame;
    assert.throws(() => parsePlan(edited, brief), /intervalo inválido/);
  }
});

test('plano rejeita duração menor ou maior e quadros fracionários', () => {
  for (const frame of [3599, 3601, 3600.5]) {
    const edited = structuredClone(plan);
    edited.scenes[1].endFrame = frame;
    assert.throws(() => parsePlan(edited, brief), /a.*quadro|intervalo inválido/);
  }
});

test('plano rejeita visual desconhecido, layout incoerente e campos extras', () => {
  const edited = structuredClone(plan);
  edited.scenes[0].visualId = 'outro';
  assert.throws(() => parsePlan(edited, brief), /visual desconhecido/);
  edited.scenes[0].visualId = null;
  assert.throws(() => parsePlan(edited, brief), /layout texto/);
  assert.throws(() => parsePlan({...plan, audio: 'alternativo.wav'}, brief), /campos esperados/);
});

test('briefing rejeita caminhos externos e IDs duplicados', () => {
  for (const file of ['../figura.png', 'https://site/figura.png']) {
    const edited = structuredClone(brief);
    edited.visuals[0].file = file;
    assert.throws(() => parseBrief(edited), /PNG ou JPEG local/);
  }
  assert.throws(() => parseBrief({...brief, visuals: [...brief.visuals, ...brief.visuals]}), /IDs.*duplicados/);
});

test('manifesto gera uma submissão idêntica e detecta alterações dos insumos', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'material-academico-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  mkdirSync(join(root, 'assets'));
  for (const [path, content] of Object.entries({
    'prompt.md': 'Um prompt',
    'script.md': 'Um roteiro',
    'brief.json': JSON.stringify(brief),
    'delivery.json': JSON.stringify({url: 'https://example.org/pacote.zip'}),
    'assets/narracao.wav': 'fixture de hash',
    'assets/referencia-visual.pdf': 'fixture de hash',
    'assets/figura.png': 'fixture de hash',
  })) {
    writeFileSync(join(root, path), content);
  }
  const material = collectMaterials(root);
  assert.deepEqual(collectMaterials(root), material);
  assert.match(material.submission, /Um prompt[\s\S]*Um roteiro[\s\S]*Primeiro trecho/);
  assert.match(material.submission, /https:\/\/example.org\/pacote\.zip/);
  writeFileSync(join(root, 'lock.json'), material.lockText);
  writeFileSync(join(root, 'assets/narracao.wav'), 'arquivo alterado');
  assert.throws(() => checkMaterials(root), /divergem do manifesto/);
});

test('verificação rejeita narração fora de 120 s', () => {
  const audio = {codec_type: 'audio', codec_name: 'pcm_s16le', duration: '120', sample_rate: '48000'};
  const format = {duration: '120', format_name: 'wav'};
  assert.doesNotThrow(() => verifyAudio({streams: [audio], format}));
  assert.throws(() => verifyAudio({streams: [{...audio, duration: '119.9'}], format}), /120 s/);
});

test('verificação rejeita saída sem AAC, com FPS incorreto ou quadro ausente', () => {
  const video = {
    codec_type: 'video', codec_name: 'h264', width: 1920, height: 1080, duration: '120',
    nb_read_frames: '3600', avg_frame_rate: '30/1', r_frame_rate: '30/1',
  };
  const audio = {codec_type: 'audio', codec_name: 'aac', duration: '120'};
  const format = {duration: '120', format_name: 'mov,mp4'};
  assert.doesNotThrow(() => verifyVideo({streams: [video, audio], format}));
  assert.throws(() => verifyVideo({streams: [video], format}), /faixa AAC/);
  assert.throws(() => verifyVideo({streams: [{...video, avg_frame_rate: '24/1'}, audio], format}), /30 FPS/);
  assert.throws(() => verifyVideo({streams: [{...video, nb_read_frames: '3599'}, audio], format}), /3600 quadros/);
});
