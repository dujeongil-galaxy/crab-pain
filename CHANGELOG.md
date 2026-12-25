## 2026-12-25 · db4f5a7 · 恢复友链四语 data-i18n 键位与译文

- 8cfee1b 的根站友链同步曾剥掉本页 #friend-links 内 7 处 data-i18n（标题、源码按钮、导航标签、4 个分类名），en/ja/ko 友链区退回中文，且 verify-i18n.mjs 校验不过。
- 恢复 11 处 data-i18n 并补齐四语静态译文（含 4 个 h4 分类标题的 span 包裹）；根站 friendlinks.json 同步登记 crab-pain 的 i18nProfiles（inline:I18N），以后自动同步不会再剥键位（根站 6919756）。
- 全套校验通过（verify-i18n 49/49、friendlinks、friend-cards 4 pages、readme-i18n）。
## 2026-12-15 · 1fdcd55 · 友链区套用根仓库分类模板

- 站长统一模板：把本站友链区从旧平铺网格换成根仓库的四分类卡片模板——教程·工具·理财 / 安全·维权·应急 / 社会事件·公共议题 / 数据·观察·随笔，左侧 sticky 分类导航（手机端横排），组内按加入时间从旧到新。
- 本站不推本站：剔除指向本站自身的友链卡片，分类计数与导航计数相应减 1；"查看源码"按钮仍指向本站仓库。
- 分类文案加 data-i18n 标记并补四语字典，重建 en/ja/ko 页。
- 全量校验通过（friendlinks / friend-cards / i18n / readme-i18n）。

## 2026-12-10 · 新增 Android 每日打卡提醒友链

- 全站友链区新增 https://github.com/dujeongil-galaxy/android-daily-checkin-reminder，与账号下其他仓库相互挂链；多语页面按语种显示卡片文案。
- 该仓库为纯 Android 源码、无 GitHub Pages，按约定挂 GitHub 仓库页。

## 2026-12-10 · 新增 Visa / Mastercard 多币种余额账本友链

- 全站友链区新增 https://github.com/dujeongil-galaxy/visa-mastercard-balance-ledger，与账号下其他仓库相互挂链；多语页面按语种显示卡片文案。
- WorkBuddy 托管项目按站长约定只挂 GitHub 仓库页，不挂托管域名。

# CHANGELOG

## 2026-12-10 · ca42b05 · 全站源码按钮 + 暴力年检链接修正

- 每个网页挂指向本仓库 GitHub 的源码按钮（a[data-src-btn="1"]），四语文案；新增 verify-friendlinks.mjs 断言 + 故障注入（删按钮必判红）。
- 友链清单里暴力年检从 Pages 改 GitHub 仓库链接。

## 2026-12-10 · 5fe6b49 · 全站统一友链卡片

- 所有网页页脚统一为卡片式友链（17 个账号内项目互推，按页面语言显示四语文案，跳过本站自身）。
- 删除此前批量插入的纯文字链区块；全站禁止 qpet，新增 scripts/verify-friendlinks.mjs 机器断言（含故障注入）。

## 2026-12-06 · 友链卡片网格（153d6a6）

- 友链从单列列表改为三列自适应卡片网格（圆角、边框、悬停反馈），链接与文案不变。
- 新增 `scripts/verify-friend-cards.mjs`：校验卡片结构与安全外链属性，并注入故障确认判红。

## 2026-12-06 · 顶栏新增「源码」按钮

- 四语页顶栏加 `Source / ソース / 소스` 按钮，统一指向 `https://github.com/dujeongil-galaxy/crab-pain`，不指向上游仓库。
- 四语词典 `src_label` 同步补齐，生成页重建；校验新增按钮 href 与可见文案断言，故障注入 49/49 全判红。
- 真浏览器 1440×900 截图验收：按钮在顶栏可见、当前语言高亮正常、布局无溢出。

## 2026-12-04 · 二次改名 `crab-pain`（SEO 优化）

- 站长质疑 `one-crab-note` 不适合 SEO，选定 `crab-pain`：Pages 后缀 `/crab-pain/`，仓库 `dujeongil-galaxy/crab-pain`（GitHub API PATCH，旧名 301 重定向）。
- 站内 105 处写死域名同步替换：四语页 canonical / og:url / og:image / twitter:image / sitemap link / hreflang / JSON-LD / 运行时 _ld、sitemap.xml、robots.txt、README、build/verify 脚本常量；本地 remote 同步。
- 校验补 `one-crab-note` 回潮断言（pages/sitemap/robots/build/README）+ 4 组故障注入；`VERIFY OK 65 nodes / 2 attrs / 4 pages`、`SELF-TEST 47/47`。
- 其他五站（哈韩 / 双修狗 / dating / 成都地铁 / ETC / 莆田）友链新增「螃蟹有痛觉吗？」指向新域名，均无旧域名残留。

