const test = require('node:test');
const assert = require('node:assert/strict');
const { build } = require('esbuild');

test('the test environment configuration is immutable', async () => {
  const bundle = await build({ entryPoints: ['src/config/test.js'], format: 'esm', bundle: true, write: false });
  const { default: config } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
  assert.equal(config.appEnv, 'test');
  assert.equal(Object.isFrozen(config), true);
});
