> 言語：**日本語** · [中文](README.md) · [English](README.en.md) · [한국어](README.ko.md)
> **README 同期ルール（2026-12-05 追加・長期有効）**：中国語 README を更新した場合、他言語の README（English / 日本語 / 한국어）も同じ変更で翻訳・更新しなければなりません。中国語の原文だけを更新し、訳文を古いまま残すことは禁止です。
> **CI プッシュルール（2026-12-07 追加・長期有効）**：プッシュする前に必ずローカルで全検証を実行し、CI チェックがすべて緑であることを確認してからプッシュしてください。プッシュ後の追加検証や CI が赤くなってからの修正は禁止です。「プッシュ後に問題が出る」とメール通知が繰り返し届きます。README の変更も4言語すべて同期してからプッシュしてください。
> **プッシュの硬性ルール（機械強制、2026-12-07 制定）**：ローカルの `.git/hooks/pre-push` フックが導入済みで、プッシュごとに全検証を自動実行します。いずれかのチェックが赤なら push は即座に拒否されます——自主性ではなくフックによる強制です。`--no-verify` での回避と、プッシュ後の追加検証は禁止です。


# カニは痛みを感じるのか？鍋に入れられる前に

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

> 4言語の静的な観察ノート：甲殻類は実際に痛みを感じるのか、カニを人道的に殺すことは可能か、共感は報酬なのか罰なのか。きっかけは38秒の抖音シェアだった。

甲殻類の痛みについての観察ノート、4言語の静的サイト。科学の定論でも、菜食を勧めるものでもない——台所の音に埋もれていたあのことを、もう一度耳に戻すだけだ。

タイトルと説明では「カニは痛みを感じるのか」のような検索クエリを前に置き、イメージ的なタイトルを後ろに退かせた。4言語それぞれが独立した `og:title` / `twitter:title` とキーワードを持ち、検索エンジンのインデックスに便利。

## 4言語の入口

| 言語 | アドレス |
| --- | --- |
| 中国語（唯一のソース文案） | https://dujeongil-galaxy.github.io/crab-pain/ |
| English | https://dujeongil-galaxy.github.io/crab-pain/en/ |
| 日本語 | https://dujeongil-galaxy.github.io/crab-pain/ja/ |
| 한국어 | https://dujeongil-galaxy.github.io/crab-pain/ko/ |

各ページは**完全に翻訳された独立した HTML**で、JavaScript を切っても読める。`canonical`、`og:*`、4言語の `hreflang`、ローカライズされた JSON-LD をそれぞれ持ち、`sitemap.xml` が4言語を宣言し、`robots.txt` がそれを指す。

## ファイル構成

```
index.html                     唯一の中国語ソース文案 + 4言語辞書（data-i18n / data-i18n-alt）
en/ ja/ ko/index.html          スクリプト生成、手動編集禁止
assets/crab-ink.png|.webp       Hero の手描き線画（WebP 優先、PNG をフォールバック）
assets/crab-crop.png|.webp      02節の模式図
assets/cover.png               1200×630 のソーシャルカバー（PNG のまま）
favicon.svg                    サイトアイコン
scripts/build-i18n.mjs         index.html から3つの言語ページを生成
scripts/verify-i18n.mjs        4言語の一貫性 / SEO / 画像 / インタラクションフックの検証 + 36組の故障注入
.githooks/pre-commit,pre-push  コミットと push の前に検証を強制実行
CHANGELOG.md / PITFALLS.md     変更の記録と陥った罠の記録
```

## 文案を変更した後

中国語は `index.html` のみを変更する（本文と4言語辞書がその中にある）。**`en/`、`ja/`、`ko/` を直接編集しないこと**：

```bash
node scripts/build-i18n.mjs     # 3つの言語ページを再生成
node scripts/verify-i18n.mjs    # 検証。VERIFY OK かつ 36/36 の故障注入がすべて赤判定であること
```

検証の対象：65個の `data-i18n` ノード / 2個の画像 alt が4言語で揃っており、ソースページと文字単位で一致していること；生成ページの `html lang`、`body data-lang`、タイトル、説明、`canonical`、`og:locale`、JSON-LD の言語とキーワード、言語リンクの相対パス；WebP ソース + PNG フォールバック + 実ファイルの存在；ホットスポット、投票、3秒長押しなどのインタラクションフック；`sitemap.xml` の4言語入口と `robots.txt`。故障注入では辞書、ノード、言語、メタデータ、画像パス、フック、ストレージ禁止をわざと壊し、各アサーションが本当に赤判定になることを確認する。

ローカルでフックを一度だけ設定する（検証を通過しないとコミットも push も不可）：

```bash
git config core.hooksPath .githooks
git config --local user.email "dujeongil-galaxy@users.noreply.github.com"
```

## ローカルプレビュー

```bash
python -m http.server 8000
# http://localhost:8000/  ·  /en/  ·  /ja/  ·  /ko/
```

フレームワークなし、サードパーティ製ライブラリなし、ネットワークリクエストなし、localStorage なし、トラッキングなし。画像はローカルの WebP + PNG 二系統。線画は `mix-blend-mode: multiply` で紙面に溶け込み、紙の質感はインライン SVG のノイズから生まれる。

## コンテンツの境界

本文の事実は[元動画](https://v.douyin.com/_crAN8OEfns/)のナレーションからの転述である。甲殻類が「痛み」を経験するかについては学術的にはいまだ議論があり、本ページは定論を主張せず、飼育、調理、法律の助言も構成しない。映像とナレーションは動画アカウント「娱姐木婉清」に帰属し、本ページの文章は独自の整理とコメントである。

## 変更の記録

変更とコミット番号は [CHANGELOG.md](./CHANGELOG.md) を、陥った罠は [PITFALLS.md](./PITFALLS.md) を参照。現在の作業ツリーは `8c498d5` を基にエンジニアリングを整えたもので、まだコミットも push もされていない。

## 推荐

VPN机场推荐：

https://47.112.97.173:8000/register?aff=v17mHNYv

备用线路：

https://43.129.78.33:8000/register?aff=v17mHNYv · https://74.82.196.10:8000/register?aff=v17mHNYv

点击[这里](https://github.com/dujeongil-galaxy)关注我的其他项目
