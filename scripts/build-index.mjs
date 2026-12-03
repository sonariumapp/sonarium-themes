import { readFile, writeFile } from 'node:fs/promises';

import { REGISTRIES, listThemeFiles } from './config.mjs';

const parseThemeFile = async (registry, file) => {
  const filePath = `${registry.themesDir}/${file}`;
  const theme = JSON.parse(await readFile(filePath, 'utf8'));
  return {
    id: file.replace(/\.json$/, ''),
    name: theme.name,
    description: theme.description,
    author: theme.author,
    tags: theme.tags,
    palette: theme.palette,
    path: filePath,
  };
};

const buildIndex = async (registry) => {
  const files = await listThemeFiles(registry);
  const entries = await Promise.all(files.map((file) => parseThemeFile(registry, file)));

  const index = { version: registry.version, themes: entries };
  await writeFile(registry.indexFile, JSON.stringify(index, null, 2) + '\n');
  console.log(`Wrote ${registry.indexFile} with ${entries.length} themes`);
};

for (const registry of REGISTRIES) await buildIndex(registry);
