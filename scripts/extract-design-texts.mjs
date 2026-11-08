// One-off helper: pulls the exact UA/EN texts out of design/design-final.dc.html
// so the seed is word-for-word identical to the approved design.
import { readFileSync, writeFileSync } from 'fs';
const html = readFileSync('design/design-final.dc.html', 'utf8');
const start = html.indexOf('const T = {');
const end = html.indexOf('const lang = this.state.lang;');
const block = html.slice(start, end).trim();
const L = (arr) => arr; // design wraps lists as [{text}], we keep plain strings
const T = new Function('L', block + '\nreturn T;')(L);
writeFileSync('lib/design-texts.json', JSON.stringify(T, null, 2) + '\n');
console.log('UA keys:', Object.keys(T.ua).length, 'EN keys:', Object.keys(T.en).length);
