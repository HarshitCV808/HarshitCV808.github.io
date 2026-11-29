// Records every porter line with the macOS `say` voice, as small mono AAC files in
// public/voice/. The radio sound (lower, slower, filtered, static, echo) is added live
// in src/lost/sound.js. Run on a Mac: node scripts/voice.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { allSpoken, voiceKey } from '../src/lost/script.js';

const VOICE = process.env.VOICE || 'Daniel';
const out = new URL('../public/voice/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const tmp = join(tmpdir(), 'room404-voice.aiff');
const lines = allSpoken();
for (const line of lines) {
  const file = join(out, `${voiceKey(line)}.m4a`);
  if (existsSync(file) && !process.argv.includes('--force')) continue;
  execFileSync('say', ['-v', VOICE, '-r', '150', '-o', tmp, line.replace(/…/g, '... ')]);
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '40000', '-c', '1', tmp, file]);
}
rmSync(tmp, { force: true });
// Drop recordings of lines that no longer exist.
const keep = new Set(lines.map((l) => `${voiceKey(l)}.m4a`));
for (const f of readdirSync(out)) if (f.endsWith('.m4a') && !keep.has(f)) rmSync(join(out, f));
console.log(`${lines.length} lines in public/voice/`);
