import { cpSync } from 'node:fs';

const SOURCE = 'src/test/fixtures';
const TARGET = 'out/test/fixtures';

cpSync(SOURCE, TARGET, { recursive: true });
