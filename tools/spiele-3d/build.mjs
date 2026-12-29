import { build } from 'esbuild'; const [, , i, o] = process.argv;
await build({ entryPoints: [i], outfile: o, bundle: true, minify: true, format: 'iife', target: 'es2021', legalComments: 'none' });
