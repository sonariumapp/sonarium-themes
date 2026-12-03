import { readdir } from 'node:fs/promises';

// sonarium-themes ships only the v2 registry: the android app reads v2/themes.json
export const V2_REGISTRY = {
  version: 2,
  themesDir: 'v2/themes',
  indexFile: 'v2/themes.json',
  themeFileSchemaFile: 'schema/v2/theme-file.schema.json',
};

export const REGISTRIES = [V2_REGISTRY];

export const listThemeFiles = async (registry) => {
  const files = await readdir(registry.themesDir);
  return files.filter((file) => file.endsWith('.json')).sort();
};
