import { build } from 'esbuild';
await build({
  entryPoints: ['src/main.jsx'],
  bundle: true, minify: true, format: 'iife', target: 'es2019',
  loader: { '.jsx': 'jsx' }, jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: '../../assets/react-bits.js'
});
console.log('built');
