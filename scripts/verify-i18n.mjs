/* ============================================================
   Verify the four-language static site: dictionary parity, generated
   pages, SEO metadata, assets, interactive hooks, sitemap and robots.

   The last section deliberately injects faults into in-memory copies
   of every artifact; each injection MUST be detected. If any is not,
   the script exits non-zero — a silently blind assertion is a bug.

   Run: node scripts/verify-i18n.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://dujeongil-galaxy.github.io/crab-pain/';
const LANGS = ['en', 'ja', 'ko'];
const ALL = ['zh', ...LANGS];
const HTML_LANG = { zh: 'zh-Hans', en: 'en', ja: 'ja', ko: 'ko' };
const OG_LOCALE = { zh: 'zh_CN', en: 'en_US', ja: 'ja_JP', ko: 'ko_KR' };
const KEYWORDS = {
  zh: '螃蟹有痛觉吗,螃蟹,痛觉,伤害感受,甲壳类,人道屠宰,共情',
  en: 'do crabs feel pain,crab pain,nociception,humane slaughter,empathy,crustacean sentience',
  ja: 'カニに痛覚はあるのか,カニ 痛覚,侵害受容,人道的な殺し方,共感,甲殻類',
  ko: '게에게 통각이 있을까,게 통각,침해수용,인간적인 도축,공감,갑각류 감각'
};
const IMAGES = ['crab-ink', 'crab-crop'];
const SOURCE_LABEL = { zh: '源码', en: 'Source', ja: 'ソース', ko: '소스' };
const HOOKS = ['id="bar"', 'href="https://github.com/dujeongil-galaxy/crab-pain"', 'class="hotspot pulse" data-k="a"', 'class="hotspot pulse" data-k="b"',
  'class="hs-chip" data-k="a"', 'class="hs-chip" data-k="b"', 'id="crabStage"', 'id="nervePanel"',
  'id="voteBox"', 'id="rv-reward"', 'id="rv-punish"', 'id="holdBtn"', 'id="holdCap"', 'id="holdResult"'];

const nodeRe = /<([a-zA-Z0-9]+)\b([^>]*\bdata-i18n="([^"]+)"[^>]*)>([\s\S]*?)<\/\1>/g;
const attrRe = /data-i18n-alt="([^"]+)"/g;
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const grab = (html, re) => { const m = html.match(re); return m ? m[1] : null; };
const nodes = (html) => [...html.matchAll(nodeRe)].map(m => ({ key: m[3], inner: m[4] }));
const attrs = (html) => [...html.matchAll(attrRe)].map(m => m[1]);
const has = (arr, name) => arr.includes(name);

function loadDict(source) {
  const m = source.match(/const I18N = (\{[\s\S]*?\n\});/);
  if (!m) throw new Error('I18N dictionary not found');
  const sandbox = {};
  vm.runInNewContext('const I18N = ' + m[1] + '; globalThis.__DICT = I18N;', sandbox);
  return sandbox.__DICT;
}

function verify(input) {
  const { pages, sitemap, robots, assets } = input;
  const bad = [];
  const ok = (name, cond) => { if (!cond) bad.push(name); };
  let dict;
  try { dict = loadDict(pages.zh); } catch (e) { return ['dictionary: ' + e.message]; }

  /* --- dictionary shape --- */
  for (const lang of ALL) {
    const d = dict[lang];
    ok('dict ' + lang, !!d);
    if (!d) continue;
    ok('dict.title ' + lang, !!d._title);
    ok('dict.desc ' + lang, !!d._desc);
    ok('dict.og ' + lang, !!d._og);
    ok('dict.ld ' + lang, !!d._ld && !!d._ld.keywords && !!d._ld.url);
    ok('dict.ld keywords ' + lang, !!d._ld && d._ld.keywords === KEYWORDS[lang]);
    ok('dict.ld url ' + lang, !!d._ld && d._ld.url === SITE + (lang === 'zh' ? '' : lang + '/'));
  }
  for (const lang of ALL) ok('src label ' + lang, !!dict[lang] && dict[lang].src_label === SOURCE_LABEL[lang]);
  const contentKeys = Object.keys(dict.zh || {}).filter(k => !k.startsWith('_'));
  for (const lang of ALL) {
    const d = dict[lang] || {};
    for (const k of contentKeys) ok('dict key ' + lang + '.' + k, Object.prototype.hasOwnProperty.call(d, k));
    if (d) ok('dict key set ' + lang, Object.keys(d).filter(k => !k.startsWith('_')).length === contentKeys.length);
  }

  /* --- source page: Chinese is the only source of truth --- */
  const srcNodes = nodes(pages.zh);
  ok('source node count', srcNodes.length >= 50);
  for (const n of srcNodes) ok('source zh text ' + n.key, dict.zh[n.key] === n.inner);
  const srcAttrs = attrs(pages.zh);
  ok('source alt count', srcAttrs.length === IMAGES.length);
  for (const k of srcAttrs) ok('source zh alt ' + k, dict.zh[k] === grab(pages.zh, new RegExp('alt="([^"]*)"[^>]*data-i18n-alt="' + k + '"')));
  ok('source html lang', /<html lang="zh-Hans">/.test(pages.zh));
  ok('source body lang', /<body data-lang="zh">/.test(pages.zh));
  ok('source favicon', /<link rel="icon" href="favicon\.svg"/.test(pages.zh));
  ok('source sitemap link', /<link rel="sitemap"[^>]*sitemap\.xml/.test(pages.zh));
  ok('source JSON-LD', /<script type="application\/ld\+json" data-site-ld>/.test(pages.zh));

  /* --- generated pages --- */
  for (const lang of ALL) {
    const html = pages[lang];
    const prefix = lang === 'zh' ? '' : '../';
    ok(lang + ' canonical', html.includes('<link rel="canonical" href="' + SITE + (lang === 'zh' ? '' : lang + '/') + '">'));
    ok(lang + ' og:url', html.includes('<meta property="og:url" content="' + SITE + (lang === 'zh' ? '' : lang + '/') + '">'));
    ok(lang + ' og:locale', html.includes('<meta property="og:locale" content="' + OG_LOCALE[lang] + '">'));
    ok(lang + ' title', html.includes('<title>' + escAttr(dict[lang]._title) + '</title>'));
    ok(lang + ' description', html.includes('<meta name="description" content="' + escAttr(dict[lang]._desc) + '">'));
    ok(lang + ' og:title', html.includes('<meta property="og:title" content="' + escAttr(dict[lang]._og) + '">'));
    ok(lang + ' twitter:title', html.includes('<meta name="twitter:title" content="' + escAttr(dict[lang]._og) + '">'));
    ok(lang + ' og:description', html.includes('<meta property="og:description" content="' + escAttr(dict[lang]._desc) + '">'));
    ok(lang + ' twitter:description', html.includes('<meta name="twitter:description" content="' + escAttr(dict[lang]._desc) + '">'));
    ok(lang + ' html lang', html.includes('<html lang="' + HTML_LANG[lang] + '">'));
    ok(lang + ' body lang', html.includes('<body data-lang="' + lang + '">'));
    ok(lang + ' init lang', html.includes("applyLang('" + lang + "')") && (lang === 'zh' || !html.includes("applyLang('zh')")));
    ok(lang + ' favicon path', html.includes('<link rel="icon" href="' + prefix + 'favicon.svg"'));
    ok(lang + ' sitemap link', /<link rel="sitemap"[^>]*sitemap\.xml/.test(html));

    /* JSON-LD must be parseable and localised */
    const ldRaw = grab(html, /<script type="application\/ld\+json" data-site-ld>([\s\S]*?)<\/script>/);
    let ld = null;
    try { ld = ldRaw && JSON.parse(ldRaw); } catch (_e) { ld = null; }
    ok(lang + ' ld parse', !!ld);
    if (ld) {
      ok(lang + ' ld type', ld['@type'] === 'Article' && ld['@context'] === 'https://schema.org');
      ok(lang + ' ld lang', ld.inLanguage === (lang === 'zh' ? 'zh-CN' : lang));
      ok(lang + ' ld url', ld.url === SITE + (lang === 'zh' ? '' : lang + '/'));
      ok(lang + ' ld keywords', ld.keywords === KEYWORDS[lang]);
      ok(lang + ' ld title', ld.headline === dict[lang]._ld.headline);
      ok(lang + ' ld mainEntity', ld.mainEntityOfPage && ld.mainEntityOfPage['@id'] === ld.url);
    }

    /* four fully translated nodes, attributes, and no runtime overwrite */
    const outNodes = nodes(html);
    ok(lang + ' node count', outNodes.length === srcNodes.length);
    outNodes.forEach((n, i) => {
      ok(lang + ' key order ' + i, n.key === srcNodes[i].key);
      ok(lang + ' text ' + n.key, n.inner === dict[lang][n.key]);
    });
    const outAttrs = attrs(html);
    ok(lang + ' alt count', outAttrs.length === IMAGES.length);
    outAttrs.forEach((k, i) => {
      ok(lang + ' alt key ' + i, k === srcAttrs[i]);
      ok(lang + ' alt text ' + k, html.includes('alt="' + escAttr(dict[lang][k]) + '" data-i18n-alt="' + k + '"'));
    });

    /* language switcher */
    const links = [...html.matchAll(/<a\s+data-lang-link="([a-z]+)"[^>]*href="([^"]*)"[^>]*>/g)].map(m => [m[1], m[2]]);
    ok(lang + ' lang link count', links.length === 4);
    const hrefFor = (code) => lang === 'zh'
      ? (code === 'zh' ? './' : './' + code + '/')
      : (code === 'zh' ? '../' : '../' + code + '/');
    for (const [code, href] of links) ok(lang + ' lang href ' + code, href === hrefFor(code));
    ok(lang + ' current marked', html.includes('data-lang-link="' + lang + '" href="' + hrefFor(lang) + '" lang="' + lang + '" class="on" aria-current="page"'));
    ok(lang + ' single current', (html.match(/aria-current="page"/g) || []).length === 1);

    /* images: WebP source + PNG fallback + async decoding */
    for (const name of IMAGES) {
      ok(lang + ' webp ' + name, html.includes('<source type="image/webp" srcset="' + prefix + 'assets/' + name + '.webp">'));
      ok(lang + ' png ' + name, html.includes('<img src="' + prefix + 'assets/' + name + '.png"'));
      ok(lang + ' webp file ' + name, assets.has(name + '.webp'));
      ok(lang + ' png file ' + name, assets.has(name + '.png'));
    }
    ok(lang + ' decoding', (html.match(/decoding="async"/g) || []).length === IMAGES.length);
    ok(lang + ' lazy diagram', html.includes('data-i18n-alt="diagram_alt" loading="lazy" decoding="async"'));

    /* interactive hooks + no storage / no external dependencies */
    for (const hook of HOOKS) ok(lang + ' hook ' + hook, html.includes(hook));
    ok(lang + ' source label visible', html.includes('data-i18n="src_label">' + SOURCE_LABEL[lang] + '</a>'));
    ok(lang + ' no localStorage', !html.includes('localStorage'));
    ok(lang + ' no script src', !/<script[^>]+src=/.test(html));
    ok(lang + ' runtime hold key', html.includes('I18N[curLang].hold_hold'));
    ok(lang + ' generated marker', lang === 'zh' ? !html.includes('Do not edit by hand') : html.includes('Do not edit by hand'));
  }

  /* --- sitemap + robots --- */
  for (const lang of ALL) {
    const url = SITE + (lang === 'zh' ? '' : lang + '/');
    ok('sitemap loc ' + lang, sitemap.includes('<loc>' + url + '</loc>'));
    const hreflang = lang === 'zh' ? 'zh-Hans' : lang;
    ok('sitemap hreflang ' + lang, sitemap.includes('hreflang="' + hreflang + '" href="' + url + '"/>'));
  }
  ok('sitemap x-default count', sitemap.split('hreflang="x-default" href="' + SITE + '"/>').length - 1 === 4);
  ok('robots sitemap', robots.includes('Sitemap: ' + SITE + 'sitemap.xml'));
  ok('robots allow', /Allow:\s*\//.test(robots));

  /* --- SEO: search-intent headline leads, old pinyin slug is gone --- */
  const LEAD = {
    zh: '螃蟹有痛觉吗？', en: 'Do Crabs Feel Pain?',
    ja: 'カニに痛覚はあるのか？', ko: '게에게 통각이 있을까?'
  };
  const titles = ALL.map(l => dict[l]._title);
  ok('four titles unique', new Set(titles).size === 4);
  ok('four og titles unique', new Set(ALL.map(l => dict[l]._og)).size === 4);
  for (const lang of ALL) {
    const d = dict[lang] || {};
    ok(lang + ' title leads with question', typeof d._title === 'string' && d._title.startsWith(LEAD[lang]));
    ok(lang + ' ld headline leads with question', !!d._ld && typeof d._ld.headline === 'string' && d._ld.headline.startsWith(LEAD[lang]));
    ok(lang + ' keywords lead with question', !!d._ld && typeof d._ld.keywords === 'string' &&
      d._ld.keywords.toLowerCase().startsWith(LEAD[lang].replace(/[？?]$/, '').toLowerCase()));
    ok(lang + ' og title is short', typeof d._og === 'string' && d._og.length <= 50 && d._og.startsWith(LEAD[lang]));
  }
  ok('outdated slug gone from all pages', ALL.every(l => !pages[l].includes('pangxie-note')));
  ok('outdated slug gone from sitemap', !sitemap.includes('pangxie-note'));
  ok('outdated slug gone from robots', !robots.includes('pangxie-note'));
  ok('outdated slug gone from build script', !fs.readFileSync(path.join(ROOT, 'scripts/build-i18n.mjs'), 'utf8').includes('pangxie-note'));
  ok('outdated slug gone from README', !fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8').includes('pangxie-note'));
  /* 2026-12-04 二次改名 one-crab-note → crab-pain：旧 slug 必须一并断干净。 */
  ok('one-crab-note slug gone from all pages', ALL.every(l => !pages[l].includes('one-crab-note')));
  ok('one-crab-note slug gone from sitemap', !sitemap.includes('one-crab-note'));
  ok('one-crab-note slug gone from robots', !robots.includes('one-crab-note'));
  ok('one-crab-note slug gone from build script', !fs.readFileSync(path.join(ROOT, 'scripts/build-i18n.mjs'), 'utf8').includes('one-crab-note'));
  ok('one-crab-note slug gone from README', !fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8').includes('one-crab-note'));

  return bad;
}

/* ---------- real files first ---------- */
const pages = Object.fromEntries(ALL.map(l => [l, fs.readFileSync(path.join(ROOT, l === 'zh' ? '' : l, 'index.html'), 'utf8')]));
const input = {
  pages,
  sitemap: fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8'),
  robots: fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8'),
  assets: new Set(fs.readdirSync(path.join(ROOT, 'assets')))
};
const failures = verify(input);
if (failures.length) {
  console.error('VERIFY FAIL (' + failures.length + '):\n' + failures.slice(0, 40).join('\n'));
  process.exit(1);
}
console.log('VERIFY OK  ' + nodes(pages.zh).length + ' nodes / ' + attrs(pages.zh).length + ' attrs / ' + ALL.length + ' pages');

/* ---------- fault injection: every mutation must be caught ---------- */
let caught = 0;
const missed = [];
function inject(name, mutate) {
  const copy = {
    pages: { ...input.pages },
    sitemap: input.sitemap,
    robots: input.robots,
    assets: new Set(input.assets)
  };
  mutate(copy);
  const found = verify(copy);
  if (found.length) { caught++; console.log('  INJECT OK   ' + name + '  -> ' + found.length + ' failure(s)'); }
  else missed.push(name);
}
const edit = (obj, lang, from, to) => {
  if (!obj.pages[lang].includes(from)) throw new Error('injection target missing: ' + from);
  obj.pages[lang] = obj.pages[lang].replace(from, to);
};
const editAll = (obj, from, to) => { for (const l of ALL) edit(obj, l, from, to); };

inject('en dictionary key renamed', o => editAll(o, 'hero_h1:', 'hero_h1_x:'));
inject('ja dictionary meta removed', o => edit(o, 'zh', "  _title:'カニに痛覚はあるのか？", "  _xxtitle:'カニに痛覚はあるのか？"));
inject('ko keywords changed', o => edit(o, 'zh', '게에게 통각이 있을까,게 통각', '错误的关键词'));
inject('zh source text changed', o => edit(o, 'zh', '缘起：一句被说破的常识', '缘起（被改坏）'));
inject('en node removed', o => edit(o, 'en', '<h1 data-i18n="hero_h1">', '<h1 data-no-i18n="hero_h1">'));
inject('ja node text changed', o => edit(o, 'ja', '鍋に入れられる前に、', '鍋に入れられる前に【坏】、'));
inject('ko node count reduced', o => { o.pages.ko = o.pages.ko.replace(/<p data-i18n="s01_p2">[\s\S]*?<\/p>/, ''); });
inject('en html lang wrong', o => edit(o, 'en', '<html lang="en">', '<html lang="zh-Hans">'));
inject('ja body lang wrong', o => edit(o, 'ja', '<body data-lang="ja">', '<body data-lang="zh">'));
inject('ko canonical wrong', o => edit(o, 'ko', '<link rel="canonical" href="https://dujeongil-galaxy.github.io/crab-pain/ko/">', '<link rel="canonical" href="https://dujeongil-galaxy.github.io/crab-pain/">'));
inject('en og:url wrong', o => edit(o, 'en', '<meta property="og:url" content="https://dujeongil-galaxy.github.io/crab-pain/en/">', '<meta property="og:url" content="https://dujeongil-galaxy.github.io/crab-pain/">'));
inject('ja og:locale wrong', o => edit(o, 'ja', '<meta property="og:locale" content="ja_JP">', '<meta property="og:locale" content="zh_CN">'));
inject('ko title wrong', o => edit(o, 'ko', '<title>게에게 통각이 있을까? 냄비에 들어가기 전 · 갑각류 통증 관찰 노트</title>', '<title>错误标题</title>'));
inject('en description wrong', o => edit(o, 'en', '<meta name="description" content="Do crabs feel pain?', '<meta name="description" content="WRONG '));
inject('ja JSON-LD removed', o => { o.pages.ja = o.pages.ja.replace(/<script type="application\/ld\+json" data-site-ld>[\s\S]*?<\/script>/, ''); });
inject('ko JSON-LD language wrong', o => edit(o, 'ko', '"inLanguage":"ko"', '"inLanguage":"zh-CN"'));
inject('en JSON-LD keywords wrong', o => edit(o, 'en', '"keywords":"do crabs feel pain,crab pain,nociception,humane slaughter,empathy,crustacean sentience"', '"keywords":"螃蟹,痛觉"'));
inject('en runtime init language wrong', o => edit(o, 'en', "applyLang('en')", "applyLang('zh')"));
inject('ja lang link path wrong', o => edit(o, 'ja', 'data-lang-link="ko" href="../ko/"', 'data-lang-link="ko" href="./ko/"'));
inject('ko current mark removed', o => edit(o, 'ko', 'data-lang-link="ko" href="../ko/" lang="ko" class="on" aria-current="page"', 'data-lang-link="ko" href="../ko/" lang="ko"'));
inject('zh favicon removed', o => edit(o, 'zh', '<link rel="icon" href="favicon.svg" type="image/svg+xml">', ''));
inject('en sitemap link removed', o => edit(o, 'en', '<link rel="sitemap" type="application/xml" href="https://dujeongil-galaxy.github.io/crab-pain/sitemap.xml">', ''));
inject('webp source removed', o => edit(o, 'en', '<source type="image/webp" srcset="../assets/crab-ink.webp">', ''));
inject('webp source path wrong', o => edit(o, 'ja', 'srcset="../assets/crab-crop.webp"', 'srcset="assets/crab-crop.webp"'));
inject('png fallback removed', o => edit(o, 'ko', '<img src="../assets/crab-ink.png"', '<img src="../assets/missing.png"'));
inject('webp file removed', o => o.assets.delete('crab-ink.webp'));
inject('decoding removed', o => editAll(o, ' decoding="async"', ''));
inject('hotspot a removed', o => edit(o, 'zh', 'data-k="a" style="left:52%;top:32.5%"', 'data-x="a" style="left:52%;top:32.5%"'));
inject('vote box removed', o => edit(o, 'ja', 'id="voteBox"', 'id="voteBoxX"'));
inject('hold button removed', o => edit(o, 'ko', 'id="holdBtn"', 'id="holdBtnX"'));
/* 站长 2026-12-10：页脚卡片区也加了源码按钮，每页出现两处仓库 href；
   故障注入必须替换全部，否则残留的第二处让 HOOKS 仍通过、自测假绿。 */
inject('source button removed', o => { for (const l of ALL) o.pages[l] = o.pages[l].split('href="https://github.com/dujeongil-galaxy/crab-pain"').join('href="https://example.com/"'); });
inject('source label desynced', o => edit(o, 'ko', 'data-i18n="src_label">소스</a>', 'data-i18n="src_label">源码</a>'));
inject('localStorage introduced', o => edit(o, 'en', '/* ============ i18n ============ */', "localStorage.setItem('x','y');\n/* ============ i18n ============ */"));
inject('external script introduced', o => edit(o, 'zh', '/* ============ i18n ============ */', '<script src="https://cdn.example.com/x.js"></script>\n/* ============ i18n ============ */'));
inject('runtime hold key removed', o => editAll(o, 'I18N[curLang].hold_hold', 'I18N[curLang].hold_cap'));
inject('sitemap url removed', o => { o.sitemap = o.sitemap.replace('<loc>https://dujeongil-galaxy.github.io/crab-pain/ko/</loc>', ''); });
inject('sitemap x-default removed', o => { o.sitemap = o.sitemap.replace('hreflang="x-default" href="https://dujeongil-galaxy.github.io/crab-pain/"/>', ''); });
inject('robots sitemap removed', o => { o.robots = o.robots.replace('Sitemap: https://dujeongil-galaxy.github.io/crab-pain/sitemap.xml', ''); });

/* SEO headline / slug regressions */
inject('zh title reverted to imageless slug', o => edit(o, 'zh', '<title>螃蟹有痛觉吗？在它入锅之前 · 甲壳类疼痛观察笔记</title>', '<title>在它入锅之前 · pangxie-note</title>'));
inject('en title lost search question', o => edit(o, 'en', '<title>Do Crabs Feel Pain? Before It Goes Into the Pot · Notes on Crustacean Pain</title>', '<title>Before the pot · notes</title>'));
inject('ja og:title removed', o => edit(o, 'ja', '<meta property="og:title" content="カニに痛覚はあるのか？鍋に入れる前に">', ''));
inject('ko twitter:title desynced from og', o => edit(o, 'ko', '<meta name="twitter:title" content="게에게 통각이 있을까? 냄비에 들어가기 전">', '<meta name="twitter:title" content="旧标题">'));
inject('old pinyin slug back in canonical', o => edit(o, 'zh', '<link rel="canonical" href="https://dujeongil-galaxy.github.io/crab-pain/">', '<link rel="canonical" href="https://dujeongil-galaxy.github.io/pangxie-note/">'));
inject('old pinyin slug back in sitemap', o => { o.sitemap = o.sitemap.replace('https://dujeongil-galaxy.github.io/crab-pain/', 'https://dujeongil-galaxy.github.io/pangxie-note/'); });
inject('one-crab-note slug back in canonical', o => edit(o, 'zh', '<link rel="canonical" href="https://dujeongil-galaxy.github.io/crab-pain/">', '<link rel="canonical" href="https://dujeongil-galaxy.github.io/one-crab-note/">'));
inject('one-crab-note slug back in all pages', o => editAll(o, 'https://dujeongil-galaxy.github.io/crab-pain/', 'https://dujeongil-galaxy.github.io/one-crab-note/'));
inject('one-crab-note slug back in sitemap', o => { o.sitemap = o.sitemap.replace('https://dujeongil-galaxy.github.io/crab-pain/', 'https://dujeongil-galaxy.github.io/one-crab-note/'); });
inject('one-crab-note slug back in robots', o => { o.robots = o.robots.replace('https://dujeongil-galaxy.github.io/crab-pain/', 'https://dujeongil-galaxy.github.io/one-crab-note/'); });
inject('ld headline lost question', o => edit(o, 'zh', '"headline":"螃蟹有痛觉吗？在它入锅之前', '"headline":"在它入锅之前'));

console.log('SELF-TEST ' + caught + '/' + (caught + missed.length) + (missed.length ? '  MISSED: ' + missed.join(', ') : ' all injected faults detected'));
if (missed.length) process.exit(1);
