> 语言：**中文** · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md)
> **README 同步规则（2026-12-05 新增，长期有效）**：中文 README 一旦更新，其他语言 README（English / 日本語 / 한국어）必须同步翻译并更新；不允许只改中文源文、让译文停在旧版本。
> **CI 推送规则（2026-12-07 新增，长期有效）**：每次推送前必须先在本地跑一遍全量校验、确认所有 CI 检查项全绿，全绿才准推送；禁止推完再补验、等 CI 红了再修——「推完才出问题」会不断触发邮件告警。README 改动也要四语同步后再推。
> **推送硬规则（机器强制，2026-12-07 定）**：本机 `.git/hooks/pre-push` 已装好，推送时自动跑全量校验；任一校验项判红，push 直接被拒——这不是靠自觉，是钩子拦截。禁止用 `--no-verify` 绕过，禁止推完再补验。


# 螃蟹有痛觉吗？在它入锅之前

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

> 四语静态观察笔记：甲壳类到底会不会疼，人道杀蟹是否可能，共情是奖赏还是惩罚。源起于一条 38 秒的抖音分享。

一份关于甲壳类动物疼痛的观察笔记，四语静态站点。不是科普定论，也不是劝人吃素——只是把厨房噪音盖住的那件事，重新放回耳朵里。

标题与描述把「螃蟹有痛觉吗」这类搜索问句前置，意象标题退为后缀；四语各有独立 `og:title` / `twitter:title` 与关键词，便于搜索引擎收录。

## 四语入口

| 语言 | 地址 |
| --- | --- |
| 中文（唯一源文案） | https://dujeongil-galaxy.github.io/crab-pain/ |
| English | https://dujeongil-galaxy.github.io/crab-pain/en/ |
| 日本語 | https://dujeongil-galaxy.github.io/crab-pain/ja/ |
| 한국어 | https://dujeongil-galaxy.github.io/crab-pain/ko/ |

每页都是**完整翻译后的独立 HTML**，关掉 JavaScript 也能读；各有 `canonical`、`og:*`、四语 `hreflang`、本地化 JSON-LD，`sitemap.xml` 声明四语，`robots.txt` 指向它。

## 文件结构

```
index.html                     唯一中文源文案 + 四语词典（data-i18n / data-i18n-alt）
en/ ja/ ko/index.html          脚本生成，勿手改
assets/crab-ink.png|.webp       Hero 手绘线稿（WebP 优先，PNG 兜底）
assets/crab-crop.png|.webp      02 节示意图
assets/cover.png               1200×630 社交封面（保持 PNG）
favicon.svg                    站点图标
scripts/build-i18n.mjs         从 index.html 生成三张语言页
scripts/verify-i18n.mjs        四语一致性 / SEO / 图片 / 交互钩子校验 + 36 组故障注入
.githooks/pre-commit,pre-push  提交与推送前强制跑校验
CHANGELOG.md / PITFALLS.md     改动记账与踩坑记录
```

## 改文案之后

中文只改 `index.html`（正文与四语词典都在里面），**不要直接编辑 `en/`、`ja/`、`ko/`**：

```bash
node scripts/build-i18n.mjs     # 重新生成三张语言页
node scripts/verify-i18n.mjs    # 校验；必须 VERIFY OK 且 36/36 故障注入全被判红
```

校验覆盖：65 个 `data-i18n` 节点 / 2 个图片 alt 在四语齐全且与源页逐字一致；生成页的 `html lang`、`body data-lang`、标题、描述、`canonical`、`og:locale`、JSON-LD 语言与关键词、语言链接相对路径；WebP 源 + PNG 兜底 + 实际文件存在；热区、投票、长按三秒等交互钩子；`sitemap.xml` 四语入口与 `robots.txt`。故障注入会故意改坏词典、节点、语言、元数据、图片路径、钩子、存储禁令，确认每条断言真的会判红。

本机一次性设置钩子（校验不过不允许提交或推送）：

```bash
git config core.hooksPath .githooks
git config --local user.email "dujeongil-galaxy@users.noreply.github.com"
```

## 本地预览

```bash
python -m http.server 8000
# http://localhost:8000/  ·  /en/  ·  /ja/  ·  /ko/
```

无框架、无第三方库、无网络请求、无 localStorage、无埋点。图片为本地 WebP + PNG 双源；线稿以 `mix-blend-mode: multiply` 融进纸面，纸感来自内联 SVG 噪点。

## 内容边界

