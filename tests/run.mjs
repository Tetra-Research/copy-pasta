#!/usr/bin/env node
// Eval runner for copy-pasta.
//
//   node tests/run.mjs            run all targets, compare against tests/expected/
//   node tests/run.mjs --update   regenerate expected/ from current dispatch output
//   node tests/run.mjs --show     print actual output for every target (no compare)
//   node tests/run.mjs <target>   run only the named target
//
// Each target is run twice: once normally, once with --unicode-bold (when the
// target writes a plain flavor). Output is captured via dispatch.sh --dry-run.

import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, '..');
const dispatch = join(repoRoot, 'scripts', 'dispatch.sh');
const targetsDir = join(repoRoot, 'targets');
const fixture = readFileSync(join(__dirname, 'fixtures', 'sample.md'), 'utf8');
const expectedDir = join(__dirname, 'expected');
mkdirSync(expectedDir, { recursive: true });

const args = process.argv.slice(2);
const update = args.includes('--update');
const show = args.includes('--show');
const only = args.find(a => !a.startsWith('--'));

const allTargets = readdirSync(targetsDir)
  .filter(f => f.endsWith('.md') && f !== '_index.md')
  .map(f => f.replace(/\.md$/, ''))
  .sort();

const targets = only ? allTargets.filter(t => t === only) : allTargets;
if (targets.length === 0) {
  console.error(`no matching target. available: ${allTargets.join(', ')}`);
  process.exit(1);
}

function run(target, extraFlags = []) {
  return execFileSync(dispatch, [target, '--dry-run', ...extraFlags], {
    input: fixture,
    encoding: 'utf8',
  });
}

function flavorsFor(target) {
  const recipe = readFileSync(join(targetsDir, `${target}.md`), 'utf8');
  const m = recipe.match(/```json\n([\s\S]*?)\n```/);
  if (!m) return [];
  try {
    return JSON.parse(m[1]).flavors || [];
  } catch { return []; }
}

let pass = 0, fail = 0;
const failures = [];

for (const target of targets) {
  const flavors = flavorsFor(target);
  const variants = [{ name: target, flags: [] }];
  if (flavors.includes('plain')) {
    variants.push({ name: `${target}.unicode-bold`, flags: ['--unicode-bold'] });
  }

  for (const v of variants) {
    let actual;
    try {
      actual = run(target, v.flags);
    } catch (e) {
      console.log(`✗ ${v.name}  (dispatcher error: ${e.message.split('\n')[0]})`);
      fail++;
      failures.push(v.name);
      continue;
    }

    const expectedFile = join(expectedDir, `${v.name}.txt`);

    if (show) {
      console.log(`\n━━━ ${v.name} ━━━`);
      console.log(actual);
      continue;
    }

    if (update) {
      writeFileSync(expectedFile, actual);
      console.log(`✎ ${v.name}  (wrote ${expectedFile.replace(repoRoot + '/', '')})`);
      continue;
    }

    if (!existsSync(expectedFile)) {
      console.log(`? ${v.name}  (no expected file — run with --update)`);
      fail++;
      failures.push(v.name);
      continue;
    }

    const expected = readFileSync(expectedFile, 'utf8');
    if (expected === actual) {
      console.log(`✓ ${v.name}`);
      pass++;
    } else {
      console.log(`✗ ${v.name}  (output differs from expected)`);
      console.log('  --- expected');
      console.log(expected.split('\n').slice(0, 8).map(l => '    ' + l).join('\n'));
      console.log('  --- actual');
      console.log(actual.split('\n').slice(0, 8).map(l => '    ' + l).join('\n'));
      fail++;
      failures.push(v.name);
    }
  }
}

if (!show && !update) {
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail > 0) process.exit(1);
}
