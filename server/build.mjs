import * as esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['src/app.ts'],
  bundle: true,
  platform: 'node',
  target: 'node20',
  outfile: 'dist/index.js',
  format: 'cjs', // Compiles to CommonJS, which Vercel loves
  packages: 'external', // Keeps node_modules external
});
console.log('Server bundled successfully for Vercel!');
