export const VIDEO = {width: 1920, height: 1080, fps: 30, durationInFrames: 3600} as const;
export const COMPOSITION = 'VideoAcademico';
export const AUDIO = 'narracao.wav';
export const VISUAL_REFERENCE = 'referencia-visual.pdf';

export const TOOLS = ['chatgpt-free', 'claude-free'] as const;
export const RUNS = ['01', '02', '03'] as const;
export const LAYOUTS = ['texto', 'lateral', 'destaque'] as const;
export const MOTIONS = ['corte', 'fade', 'deslize'] as const;
type Layout = typeof LAYOUTS[number];
type Motion = typeof MOTIONS[number];

type Interval = {startFrame: number; endFrame: number};
type Visual = {id: string; file: string; alt: string; credit: string};
type Cue = Interval & {title: string; caption: string; visualId: string | null};
export type Brief = {visuals: Visual[]; cues: Cue[]};
type Scene = Interval & {
  title: string;
  body: string;
  visualId: string | null;
  layout: Layout;
  motion: Motion;
};
export type Plan = {scenes: Scene[]};
export type VideoProps = {brief: Brief; plan: Plan; audio: string | null};

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function object(value: unknown, keys: string[], label: string): Record<string, unknown> {
  assert(value && typeof value === 'object' && !Array.isArray(value), `${label}: objeto esperado`);
  const record = value as Record<string, unknown>;
  assert(
    Object.keys(record).length === keys.length && keys.every((key) => Object.hasOwn(record, key)),
    `${label}: campos esperados: ${keys.join(', ')}`,
  );
  return record;
}

function string(value: unknown, max: number, label: string, optional = false): string {
  assert(
    typeof value === 'string' && value.length <= max && (optional || value.trim().length > 0),
    `${label}: texto de até ${max} caracteres`,
  );
  return value;
}

function choice<T>(value: unknown, options: readonly T[], label: string): T {
  const match = options.find((option) => option === value);
  assert(match !== undefined, `${label}: escolha ${options.join(', ')}`);
  return match;
}

function visualId(value: unknown, visuals: Visual[], label: string): string | null {
  if (value === null) return null;
  assert(typeof value === 'string' && visuals.some((visual) => visual.id === value), `${label}: visual desconhecido`);
  return value;
}

function timeline<T extends Interval>(values: unknown, parse: (value: unknown, label: string) => T, label: string): T[] {
  assert(Array.isArray(values) && values.length > 0, `${label}: lista não vazia esperada`);
  const result = values.map((value, index) => parse(value, `${label}[${index}]`));
  let next = 0;
  for (const {startFrame, endFrame} of result) {
    assert(
      Number.isInteger(startFrame) && Number.isInteger(endFrame) &&
        startFrame === next && endFrame > startFrame && endFrame <= VIDEO.durationInFrames,
      `${label}: intervalo inválido; próximo quadro esperado: ${next}`,
    );
    next = endFrame;
  }
  assert(next === VIDEO.durationInFrames, `${label}: deve terminar no quadro exclusivo ${VIDEO.durationInFrames}`);
  return result;
}

export function parseBrief(value: unknown): Brief {
  const raw = object(value, ['visuals', 'cues'], 'brief');
  assert(Array.isArray(raw.visuals), 'visuals: lista esperada');
  const visuals = raw.visuals.map((value, index) => {
    const label = `visuals[${index}]`;
    const item = object(value, ['id', 'file', 'alt', 'credit'], label);
    const id = string(item.id, 50, `${label}.id`);
    const file = string(item.file, 100, `${label}.file`);
    assert(/^[a-z0-9][a-z0-9-]*$/.test(id), `${label}: ID inválido`);
    assert(/^[a-z0-9][a-z0-9_-]*\.(png|jpe?g)$/.test(file), `${label}: nome PNG ou JPEG local esperado`);
    return {id, file, alt: string(item.alt, 180, `${label}.alt`), credit: string(item.credit, 180, `${label}.credit`)};
  });
  assert(new Set(visuals.map(({id}) => id)).size === visuals.length, 'IDs de visuais duplicados');
  assert(new Set(visuals.map(({file}) => file)).size === visuals.length, 'Arquivos de visuais duplicados');
  const cues = timeline(raw.cues, (value, label) => {
    const item = object(value, ['startFrame', 'endFrame', 'title', 'caption', 'visualId'], label);
    return {
      startFrame: item.startFrame as number,
      endFrame: item.endFrame as number,
      title: string(item.title, 90, `${label}.title`),
      caption: string(item.caption, 160, `${label}.caption`, true),
      visualId: visualId(item.visualId, visuals, label),
    };
  }, 'cues');
  return {visuals, cues};
}

export function parsePlan(value: unknown, brief: Brief): Plan {
  const raw = object(value, ['scenes'], 'plano');
  const scenes = timeline(raw.scenes, (value, label) => {
    const item = object(value, ['startFrame', 'endFrame', 'title', 'body', 'visualId', 'layout', 'motion'], label);
    const layout = choice(item.layout, LAYOUTS, `${label}.layout`);
    const visual = visualId(item.visualId, brief.visuals, label);
    assert((layout === 'texto') === (visual === null), `${label}: layout texto requer visualId null e os demais requerem um visual`);
    return {
      startFrame: item.startFrame as number,
      endFrame: item.endFrame as number,
      title: string(item.title, 90, `${label}.title`),
      body: string(item.body, 180, `${label}.body`, true),
      visualId: visual,
      layout,
      motion: choice(item.motion, MOTIONS, `${label}.motion`),
    };
  }, 'scenes');
  return {scenes};
}

export function baseline(brief: Brief): Plan {
  return {
    scenes: brief.cues.map(({startFrame, endFrame, title, visualId}) => ({
      startFrame, endFrame, title, visualId,
      body: '',
      layout: visualId === null ? 'texto' : 'lateral',
      motion: 'corte',
    })),
  };
}