正文事实转述自[原视频](https://v.douyin.com/_crAN8OEfns/)旁白；学界对甲壳类是否体验「痛」仍有争议，本页不宣称定论，也不构成饲养、烹饪或法律建议。画面与旁白归属视频账号「娱姐木婉清」，本页文字为原创整理与评论。

## 记账

改动与提交号见 [CHANGELOG.md](./CHANGELOG.md)，踩坑见 [PITFALLS.md](./PITFALLS.md)。当前工作区基于 `8c498d5` 完善工程化，尚未提交、未推送。

## 友链

同一账号下的其他项目（有 GitHub Pages 的挂网页，没网页的挂仓库页），按建站时间从旧到新排列。

### 教程 · 工具 · 理财

- [投资理财五个公式笔记](https://github.com/dujeongil-galaxy/investment-formulas/blob/main/formulas.md)
- [Git 与 GitHub 中文教程](https://github.com/dujeongil-galaxy/git-github-tutorial)
- [Visa / Mastercard 多币种余额账本](https://dujeongil-galaxy.github.io/visa-mastercard-balance-ledger/)
- [Android 每日打卡提醒](https://github.com/dujeongil-galaxy/android-daily-checkin-reminder)
- [计算机网络入门教程](https://dujeongil-galaxy.github.io/computer-network-beginner-guide/)
- [Windows 安装原理](https://dujeongil-galaxy.github.io/windows-install-principle/)
- [hosts 文件科普](https://dujeongil-galaxy.github.io/hosts-file-explained/)

### 安全 · 维权 · 应急

- [隧道火灾怎么逃生](https://dujeongil-galaxy.github.io/tunnel-fire-escape/)
- [隧道 · 九十秒](https://dujeongil-galaxy.github.io/tunnel-fire-escape-sim/)
- [12321 投诉骚扰电话指南](https://dujeongil-galaxy.github.io/12321-complaint-guide/)
- [南京 2·23 高层火灾复盘](https://dujeongil-galaxy.github.io/nanjing-223-highrise-fire/)
- [车主年检维权指南](https://dujeongil-galaxy.github.io/baoli-nianjian-weiquan/)
- [手机被盗应急指南](https://dujeongil-galaxy.github.io/phone-stolen-emergency-guide/)
- [职业学校学生权益保护指南](https://dujeongil-galaxy.github.io/vocational-student-rights/)

### 社会事件 · 公共议题

- [莆田系医院名单查询](https://dujeongil-galaxy.github.io/putian-hospital-list/)
- [两起恶性事件记录](https://dujeongil-galaxy.github.io/jp-attacks/)
- [戒网瘾学校之后](https://dujeongil-galaxy.github.io/internet-addiction-camps/)
- [师生冲突对比](https://dujeongil-galaxy.github.io/teacher-student-conflict-cases/)
- [家庭教育 · Switch 退货话题讨论](https://dujeongil-galaxy.github.io/parenting-switch-refund-debate/)
- [家庭教育 · 女儿勇敢自信话题](https://dujeongil-galaxy.github.io/daughter-brave-over-docile/)
- [吉首校园正当防卫案](https://dujeongil-galaxy.github.io/jishou-defense-case/)
- [医生该救谁](https://dujeongil-galaxy.github.io/doctor-and-the-accused/)
- [家庭教育 · 懂事孩子吃亏话题](https://dujeongil-galaxy.github.io/docile-kid-loses-out/)
- [深圳“网约车拒绝逆行”争议： 交警核查后的后续](https://dujeongil-galaxy.github.io/shenzhen-wrong-way-case/)
- [宗教治国与女性地位](https://dujeongil-galaxy.github.io/theocracy-and-women/)
- [HPV疫苗：家长签字拒绝后学校仍施压](https://dujeongil-galaxy.github.io/hpv-vaccine-school-pressure/)
- [05后女生的隐私与消费观](https://dujeongil-galaxy.github.io/privacy-and-consumption/)

### 数据 · 观察 · 随笔

- [车载 ETC 与 NOA 收费对比](https://dujeongil-galaxy.github.io/etc-fee-comparison/)
- [双休购 ShuangxiuGo](https://dujeongil-galaxy.github.io/shuangxiugou/)
- [婚恋数据溯源核查](https://dujeongil-galaxy.github.io/dating-data-factcheck/)
- [哈韩的一个理由](https://dujeongil-galaxy.github.io/why-i-like-korea/)
- [成都地铁 16 年](https://dujeongil-galaxy.github.io/chengdu-metro-16-years/)
- [当 手写中文提醒 遇上 跨服IP争议](https://dujeongil-galaxy.github.io/cross-border-etiquette-report/)

### 站点入口

- [站点首页](https://dujeongil-galaxy.github.io/) —— 同一账号下所有项目的入口

## 推荐

VPN机场推荐：

https://47.112.97.173:8000/register?aff=v17mHNYv

备用线路：

https://43.129.78.33:8000/register?aff=v17mHNYv · https://74.82.196.10:8000/register?aff=v17mHNYv

点击[这里](https://github.com/dujeongil-galaxy)关注我的其他项目
