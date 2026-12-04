# 在它入锅之前 · pangxie-note

> 一条 38 秒的抖音分享，和三个我们不太愿意面对的问题：
> 它到底有没有痛觉？能不能死得快一点？共情到底是奖赏还是惩罚。

一份关于甲壳类动物疼痛的观察笔记，四语静态站点。不是科普定论，也不是劝人吃素——只是把厨房噪音盖住的那件事，重新放回耳朵里。

[![站点封面](assets/cover.png)](https://dujeongil-galaxy.github.io/pangxie-note/)

![静态](https://img.shields.io/badge/static-HTML%20%C2%B7%20no%20build-d9622d?style=flat-square)
![四语](https://img.shields.io/badge/languages-zh%20%C2%B7%20en%20%C2%B7%20ja%20%C2%B7%20ko-d9622d?style=flat-square)
![托管](https://img.shields.io/badge/hosted-GitHub%20Pages-d9622d?style=flat-square)

## 语言

| 语言 | 地址 | hreflang |
| --- | --- | --- |
| 中文 | https://dujeongil-galaxy.github.io/pangxie-note/ | `zh-Hans`（x-default） |
| English | https://dujeongil-galaxy.github.io/pangxie-note/en/ | `en` |
| 日本語 | https://dujeongil-galaxy.github.io/pangxie-note/ja/ | `ja` |
| 한국어 | https://dujeongil-galaxy.github.io/pangxie-note/ko/ | `ko` |

四页互为 `hreflang` 交叉声明，各页自带 `canonical`、`og:*` 与 `twitter:card`；`sitemap.xml` 同时声明四语，`robots.txt` 指向它。

## 目录

```
.
├── index.html            # 站点源码（唯一真相源，含 zh/en/ja/ko 词典与交互）
├── README.md
├── assets/
│   ├── crab-ink.png      # 手绘螃蟹线稿（Hero）
│   ├── crab-crop.png     # 裁切版，02 节示意图底图
│   └── cover.png         # 1200×630 封面，兼作 og:image
├── sitemap.xml
├── robots.txt
├── .nojekyll
├── en/  ja/  ko/         # 三个语言子页（同结构）
└── assets/               # 子目录页由 ../assets/ 引用
```

## 内容结构

| 节 | 标题 | 说的是什么 |
| --- | --- | --- |
| — | Hero | 不是因为水有多热，是因为那一声 |
| `00` | 缘起 | 那条抖音分享、它的四个话题标签 |
| `01` | 它没有表情，但它有神经 | 伤害感受（nociception）与学界争议 |
| `02` | 两个点，和一次更快的结束 | 头甲浅凹 / 尾部小孔，点满两处图会淡出 |
| `03` | 有些地方，已经把它写进了法 | 瑞士、新西兰的立法 |
| `04` | 共情，是奖赏还是惩罚 | 二选一互动 |
| — | 收尾 | 长按三秒圆环 |

## 怎么改

站点是单文件 + 构建脚本，没有 npm、没有框架。

```powershell
# 1. 改文案 / 改设计：编辑 index.html（四语文案都在其中的 I18N 词典里）
# 2. 重新生成四个静态页
pwsh -File build.ps1
# 3. 发布
cd dist
git add -A; git commit -m "update"; git push
```

`build.ps1` 的流程：Edge 无头渲染 `index.html?lang=xx` → 取回填好文案的 DOM → 把语言按钮换成静态链接、锁定本页语言、补 `canonical` / `hreflang` / `og` → 输出到 `dist/`。换域名只改脚本里的 `$siteBase` 一行。

## 一点技术说明

- 纸感来自内联 SVG `feTurbulence` 噪点，不依赖任何外部图片或字体 CDN。
- 手绘线稿以 `mix-blend-mode: multiply` 叠在纸面上，白底自动融进纸色。
- 示意图的两个热点按百分比定位，点击状态由 `hitSet` 维护，切语言不会丢。
- 字号、字族按语言分别调过：英文 Georgia、日文 `word-break: auto-phrase`、韩文 `word-break: keep-all`。

## 来源与说明

正文事实（活蒸时意识清醒、两个神经中枢的位置与处理方式、瑞士与新西兰立法）转述自那条抖音视频的旁白，画面与文字仅作引用；学界对甲壳类的痛觉体验仍有争议，本页不宣称定论，也不构成任何饲养、烹饪或法律建议。

原视频：<https://v.douyin.com/_crAN8OEfns/>

## 许可

页面文字与排版：署名—非商业使用（CC BY-NC 4.0）。配图为为本页手绘，转载图片请一并注明来源。
