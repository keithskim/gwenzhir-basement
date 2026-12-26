import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

export const packageRoot = join(here, '../..');
export const repoRoot = join(packageRoot, '../..');
export const pagesPrefix = '/gwenzhir-basement';
export const appPath = `${pagesPrefix}/packages/basement-ui`;
