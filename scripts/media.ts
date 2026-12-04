import {execFileSync, spawnSync} from 'node:child_process';
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {COMPOSITION, VIDEO} from '../src/study.ts';
import type {VideoProps} from '../src/study.ts';

type Stream = {
  codec_type: string;
  codec_name: string;
  duration?: string;
  width?: number;
  height?: number;
  avg_frame_rate?: string;
  r_frame_rate?: string;
  nb_read_frames?: string;
  sample_rate?: string;
};
type MediaInfo = {streams: Stream[]; format: {duration: string; format_name: string}};

export function probe(file: string, countFrames = false): MediaInfo {
  return JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', ...(countFrames ? ['-count_frames'] : []), '-show_streams',
    '-show_format', '-of', 'json', '-i', file,
  ], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit']}));
}

export function verifyAudio(media: MediaInfo) {
  const [audio] = media.streams;
  if (media.streams.length !== 1 || audio.codec_type !== 'audio' || audio.codec_name !== 'pcm_s16le' ||
      audio.sample_rate !== '48000' || media.format.format_name !== 'wav' ||
      !within(Number(audio.duration), VIDEO.durationInFrames / VIDEO.fps, 0.001)) {
    throw new Error('A narração compartilhada deve ser WAV PCM 16-bit, 48 kHz, com 120 s');
  }
}

function within(actual: number, expected: number, tolerance: number) {
  return Math.abs(actual - expected) <= tolerance;
}

export function verifyVideo(media: MediaInfo, frames: number = VIDEO.durationInFrames) {
  const video = media.streams.find(({codec_type}) => codec_type === 'video');
  const audio = media.streams.find(({codec_type}) => codec_type === 'audio');
  const seconds = frames / VIDEO.fps;
  if (!media.format.format_name.split(',').includes('mp4') || media.streams.length !== 2 ||
      !video || video.codec_name !== 'h264' || video.width !== VIDEO.width || video.height !== VIDEO.height ||
      video.avg_frame_rate !== `${VIDEO.fps}/1` || video.r_frame_rate !== `${VIDEO.fps}/1` ||
      Number(video.nb_read_frames) !== frames || !within(Number(video.duration), seconds, 0.001) ||
      !audio || audio.codec_name !== 'aac' || !within(Number(audio.duration), seconds, 1 / VIDEO.fps) ||
      !within(Number(media.format.duration), seconds, 1 / VIDEO.fps)) {
    throw new Error(`MP4 inválido: esperado H.264 1920×1080 a 30 FPS, ${frames} quadros, com faixa AAC`);
  }
}

export function renderVideo(props: VideoProps, assets: string, output: string, frames?: string) {
  const temporary = mkdtempSync(join(tmpdir(), 'video-academico-'));
  try {
    const input = join(temporary, 'props.json');
    writeFileSync(input, JSON.stringify(props));
    const browser = process.env.REMOTION_BROWSER_EXECUTABLE;
    const result = spawnSync(process.execPath, [
      'node_modules/@remotion/cli/remotion-cli.js', 'render', 'src/index.ts', COMPOSITION, output,
      '--public-dir=' + assets, '--props=' + input, '--codec=h264', '--audio-codec=aac',
      '--pixel-format=yuv420p', '--concurrency=2', '--log=error',
      ...(browser ? ['--browser-executable=' + browser] : []),
      ...(frames ? ['--frames=' + frames] : []),
    ], {stdio: 'inherit'});
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`Remotion encerrou com ${result.signal ?? result.status}`);
  } finally {
    rmSync(temporary, {recursive: true, force: true});
  }
}