# CHANGELOG

## `1145792`（2026-12-04）

站长指出 README 标题「在它入锅之前 · pangxie-note」不利于收录，并要求 Pages 后缀改为 `/one-crab-note/`。

- **仓库改名**：`pangxie-note` → `one-crab-note`（GitHub API PATCH），本地 remote 同步；全站 104 处写死域名同步替换（四语页、sitemap、robots、构建/校验脚本、README）。新 Pages 已 200，旧路径 404。
- **标题改为搜索问句前置**：中文 `螃蟹有痛觉吗？在它入锅之前 · 甲壳类疼痛观察笔记`；英文 `Do Crabs Feel Pain? …`；日文 `カニに痛覚はあるのか？…`；韩文 `게에게 통각이 있을까? …`。意象标题退为后缀，保留文风。
- **社交元数据补齐**：新增 `og:title` / `twitter:title`（短标题走词典 `_og`）、`og:description` / `twitter:description`；JSON-LD `headline` 与 keywords 同步前置问句。
- **机器强制**：校验新增四语标题/关键词问句前置、标题唯一、`og` 短标题、旧拼音域名清零等断言；故障注入 36→43，7 组 SEO 回潮注入全判红。`VERIFY OK 65 nodes / 2 attrs / 4 pages`。

## `f6d7d38`（2026-12-04）

按哈韩站的工程化标准补齐本仓库：

- **补上真正的构建链**：新增 `scripts/build-i18n.mjs`。README 原写的 `build.ps1` 从未进仓库；现在中文 `index.html` + 内联四语词典是唯一真相源，`en/ ja/ ko/` 由 Node 脚本生成，跨平台可复现。生成时同步翻译 65 个 `data-i18n` 节点与 2 个 `data-i18n-alt`、语言链接、`<title>`、description、`og:locale`、`canonical`、`og:url`、JSON-LD 和运行时初始语言。
- **修掉外文页被中文覆盖的致命 bug**：原页 JS 初始化写死 `applyLang('zh')`，英文/日文/韩文静态页一加载就把译文全部刷回中文。生成页现在改为各自语言，中文源页保持中文。
- **补齐 SEO**：四语各自 JSON-LD（`Article` + 本地化 `inLanguage` / `keywords` / `url` / `mainEntityOfPage`）；四页加 `<link rel="sitemap">` 与 `favicon.svg`；`og:locale` 按语言改为 `en_US` / `ja_JP` / `ko_KR`。
- **图片优化**：`crab-ink.png` 433,938 B → WebP 108,856 B（长边 1200）；`crab-crop.png` 374,481 B → WebP 162,450 B。两图用 `<picture><source type="image/webp"><img …png></picture>`，PNG 兜底；社交封面 `cover.png` 保持 PNG，不改 `og:image`。
- **清理死代码**：删掉指向不存在的 `#lang` 的语言按钮监听、写入后从未读取的 `localStorage['px-lang']` 和 navigator 猜测分支；长按提示文案改走词典 `hold_hold`。
- **手机端排版**：窄屏隐藏英文副题、语言标签不换行，Hero 在 900px 以下文字在前、插图在后。四语 390px 视口实测 `scrollWidth === innerWidth`，无横向溢出。
- **校验与机器强制**：新增 `scripts/verify-i18n.mjs`，`VERIFY OK 65 nodes / 2 attrs / 4 pages`，`SELF-TEST 36/36`（36 组故障注入全部判红）；新增 `.githooks/pre-commit` 与 `.githooks/pre-push`，校验不过不许提交或推送，本机 `core.hooksPath` 已指向 `.githooks`。
- **浏览器验收**：Edge 无头 + CDP 跑四语桌面 1440×1100 与手机 390×844，共 8 张截图；四语热区点击（两处都断）、投票展开、长按三秒完成全部通过，控制台 0 错误，WebP 实际加载成功（`naturalWidth` 1200 / 1150）。

## `8c498d5`（2026-12-04）

README 重写：封面、语言表、结构、构建说明；补 `og:image` / twitter card。

## `fbfa1a2`（2026-12-04）

静态四语版：中/英/日/韩 + hreflang + sitemap。
