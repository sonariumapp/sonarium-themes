import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const COMMUNITY_INDEX =
  'https://raw.githubusercontent.com/sonariumapp/sonarium-community-themes/main/community-themes.json';
const args = process.argv.slice(2);
const only = args.find((arg) => arg.startsWith('--id='))?.split('=')[1];
const force = args.includes('--force');
const dir = 'v2/themes';

const index = await fetch(COMMUNITY_INDEX, { signal: AbortSignal.timeout(20000) })
  .then((response) => {
    if (!response.ok) throw new Error(`community index: HTTP ${response.status}`);
    return response.json();
  });

const selected = (index.themes ?? []).filter((theme) => !only || theme.id === only);
if (selected.length === 0) {
  console.error(only ? `theme "${only}" not found` : 'community index is empty');
  process.exit(1);
}

let imported = 0;
for (const theme of selected) {
  const target = join(dir, `${theme.id}.json`);
  if (existsSync(target) && !force) {
    console.log(`${theme.id}: already in the curated registry (use --force to replace)`);
    continue;
  }
  const body = await fetch(theme.path, { signal: AbortSignal.timeout(20000) }).then(
    (response) => {
      if (!response.ok) throw new Error(`${theme.id}: HTTP ${response.status}`);
      return response.text();
    },
  );
  const parsed = JSON.parse(body);
  if (parsed.name !== theme.name || parsed.author !== theme.author) {
    throw new Error(`${theme.id}: index metadata does not match the theme file`);
  }
  writeFileSync(target, JSON.stringify(parsed, null, 2) + '\n');
  imported += 1;
  console.log(`${theme.id}: imported`);
}

if (imported === 0) {
  process.exit(0);
}

execFileSync('npm', ['run', 'build-index'], { stdio: 'inherit' });
execFileSync('npm', ['run', 'validate'], { stdio: 'inherit' });
