# dsh-store-replenish

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

로컬 파일에서 매장-SKU 보충 제안, 매장별 보충 계획, 수식 인젝션 방지가 적용된 보충 CSV를 생성합니다.

![dsh-store-replenish 도구 카드](docs/assets/dsh-store-replenish-tool-card-2026-12-13.png)

## 개요

`dsh-store-replenish`는 리테일 체인 및 다매장 재고 운영 팀을 위한 로컬 DeepSeek Harness(DSH) 플러그인입니다. 10열 매장-SKU 판매·재고 CSV를 읽어 MOQ 단위로 올림한 보충 수량을 계산하고 품절 및 장기 재고 위험을 표시하며, 긴급도 순으로 집계한 매장별 계획과 표준 13열 CSV를 내보냅니다.

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin add dsh-store-replenish
```

### 2. 내장 샘플로 실행

DeepSeek Harness 채팅에서 다음과 같이 요청하세요:

> Using the bundled 2-store × 8-SKU sales and inventory CSV, calculate 30-day replenishment suggestions, summarize per-store plans, and export the replenishment CSV.

플러그인은 `samples/quickstart/input/store-replenish.csv`를 읽어 품절 위험을 표시하고 `$DSH_HOME/dsh-store-replenish/exports/`에 보충 CSV를 내보냅니다.

![dsh-store-replenish 빠른 시작 예시](docs/assets/quickstart.png)

## 핵심 기능

- **결정적 보충 계산**: `replenish_suggest`는 `target = avg_daily * (cycle_days + safety_days)`를 계산해 `stock_qty + in_transit`를 차감한 뒤 `moq`의 정수 배수로 올림합니다.
- **재고 위험 플래그**: `stockout_now`, `stockout_risk`, `slow_moving`(재고 회전 일수 > 60일)을 자동으로 태그합니다.
- **우선순위 정렬 매장 계획**: `replenish_plan`은 매장별로 집계하고 `stockout_now` → `stockout_risk` → 보충 금액 → 매장명 순으로 정렬합니다.
- **수식 안전 CSV 내보내기**: `replenish_export`는 고정 13열 CSV(`include_zero` 기본값 `false`)를 작성하고 스프레드시트 수식 접두사를 중화하며 `sha256` 해시를 반환합니다.

## 동작 방식

런타임 의존성이 전혀 없는 완전 오프라인 구조로, 영문 헤더와 중문 별칭을 모두 지원하는 10열 CSV를 파싱해 SKU별 부족량과 위험 태그를 계산하고 매장 합계를 집계해 로컬 내보내기 디렉터리에 검증된 CSV를 저장합니다.

![dsh-store-replenish 워크플로](docs/assets/dsh-store-replenish-flow-v5-light.svg)

## 명령어, 도구 및 UI

| 도구 | 위험 수준 | 용도 |
|---|---|---|
| `replenish_suggest` | R0 (읽기 전용) | 지정된 `window_days` 기준으로 SKU별 보충 수량 및 위험 플래그 계산 |
| `replenish_plan` | R0 (읽기 전용) | 품절 긴급도와 금액 순으로 매장별 보충 주문 집계 |
| `replenish_export` | R1 (로컬 쓰기) | 고정 13열 CSV를 로컬 내보내기 디렉터리에 저장하고 `sha256` 반환 |

전체 CSV 스키마, 계산식 및 오류 코드는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

별도 설정 파일 없이 바로 사용할 수 있습니다. 기본 내보내기 루트(`$DSH_HOME/dsh-store-replenish`)를 변경하려면 환경 변수 `DSH_STORE_REPLENISH_HOME`을 설정하세요. 자세한 내용은 [docs/configuration.md](docs/configuration.md)에 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 오프라인**: 네트워크 요청을 보내지 않으며 외부 ERP/POS API에 연결하지 않습니다.
- **입력 크기 제한**: 최대 **20 MB**의 CSV 파일을 지원합니다.
- **경로 격리 및 CSV 안전성**: 내보내기는 `$DSH_HOME/dsh-store-replenish/exports/`로 제한되며 스프레드시트 수식 중화가 적용됩니다.
- **즉시 실패 검증**: 잘못된 수량(`E_REPL_QTY`), 형식 오류 행(`E_REPL_CSV_ROW`), 빈 파일(`E_REPL_EMPTY`), 잘못된 경로(`E_REPL_PATH_INVALID`)는 즉시 오류를 반환합니다.

## 호환성

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node.js `^24.22.3 || >=26.13.1` · 런타임 의존성 없음
<!-- /automd:compat -->

## 확장 및 고급 사용법

- `window_days`(`1–3650`, 기본값 `30`)를 조정해 프로모션 급증 수요와 평시 수요를 비교할 수 있습니다.
- 발주량이 0인 행을 포함한 전체 SKU 스냅샷이 필요하면 `replenish_export`에 `include_zero: true`를 전달하세요.
- 내보낸 CSV는 하위 발주 또는 승인 시스템에 바로 연동할 수 있습니다.

## FAQ

**Q: 중국어 CSV 열 헤더도 지원하나요?**
A: 예. 필수 10개 열 모두 표준 영문 헤더와 중국어 별칭을 지원합니다([docs/configuration.md](docs/configuration.md) 참고).

**Q: 단가를 정수 센트(`unit_price_cents`)로 저장하는 이유는 무엇인가요?**
A: 정수 단위를 사용하면 부동소수점 반올림 오차 없이 매장별 총액을 정확하게 합산할 수 있습니다.

**Q: 보충 수량이 0인 SKU가 내보낸 CSV에서 제외되는 이유는 무엇인가요?**
A: `include_zero` 기본값이 `false`이기 때문입니다. 모든 SKU를 포함하려면 `include_zero: true`로 설정하세요.

## 생태계 및 상호운용성

- `dsh-table-ingest` 등 PerryLink 리테일·표 정리 DSH 플러그인과 연계해 다형식 운영 스프레드시트를 정규화한 뒤 매장 보충을 계산할 수 있습니다.
- 전체 99개 PerryLink DSH 플러그인은 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

`pnpm run check`는 `pnpm run lint && pnpm run typecheck && pnpm test && pnpm run check:readmes && pnpm gate`를 실행합니다.

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
<!-- /automd:footer -->
