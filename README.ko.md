> 언어: **한국어** · [中文](README.md) · [English](README.en.md) · [日本語](README.ja.md)
> **README 동기화 규칙(2026-12-05 추가, 장기 유효)**: 중국어 README를 업데이트하면 다른 언어 README(English / 日本語 / 한국어)도 같은 변경에서 번역 및 업데이트해야 합니다. 중국어 원문만 수정하고 번역을 이전 버전으로 남기는 것은 허용되지 않습니다.
> **CI 푸시 규칙(2026-12-07 추가, 장기 유효)**: 푸시하기 전에 반드시 로컬에서 전체 검증을 실행하고 CI 검사가 모두 통과(초록)한 것을 확인한 뒤 푸시하세요. 푸시 후에 검증하거나 CI가 빨간 뒤에 수정하는 것은 금지입니다. "푸시 후 문제"가 계속 이메일 알림을 유발합니다. README 변경도 4개 언어를 모두 동기화한 뒤 푸시하세요.
> **푸시 하드 룰(기계 강제, 2026-12-07 제정)**: 로컬 `.git/hooks/pre-push` 훅이 설치되어 있어 푸시할 때마다 전체 검증을 자동 실행합니다. 어떤 검사든 빨간이면 push는 즉시 거부됩니다 — 자율이 아니라 훅에 의한 강제입니다. `--no-verify`로 우회하거나 푸시 후에 검증하는 것은 금지입니다.


# 게는 통증을 느끼는가? 냄비에 넣기 전에

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

> 4개 언어 정적 관찰 노트: 갑각류가 실제로 통증을 느끼는지, 게를 인도적으로 죽이는 것이 가능한지, 공감이 보상인지 벌인지. 시작은 38초짜리 Douyin 공유였습니다.

갑각류의 통증에 관한 관찰 노트이며 4개 언어 정적 사이트입니다. 과학적 결론도 아니고 채식을 권하는 것도 아닙니다. 부엌 소리에 묻혔던 그 일을 다시 귀에 되돌려 놓을 뿐입니다.

제목과 설명에는 '게는 통증을 느끼는가' 같은 검색 질문을 앞에 두고 이미지 제목을 뒤로 물렸습니다. 4개 언어가 각각 독립된 `og:title` / `twitter:title`과 키워드를 가지므로 검색 엔진에 수록되기 쉽습니다.

## 4개 언어 진입점

| 언어 | 주소 |
| --- | --- |
| 중국어(유일한 원본 문안) | https://dujeongil-galaxy.github.io/crab-pain/ |
| English | https://dujeongil-galaxy.github.io/crab-pain/en/ |
| 日本語 | https://dujeongil-galaxy.github.io/crab-pain/ja/ |
| 한국어 | https://dujeongil-galaxy.github.io/crab-pain/ko/ |

모든 페이지는 **완전히 번역된 독립 HTML**이며 JavaScript를 꺼도 읽을 수 있습니다. 각 페이지에 `canonical`, `og:*`, 4개 언어 `hreflang`, 현지화된 JSON-LD가 있고, `sitemap.xml`이 4개 언어를 선언하며 `robots.txt`가 이를 가리킵니다.

## 파일 구조

```
index.html                     유일한 중국어 원본 문안 + 4개 언어 사전(data-i18n / data-i18n-alt)
en/ ja/ ko/index.html          스크립트 생성, 수동 수정 금지
assets/crab-ink.png|.webp      Hero 손그림 선화(WebP 우선, PNG 대체)
assets/crab-crop.png|.webp     02절 예시 그림
assets/cover.png               1200×630 소셜 커버(PNG 유지)
favicon.svg                    사이트 아이콘
scripts/build-i18n.mjs         index.html에서 세 언어 페이지 생성
scripts/verify-i18n.mjs        4개 언어 일관성 / SEO / 이미지 / 상호작용 훅 검증 + 36개 결함 주입
.githooks/pre-commit,pre-push  커밋과 푸시 전 검증 강제 실행
CHANGELOG.md / PITFALLS.md     변경 기록과 주의 사항 기록
```

## 문구를 수정한 뒤

중국어는 `index.html`만 수정하세요(본문과 4개 언어 사전이 모두 들어 있음). **`en/`, `ja/`, `ko/`를 직접 편집하지 마세요**:

```bash
node scripts/build-i18n.mjs     # 세 언어 페이지 다시 생성
node scripts/verify-i18n.mjs    # 검증. VERIFY OK여야 하고 36/36 결함 주입이 모두 실패로 판정되어야 함
```

검증 범위: 65개 `data-i18n` 노드 / 2개 이미지 alt가 4개 언어에 빠짐없고 원본 페이지와 글자 단위로 일치하는지; 생성 페이지의 `html lang`, `body data-lang`, 제목, 설명, `canonical`, `og:locale`, JSON-LD 언어와 키워드, 언어 링크 상대 경로; WebP 원본 + PNG 대체 + 실제 파일 존재 여부; 핫존, 투표, 3초 길게 누르기 등 상호작용 훅; `sitemap.xml`의 4개 언어 진입점과 `robots.txt`. 결함 주입은 사전, 노드, 언어, 메타데이터, 이미지 경로, 훅, 저장 금지 규칙을 일부러 망가뜨려 각 단언이 실제로 실패를 판정하는지 확인합니다.

로컬에서 훅을 한 번 설정합니다(검증을 통과하지 못하면 커밋이나 푸시가 허용되지 않습니다):

```bash
git config core.hooksPath .githooks
git config --local user.email "dujeongil-galaxy@users.noreply.github.com"
```

## 로컬 미리보기

```bash
python -m http.server 8000
# http://localhost:8000/  ·  /en/  ·  /ja/  ·  /ko/
```

프레임워크, 서드파티 라이브러리, 네트워크 요청, localStorage, 추적 코드가 없습니다. 이미지는 로컬 WebP + PNG 이중 소스입니다. 선화는 `mix-blend-mode: multiply`로 종이 면에 녹아들고, 종이 질감은 인라인 SVG 노이즈에서 나옵니다.

## 콘텐츠 경계

본문의 사실은 [원본 영상](https://v.douyin.com/_crAN8OEfns/)의 내레이션을 옮긴 것입니다. 학계에서는 갑각류가 '통증'을 경험하는지 여전히 논쟁이 있으므로, 이 페이지는 결정된 결론을 주장하지 않으며 사육, 요리, 법률 조언도 아닙니다. 화면과 내레이션은 영상 계정 '娱姐木婉清'에 귀속되며, 이 페이지의 문자는 직접 정리한 내용과 평론입니다.

## 변경 기록

변경 사항과 커밋 번호는 [CHANGELOG.md](./CHANGELOG.md)를, 겪은 문제는 [PITFALLS.md](./PITFALLS.md)를 참조하세요. 현재 작업 공간은 `8c498d5`를 기반으로 엔지니어링을 보완한 상태이며, 아직 커밋하거나 푸시하지 않았습니다.

## 推荐

VPN机场推荐：

https://47.112.97.173:8000/register?aff=v17mHNYv

备用线路：

https://43.129.78.33:8000/register?aff=v17mHNYv · https://74.82.196.10:8000/register?aff=v17mHNYv

点击[这里](https://github.com/dujeongil-galaxy)关注我的其他项目
