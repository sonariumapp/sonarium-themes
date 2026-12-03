import { readFile } from 'node:fs/promises';

import { compileSchema } from 'json-schema-library';

import { REGISTRIES, listThemeFiles } from './config.mjs';

const formatError = (file, error) =>
  `${file}: ${error.message} (at ${error.data?.pointer ?? '/'})`;

const indexSchemaDocument = JSON.parse(await readFile('schema/themes.schema.json', 'utf8'));
const indexSchema = compileSchema(indexSchemaDocument);
const themeIdSchema = compileSchema(indexSchemaDocument.$defs.theme.properties.id);

const validateRegistry = async (registry) => {
  const index = JSON.parse(await readFile(registry.indexFile, 'utf8'));
  const themeFileSchema = compileSchema(
    JSON.parse(await readFile(registry.themeFileSchemaFile, 'utf8')),
  );
  const files = await listThemeFiles(registry);

  const indexErrors = indexSchema
    .validate(index)
    .errors.map((error) => formatError(registry.indexFile, error));

  const fileErrors = await Promise.all(
    files.map(async (file) => {
      const filePath = `${registry.themesDir}/${file}`;
      const theme = JSON.parse(await readFile(filePath, 'utf8'));
      return [
        ...themeIdSchema
          .validate(file.replace(/\.json$/, ''))
          .errors.map((error) => `${filePath}: the filename becomes the theme id. ${error.message}`),
        ...themeFileSchema.validate(theme).errors.map((error) => formatError(filePath, error)),
      ];
    }),
  );

  return [...indexErrors, ...fileErrors.flat()];
};

const errors = (await Promise.all(REGISTRIES.map(validateRegistry))).flat();

if (errors.length) {
  console.error('Validation failed:\n');
  errors.forEach((error) => console.error(`  - ${error}`));
  console.error();
  process.exit(1);
}

console.log('All checks passed.');
