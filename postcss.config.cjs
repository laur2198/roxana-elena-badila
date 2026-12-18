/**
 * PostCSS: Tailwind 3.4 + autoprefixer rulează DOAR pe fișierele din src/styles/site/
 * (sistemul nou de stiluri al redesign-ului, docs/redesign-port-decizii.md).
 *
 * De ce limitat: config-ul PostCSS e global în Vite. Fără limită, autoprefixer ar rescrie
 * CSS-ul paginilor existente (src/styles/*.css), iar Tailwind ar interpreta `@layer` din
 * tokens.css. Paginile vechi trebuie să rămână byte cu byte la fel până își schimbă layout-ul.
 * Se simplifică la final, când CSS-ul vechi dispare (etapa de curățenie).
 */
const path = require('node:path');
const postcss = require('postcss');
const tailwindcss = require('tailwindcss');
const autoprefixer = require('autoprefixer');

const SCOPE = path.join(__dirname, 'src', 'styles', 'site') + path.sep;
const inner = postcss([tailwindcss(path.join(__dirname, 'tailwind.config.cjs')), autoprefixer()]);

/** @type {import('postcss').PluginCreator<void>} */
const siteOnly = () => ({
  postcssPlugin: 'site-styles-only',
  async Once(root, { result }) {
    const file = root.source?.input?.file ?? '';
    if (!file.startsWith(SCOPE)) return;
    const out = await inner.process(root.clone(), { from: file });
    root.removeAll();
    root.append(out.root.nodes);
    // Dependențele raportate de Tailwind (fișierele din `content`), pentru watch în dev.
    result.messages.push(...out.messages);
  },
});
siteOnly.postcss = true;

module.exports = { plugins: [siteOnly()] };
