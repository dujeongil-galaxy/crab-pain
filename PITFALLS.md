# PITFALLS

## 1. 外文静态页被运行时初始化刷回中文

`index.html` 内嵌四语词典，初始化写死 `applyLang('zh')`。原构建流程只翻译 HTML 文本，没改这一行，于是 en/ja/ko 页一加载，`rootNodes.forEach` 就按 `I18N.zh` 把所有译文覆盖成中文——HTML 源码看着是翻译过的，浏览器里却是中文。

**修法**：构建脚本把 `applyLang('zh')` 替换成该页语言；校验脚本断言生成页含 `applyLang('xx')` 且不含 `applyLang('zh')`，并做故障注入。只检查静态 HTML 逐字一致不够，必须检查运行时初始化语言。

## 2. 语言链接的相对路径分两层

源页在站点根目录，链接是 `./` / `./en/` / `./ja/` / `./ko/`；生成页在 `en/` 之类的子目录，同一批链接必须是 `../` / `../en/` / `../ja/` / `../ko/`。最初构建沿用源页写法，外文页点「EN」会跑到 `/en/en/`。

**修法**：`rewriteLangLinks(html, lang, generated)` 按所在层级分别生成；校验逐条比对四个 `data-lang-link` 的 `href`，并注入错误路径验证判红。

## 3. WebP 的 `srcset` 也要加 `../`

路径改写正则只覆盖 `src=` / `href=`，`<source srcset="assets/…webp">` 漏改，外文页会去 `en/assets/` 找图，浏览器回退到 PNG，体积优化白做。

**修法**：构建脚本单独处理 `srcset="assets/`；校验断言每个页面都有正确 WebP 源、PNG 兜底且文件实际存在。

## 4. 故障注入的两个盲区

- 只断言 `[data-k="a"]` 存在不够：图例 chip 也带同样的属性，把热区按钮的 `data-k` 改坏仍能过关。断言必须精确到 `class="hotspot pulse" data-k="a"`。
- `sitemap.xml` 四个 `<url>` 块各声明一遍 `x-default`；注入只删第一处，用 `includes()` 断言仍为真。改成计数断言：四语页各一处，总数必须为 4。

**教训**：注入后必须确认断言真的判红；同一属性/链接在页面里出现多次时，优先用计数或更精确的选择器。

## 5. 手机端语言标签会竖排

`日本語` / `한국어` 在 390px 视口被挤成两行，`中文` 也断成「中/文」。窄屏隐藏英文副题 `.h-note`、给 `.lang a` 加 `white-space:nowrap` 并缩小 padding 后恢复单行。Hero 在 900px 以下原先 `order:-1` 把大图顶到标题前，首屏几乎看不到正文，改为文字在前、插图在后。

## 6. 社交封面不要顺手 WebP 化

`cover.png` 是 `og:image` / `twitter:image`，社交平台爬虫对 WebP 支持不一致。正文插图转 WebP + PNG 兜底；封面保持 PNG 原样，只在仓库里留一份供社交卡片读取。

## 7. SEO 标题不能只写意象和拼音仓库名

`在它入锅之前 · pangxie-note` 前半是文学意象、后半是拼音 slug，搜索引擎既拿不到搜索意图，也读不出语义。 Pages 后缀 `/pangxie-note/` 同理。

**修法**：把用户真实会搜的问句前置到 `<title>` / JSON-LD `headline` / `keywords` 首位（`螃蟹有痛觉吗` / `Do Crabs Feel Pain?` / `カニに痛覚はあるのか` / `게에게 통각이 있을까`），意象标题退为后缀；README H1 同步改。补齐 `og:title` / `twitter:title` / `og:description` / `twitter:description`，短标题走词典 `_og`，由构建脚本按语言替换，避免外文页社交卡片显示中文。

## 8. GitHub Pages 后缀 = 仓库名，改名后旧路径不保留

Pages 项目站 URL 的 `/xxx/` 就是仓库名，只能通过改仓库名实现，改 CNAME 无效。改名后 `https://dujeongil-galaxy.github.io/旧名/` 直接 404（GitHub 仓库页会重定向，但 Pages 不会），所以必须同时把代码里所有写死的域名/ canonical / sitemap / hreflang / og:url 全量替换，否则新站元数据仍指向旧地址，SEO 白做。

**机器强制**：校验断言所有页面与 sitemap/robots/README/构建脚本里旧 slug 清零，并加 7 组「旧拼音域名回潮」注入；本地 remote 也要 `git remote set-url` 同步，否则推送失败。

## 9. 根站友链同步剥掉四语 data-i18n 后，只补属性还不够：静态译文也要同步写回

- **现象**：8cfee1b 同步根站真源时把 #friend-links 内 7 处 data-i18n（fl_head / fl_src / fl_nav_label / 4 个 fl_cat_*）剥掉；恢复属性后 verify-i18n.mjs 仍报 en/ja/ko 分类文案不一致，因为带 data-i18n 的节点静态文本必须等于对应语言字典值。
- **规则**：按根站 friendlinks.json 的 i18nProfiles 渲染四语友链区块并写回（en/ja/ko 静态页写对应译文，zh 写真源中文），不能只加属性。同时在根站 i18nProfiles 登记本站 profile（dict: inline:I18N），让后续同步产出与页面逐字一致（patchHtml 判 unchanged）。
- **联动**：根站 6919756 扩展了内联字典与扁平字典兼容；why-i-like-korea PITFALLS §176 有同源记录。
