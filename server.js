'use strict';

const { build, context } = require('esbuild');
const fs = require('node:fs/promises');
const path = require('node:path');
const output = path.join(__dirname, 'build');
const config = {
  absWorkingDir: __dirname,
  entryPoints: { app: './src/index.js' },
  bundle: true,
  outdir: output,
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
  loader: { '.js': 'jsx', '.png': 'file', '.jpg': 'file', '.svg': 'file',
    '.ttf': 'file', '.eot': 'file', '.woff': 'file' },
  alias: { styles: path.join(__dirname, 'src/styles') },
  plugins: [{
    name: 'stylus',
    setup(api) {
      api.onLoad({ filter: /\.styl$/ }, async ({ path: file }) => ({
        contents: require('stylus')(await fs.readFile(file, 'utf8')).set('filename', file).render(),
        loader: 'css',
        resolveDir: path.dirname(file),
      }));
    },
  }],
};

async function run() {
  await fs.mkdir(output, { recursive: true });
  const html = await fs.readFile(path.join(__dirname, 'src/index.html'), 'utf8');
  await fs.writeFile(path.join(output, 'index.html'), html);
  await fs.copyFile(path.join(__dirname, 'src/favicon.ico'), path.join(output, 'favicon.ico'));
  if (process.argv.includes('--build')) return build(config);
  const ctx = await context(config);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: output, host: '127.0.0.1', port: 8080 });
  console.log('http://127.0.0.1:' + port);
}

run().catch(error => { console.error(error); process.exitCode = 1; });
