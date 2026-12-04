/* ============================================================
   Build en / ja / ko static pages from index.html + its I18N dictionary.

   index.html is the ONLY source of Chinese copy and of the four-language
   dictionary. Every generated page is a complete, standalone translation:
   it reads correctly with JavaScript off and has its own URL for sharing.

   Run:  node scripts/build-i18n.mjs
   Then: node scripts/verify-i18n.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://dujeongil-galaxy.github.io/one-crab-note/';
const LANGS = ['en', 'ja', 'ko'];
const HTML_LANG = { zh: 'zh-Hans', en: 'en', ja: 'ja', ko: 'ko' };
const OG_LOCALE = { en: 'en_US', ja: 'ja_JP', ko: 'ko_KR' };
const ATTR_TARGETS = new Set(['alt']);
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const source = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const dictMatch = source.match(/const I18N = (\{[\s\S]*?\n\});/);
if (!dictMatch) throw new Error('index.html: cannot locate the I18N dictionary');

const sandbox = {};
vm.runInNewContext('const I18N = ' + dictMatch[1] + '; globalThis.__DICT = I18N;', sandbox);
const I18N = sandbox.__DICT;
if (!I18N) throw new Error('index.html: I18N dictionary failed to evaluate');

const missing = new Set();

function lookup(dict, key) {
  if (!Object.prototype.hasOwnProperty.call(dict, key)) {
    missing.add(key);
    return null;
  }
  return dict[key];
}

/* --- translate the innerHTML of every [data-i18n] element --- */
function translateNodes(html, dict) {
  return html.replace(
    /<([a-zA-Z0-9]+)\b([^>]*\bdata-i18n="([^"]+)"[^>]*)>([\s\S]*?)<\/\1>/g,
    (match, tag, attrs, key) => {
      const value = lookup(dict, key);
      return value === null ? match : '<' + tag + attrs + '>' + value + '</' + tag + '>';
    }
  );
}

/* --- translate pointed-at attributes (alt, ...) --- */
function translateAttrs(html, dict) {
  return html.replace(/<([a-zA-Z0-9]+)\b([^>]*)>/g, (match, tag, attrs) => {
    let out = attrs;
    for (const m of attrs.matchAll(/data-i18n-([a-z-]+)="([^"]+)"/g)) {
      const target = m[1];
      if (!ATTR_TARGETS.has(target)) continue;
      const value = lookup(dict, m[2]);
      if (value === null) continue;
      const re = new RegExp('(^|\\s)' + esc(target) + '="[^"]*"');
      const replacement = target + '="' + escAttr(value) + '"';
      out = re.test(out) ? out.replace(re, (_mm, lead) => lead + replacement) : out + ' ' + replacement;
    }
    return '<' + tag + out + '>';
  });
}

/* --- language switcher: static links, current language marked --- */
function rewriteLangLinks(html, lang, generated) {
  return html.replace(/<a\s+data-lang-link="([a-z]+)"[^>]*>([^<]*)<\/a>/g, (_m, code, label) => {
    /* the source page sits at the site root; generated pages sit one level down */
    const href = generated
      ? (code === 'zh' ? '../' : '../' + code + '/')
      : (code === 'zh' ? './' : './' + code + '/');
    const current = code === lang ? ' class="on" aria-current="page"' : '';
    return '<a data-lang-link="' + code + '" href="' + href + '" lang="' + code + '"' + current + '>' + label + '</a>';
  });
}

for (const lang of LANGS) {
  const dict = I18N[lang];
  if (!dict || !dict._ld || !dict._title || !dict._desc || !dict._og) throw new Error('missing dictionary meta for ' + lang);
  const pageUrl = SITE + lang + '/';
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: dict._ld.headline,
    description: dict._ld.description,
    inLanguage: dict._ld.inLanguage,
    url: dict._ld.url,
    keywords: dict._ld.keywords,
    mainEntityOfPage: { '@type': 'WebPage', '@id': dict._ld.url }
  };

  let out = translateNodes(source, dict);
  out = translateAttrs(out, dict);
  out = rewriteLangLinks(out, lang, true);

  out = out.replace(/<html lang="[^"]*">/, '<html lang="' + HTML_LANG[lang] + '">');
  out = out.replace(/<body data-lang="[^"]*">/, '<body data-lang="' + lang + '">');
  out = out.replace(/(<title>)[^<]*(<\/title>)/, '$1' + escAttr(dict._title) + '$2');
  out = out.replace(/(<meta name="description" content=")[^"]*(")/, '$1' + escAttr(dict._desc) + '$2');
  out = out.replace(/(<meta property="og:title" content=")[^"]*(")/, '$1' + escAttr(dict._og) + '$2');
  out = out.replace(/(<meta name="twitter:title" content=")[^"]*(")/, '$1' + escAttr(dict._og) + '$2');
  out = out.replace(/(<meta property="og:description" content=")[^"]*(")/, '$1' + escAttr(dict._desc) + '$2');
  out = out.replace(/(<meta name="twitter:description" content=")[^"]*(")/, '$1' + escAttr(dict._desc) + '$2');
  out = out.replace(/(<meta property="og:locale" content=")[^"]*(")/, '$1' + OG_LOCALE[lang] + '$2');
  out = out.replace(/(<link rel="canonical" href=")[^"]*(")/, '$1' + pageUrl + '$2');
  out = out.replace(/(<meta property="og:url" content=")[^"]*(")/, '$1' + pageUrl + '$2');
  out = out.replace(/(<script type="application\/ld\+json" data-site-ld>\s*)[\s\S]*?(<\/script>)/,
    (_m, lead, tail) => lead + JSON.stringify(ld) + '\n' + tail);

  /* the inline runtime must initialise in this page's language, not Chinese */
  out = out.replace("applyLang('zh')", "applyLang('" + lang + "')");

  /* generated pages live one directory deeper */
  out = out.replace(/\b(src|href)="(assets\/|favicon\.svg)/g, '$1="../$2');
  out = out.replace(/\bsrcset="(assets\/)/g, 'srcset="../$1');

  out = out.replace('<!DOCTYPE html>',
    '<!DOCTYPE html>\n<!-- Generated by scripts/build-i18n.mjs from index.html. Do not edit by hand. -->');

  const dir = path.join(ROOT, lang);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), out, 'utf8');
  console.log(lang + '/index.html  ' + Buffer.byteLength(out) + ' bytes  ' + Object.keys(dict).filter(k => !k.startsWith('_')).length + ' keys');
}

if (missing.size) {
  console.error('MISSING KEYS: ' + [...missing].join(', '));
  process.exit(1);
}
console.log('build done.');
