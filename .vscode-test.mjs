import { defineConfig } from '@vscode/test-cli';

const TEST_TIMEOUT_MS = 20000;

export default defineConfig({
    files: 'out/test/core/extension.test.js',
    mocha: { timeout: TEST_TIMEOUT_MS }
});
