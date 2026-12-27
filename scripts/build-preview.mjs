/** Builds the whole site into one self-contained HTML file (preview/index.html) that can be shared or opened offline. */
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const out = path.resolve('preview');
const result = await build({
  configFile: false, mode: 'single', logLevel: 'warn', plugins: [react()],
  build: { write: false, assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false, rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } } },
});
const files = (Array.isArray(result) ? result[0] : result).output;
const text = (ext) => files.filter((f) => f.fileName.endsWith(ext)).map((f) => f.code ?? String(f.source)).join('\n');
let js = text('.js');
for (const dir of ['shop', 'brand']) for (const f of fs.readdirSync(`public/${dir}`).filter((n) => n.endsWith('.webp'))) {
  js = js.replaceAll(`"/${dir}/${f}"`, `"data:image/webp;base64,${fs.readFileSync(`public/${dir}/${f}`).toString('base64')}"`);
}
// In the preview the data URI is already absolute.
js = js.replaceAll('</script', '<\\/script');
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Coco Crumb Cafe</title>
<meta name="claude:search" content="Website for a canned dessert cafe. Visitors dig into a see-through dessert can layer by layer, browse the menu, find a can with a short quiz, and send an order on WhatsApp. Night sky with fairy lights, pink cloud sign and hanging flowers." />
<style>${text('.css')}</style></head><body><div id="root"></div><script>${js}</script></body></html>`;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log(`preview/index.html ${(html.length / 1e6).toFixed(2)} MB`);
