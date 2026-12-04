import {createHash} from 'node:crypto';
import {lstatSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {AUDIO, parseBrief, VISUAL_REFERENCE} from '../src/study.ts';
import {probe, verifyAudio} from './media.ts';

export const MATERIALS = 'study/materials';

export function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function digest(content: string | Buffer) {
  return createHash('sha256').update(content).digest('hex');
}

function readMaterial(root: string, path: string) {
  const file = join(root, path);
  if (!lstatSync(file).isFile()) throw new Error(`Arquivo regular esperado: ${file}`);
  const content = readFileSync(file);
  if (content.length === 0) throw new Error(`Arquivo vazio: ${file}`);
  return content;
}

export function collectMaterials(root: string) {
  const fields = ['prompt.md', 'script.md', 'brief.json', 'delivery.json'];
  const inputs = new Map(fields.map((path) => [path, readMaterial(root, path)]));
  const briefText = inputs.get('brief.json')!.toString('utf8');
  const brief = parseBrief(JSON.parse(briefText));
  if (brief.visuals.length === 0) throw new Error('O pacote do estudo deve conter ao menos um recurso visual');
  if (!brief.cues.some(({caption}) => caption.trim())) throw new Error('A transcrição temporizada está vazia');
  const delivery = JSON.parse(inputs.get('delivery.json')!.toString('utf8'));
  if (!delivery || typeof delivery.url !== 'string' || new URL(delivery.url).protocol !== 'https:') {
    throw new Error('delivery.json deve conter a URL HTTPS do pacote comum');
  }

  for (const file of [AUDIO, VISUAL_REFERENCE, ...brief.visuals.map(({file}) => file)]) {
    const path = 'assets/' + file;
    inputs.set(path, readMaterial(root, path));
  }
  const files = Object.fromEntries([...inputs].map(([path, bytes]) => [path, digest(bytes)]));
  const lock = {schema: 1, files};
  const lockText = JSON.stringify(lock, null, 2) + '\n';
  return {
    brief, lockText, packageId: digest(lockText),
    submission: [
      inputs.get('prompt.md')!.toString('utf8').trimEnd(),
      `Pacote comum (mesmo arquivo para as duas ferramentas): ${delivery.url}`,
      `ID SHA-256 do manifesto: ${digest(lockText)}`,
      'Manifesto SHA-256 dos arquivos:\n' + lockText.trimEnd(),
      'Roteiro:\n' + inputs.get('script.md')!.toString('utf8').trimEnd(),
      'Transcrição com marcações de quadro e catálogo visual:\n' + briefText.trimEnd(),
    ].join('\n\n') + '\n',
  };
}

export function checkMaterials(root: string) {
  const materials = collectMaterials(root);
  if (readFileSync(join(root, 'lock.json'), 'utf8') !== materials.lockText) {
    throw new Error('Os insumos divergem do manifesto congelado');
  }
  verifyAudio(probe(join(root, 'assets', AUDIO)));
  return materials;
}

if (import.meta.main) {
  const operation = process.argv[2];
  try {
    switch (operation) {
      case 'freeze': {
        const materials = collectMaterials(MATERIALS);
        verifyAudio(probe(join(MATERIALS, 'assets', AUDIO)));
        writeFileSync(join(MATERIALS, 'lock.json'), materials.lockText, {flag: 'wx'});
        console.log(`Manifesto congelado: ${materials.packageId}`);
        break;
      }
      case 'verify':
        console.log(`Manifesto válido: ${checkMaterials(MATERIALS).packageId}`);
        break;
      case 'submission': {
        const materials = checkMaterials(MATERIALS);
        mkdirSync('out', {recursive: true});
        writeFileSync('out/submission.txt', materials.submission);
        console.log(`out/submission.txt gerado para ${materials.packageId}`);
        break;
      }
      default:
        throw new Error('Uso: materials.ts freeze|verify|submission');
    }
  } catch (error) {
    process.exitCode = 1;
    console.error(error instanceof Error ? error.message : error);
  }
}
