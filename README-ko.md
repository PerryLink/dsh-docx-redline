# dsh-docx-redline

[Apache-2.0](LICENSE) · DSH Plugin

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness(DSH)용 오프라인 OOXML(`.docx`) 구조 검사, 문단 레드라인 비교, 단일 런 정확 텍스트 치환 및 관계 무결성 검증 플러그인입니다.

![dsh-docx-redline 도구 카드](docs/assets/dsh-docx-redline-tool-card-2026-12-13.png)

## 개요

`dsh-docx-redline`은 `.docx` 계약서·문서 아카이브용 6개 결정적 로컬 도구를 제공합니다: ZIP 파트별 SHA-256 및 13개 구조 카운트, 라운드트립 무차이 검증, LCS 문단 텍스트 비교, 단일 `w:t` 런 fail-closed 치환, 변경 추적(`w:ins`/`w:del`) 요약, `document.xml.rels` 관계 무결성 점검.

## 빠른 시작

1. DSH 워크스페이스에 설치:

```bash
dsh plugin --profile <name> add dsh-docx-redline
```

2. 빌드 및 내장 샘플 실행:

```bash
pnpm build && node samples/quickstart/run.mjs
```

3. 첫 대화 예시: `./contract-v1.docx를 doc_inspect로 점검하고 ./contract-v2.docx와 redline_diff로 비교해 줘`.

![dsh-docx-redline 빠른 시작 예시](docs/assets/quickstart.png)

## 핵심 기능

- **파트별 검사 및 중복 제거**: `doc_inspect`가 모든 ZIP 파트의 SHA-256과 13개 구조 지표를 계산하고 `originals/`에 중복 없이 저장합니다.
- **라운드트립 검증**: `doc_roundtrip`이 아카이브를 복사·해제 비교해 `zero_diff`와 `parts_compared`를 반환합니다.
- **LCS 문단 레드라인 비교**: `redline_diff`가 두 문서의 문단 텍스트 차이를 계산합니다.
- **Fail-Closed 단일 런 치환**: `doc_replace_text`는 단일 `w:t` 런 정확 일치 시에만 치환하여 `outputs/`에 저장합니다.
- **변경 추적 요약 및 관계 감사**: `doc_change_summary`와 `doc_relationship_check`를 제공합니다.

## 작동 방식

![dsh-docx-redline 워크플로](docs/assets/dsh-docx-redline-flow-v5-light.svg)

`fflate`로 ZIP 폭탄 제한 하에 메모리 해제하고 `fast-xml-parser`와 `zod`로 검증합니다. 입력은 `DSH_DOCX_INPUT_ROOTS` 내로 `realpath` 제한되며 출력은 `DSH_DOCX_HOME` 하위에 격리됩니다.

## 명령어, 도구 및 UI

6개 도구를 등록합니다(Web UI·슬래시 명령 없음):

| 도구명 | 위험 수준 | 역할 |
| --- | --- | --- |
| `doc_inspect` | R1(로컬 쓰기) | 파트별 SHA-256 및 13개 구조 카운트 계산 및 중복 제거 저장 |
| `doc_roundtrip` | R1(로컬 쓰기) | 복사·해제 비교로 `zero_diff` 검증 |
| `redline_diff` | R0(읽기 전용) | LCS 기반 문단 일반 텍스트 차이 계산 |
| `doc_replace_text` | R1(로컬 쓰기) | 단일 `w:t` 런 정확 치환 및 `outputs/` 저장 |
| `doc_change_summary` | R0(읽기 전용) | `w:ins`/`w:del` 변경 추적 및 작성자 집계 |
| `doc_relationship_check` | R0(읽기 전용) | `document.xml.rels` 참조 무결성 검증 |

자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

Schemastery 키는 없으며 환경 변수로 제어합니다:

| 환경 변수 | 기본값 | 설명 |
| --- | --- | --- |
| `DSH_DOCX_HOME` | `$DSH_HOME/storages/dsh-docx-redline` | `originals/`, `roundtrip/`, `outputs/` 저장 루트 |
| `DSH_DOCX_INPUT_ROOTS` | 현재 작업 디렉터리(`cwd`) | `realpath` 검증이 적용되는 허용 입력 루트 목록 |

상세 설정은 [docs/configuration.md](docs/configuration.md)에 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인 전용**: 외부 네트워크 호출 없음.
- **ZIP 한도**: 최대 1,000개 항목, 항목당 4 MB, 총 해제 32 MB, 1 MB 초과 항목 압축비 100 이하.
- **알려진 범위**: `redline_diff`는 일반 텍스트 LCS 차이만 반환하며 OOXML 변경 마크업을 기록하지 않습니다. `doc_replace_text`는 0건·다중·크로스 런 일치 시 실패합니다.

## 호환성

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` · License: Apache-2.0
<!-- /automd:compat -->

런타임 의존성: `fast-xml-parser`, `fflate`, `zod`.

## 확장 및 고급 사용법

- **계약 감사 파이프라인**: `doc_inspect`, `doc_relationship_check`, `doc_replace_text`를 순서대로 연계합니다.
- **프로젝트별 격리**: `DSH_DOCX_INPUT_ROOTS`와 `DSH_DOCX_HOME`을 작업 공간별로 분리합니다.

## FAQ

**`doc_replace_text`가 크로스 런 오류를 내는 이유는?**
Word가 서식·이력 때문에 구문을 여러 `w:t` 런으로 나누므로, 서식 손상을 막기 위해 fail-closed로 거부합니다.

**`redline_diff`가 변경 추적이 포함된 `.docx`를 생성하나요?**
아니요. 읽기 전용 도구이며 LCS 문단 텍스트 차이만 반환합니다.

**같은 파일로 `doc_inspect`를 반복 실행하면 중복 저장되나요?**
아니요. 전체 아카이브 SHA-256 기준으로 중복 제거됩니다.

## 생태계 및 상호 운용성

`dsh-contract-suite`, `dsh-legal-clause`, `dsh-deliverables`와 함께 사용할 수 있습니다. 카탈로그: [docs/family.md](docs/family.md).

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
<!-- /automd:footer -->
