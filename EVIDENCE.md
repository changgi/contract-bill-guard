# EVIDENCE — 청구 대조관 (contract-bill-guard) 4호

> 2026-12-25 실측 증빙. 모든 수치는 직접 돌려 얻은 값이며, 재현 명령을 함께 적는다.
> 저장소: https://github.com/changgi/contract-bill-guard · 라이브: https://changgi.github.io/contract-bill-guard/

## 1. 한눈에

| 확인 | 결과 | 근거 |
| --- | --- | --- |
| 벤치마크 (32개 청구서 · 라인 128건 · 정답 청구 이슈 26건 · 7회 반복) | Baseline F1 **0.316** → 에이전트 기본 **0.881** → 학습 규칙 후 **0.981** · 미탐 **0** | `BENCHMARK_REPORT.md` · `reports/benchmark.json` · `node scripts/benchmark.mjs --gate --no-write` |
| 거절 → 규칙 → 회귀시험 | 3건 중 2건 활성(R-1 반올림·환율 차 오탐 7→4, R-2 명시 안 된 부대비용 4→1, 미탐 0) · 1건 차단(R-3 미탐 1) | `BENCHMARK_REPORT.md §4` · `tests/policy.test.mjs` |
| 단위 시험 | **55 / 55** 통과 | `npm test` |
| 화면 E2E (Chromium) | 로컬 **37 / 37** · 라이브 **37 / 37** | `python3 tests/e2e_ui.py --base …` · `docs/screenshots/e2e-results.json` · `e2e-results-live.json` |
| `agentic-repo-standard` lint | **PASS 100.0 / 100** (RS-1~RS-10 전부) | `python3 …/repo_standard.py lint --project .` |
| `agentic-repo-standard` run | **PASS** · 체크 7/7 · 기동 214ms (`ready_ms` 한도 1500) | `docs/verify-report.json` · `.verify/` |
| 문서-수치 대조 | **55 / 55** 통과 · 어긋남 0 | `python3 scripts/verify_doc_sync.py --gate` |
| AI 티 정적 스캔 (`slop_scan.py`) | 파일 11 · **fail 0 · warn 0 · info 0** (신호 0) | `python3 …/design-md/scripts/slop_scan.py check --path .` |
| UI Craft 감사 (`audit_ui_craft.py`, 로컬 · 라이브) | **100.0 A+** · core 6/6 · extended 9/9 · release gate ok (failed 0 · warned 0) | 로컬 `--url http://127.0.0.1:8787/` (`docs/ui-craft-local.json`) · 라이브 `--url https://changgi.github.io/contract-bill-guard/` (`docs/ui-craft-live.json`) |
| GitHub Actions CI | **success** — run `51767250067` (커밋 `7abe16a`, 잡 6초) · `51767978441` (증빙 커밋 `ea4f9c8`, 잡 7초) | https://github.com/changgi/contract-bill-guard/actions/runs/51767978441 |
| GitHub Pages | **success** — pages build `51767720157` (`7abe16a`) · `51767977048` (`ea4f9c8`) · 라이브 `/` **200**, 13,777 B · `/app/app.js` 200 · `/reports/benchmark.js` 200 · og-cover 200 | https://changgi.github.io/contract-bill-guard/ |

## 2. 벤치마크 실측 (7회 반복 평균 · 시스템당 224회 실행)

| 시스템 | 정밀도 | 재현율 | F1 | TP | FP | FN | 오알람률 | 지연 중앙(ms) | p95(ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 단순 Baseline (합계 금액 비교) | 0.205 | 0.692 | 0.316 | 18 | 70 | 8 | 79.5% | 0.00 | 0.00 |
| 에이전트 · 기본 규칙 | 0.788 | 1.000 | 0.881 | 26 | 7 | 0 | 21.2% | 0.05 | 0.15 |
| **에이전트 · 학습 규칙 후** | **0.963** | **1.000** | **0.981** | **26** | **1** | **0** | **3.7%** | **0.05** | **0.08** |

- 코퍼스 32개 청구서 · 라인 128건 · 정답 청구 이슈 26건: 단가·수량 초과 5 · 할인 누락 5 · 미합의 추가 항목 5 · 자동갱신·무료기간·이중·위약금 5 · 조용히 통과할 청구서 6 · 판단 갈림 3 · 복합 3. 정답 유형 = overcharge 7 · discount 6 · unauthorized 6 · auto_renew 2 · free_period 2 · double_bill 2 · penalty 1.
- 7회 반복에서 정밀도·재현율·F1 은 매번 같았다(결정적). 지연만 달라졌다: 학습 후 평균 0.06ms ± 0.04ms, 최소 0.05 · 최대 0.48 · 중앙 0.05 · p95 0.08. Baseline 평균 0.003ms ± 0.024ms.
- 학습 후 남은 오탐 1건 = B29 L4 “현장 교통비” 모호한 실비 항목(판단 갈림).
- 게이트(`--gate`) 통과 기준 6개: 재현율 1 · 정밀도 ≥ 0.95 · Baseline F1 + 0.25 초과 · 기본 규칙 대비 학습 효과 · Baseline 에 미탐 존재 · 학습 2건 활성/1건 차단 — 6/6 PASS.

## 3. 거절 → 규칙 → 회귀시험 (화면에서 직접 확인한 흐름)

| # | 화면 시나리오 | 거절 사유 | 회귀시험 결과 | 판정 |
| ---: | --- | --- | --- | --- |
| 1 | B27 해외 CDN 환율 정산 +40원 | 반올림·환율 차는 알리지 않음 | 오탐 7 → 4 (−3) · 미탐 0 | R-1 활성화 |
| 2 | B28 원격 접속 장비 대여료 | 명시 안 된 부대비용은 알리지 않음 | 오탐 4 → 1 (−3) · 미탐 0 | R-2 활성화 |
| 3 | B16 자동갱신 철회 마감 D-1 | 이 라인만 넘어감 | 오탐 1 → 1 (변화 없음) · **미탐 1** | R-3 차단 |

E2E 가 실제 Chromium 으로 같은 흐름을 몰았다: B29 모호한 실비 항목 거절 → “규칙 활성화 · 오탐 1 → 0 · 미탐 0” 표시, 알림 0건, 카드에 “학습 규칙으로 조용히 R-4”; B16 자동갱신 철회 마감 거절 → “규칙 차단 · 미탐 1건 — 규칙 차단” 표시와 놓친 라인(B16 · 자동갱신 철회 마감 D-1 — 라인 L1) 목록.

## 4. 화면 증빙 (docs/screenshots/)

| 파일 | 무엇을 보여 주나 |
| --- | --- |
| `01-triage-desktop.png` | 대조 첫 화면(1440px) — 기본 B30 자동 대조: 계약 조건 상자(연간 10% 할인·사전 승인 추가분)와 청구 라인 4건, 알림 2건(할인 누락 L1 · 단가 초과 L2) + 조용히 통과 2건(L3 일치 · L4 승인 추가분), 대조 표와 이의제기 메일 초안 |
| `02-hitl-approved.png` | B30 할인 누락 알림을 “타당 · 이의제기 초안 승인”으로 승인 → 승인한 이의제기 초안 목록으로 이동, 초안 유지 |
| `03-reject-reasons.png` | B29 모호한 실비 항목 알림의 거절 사유 선택 상자(4가지 사유 + 메모) |
| `04-rule-activated.png` | B29 거절 → 회귀시험 통과(오탐 1 → 0 · 미탐 0) → R-4 활성화, 카드가 학습 규칙으로 내려가고 알림 0건(“조용한 청구서”) |
| `05-rule-blocked.png` | B16 자동갱신 철회 마감 거절 → 미탐 1건으로 규칙 차단, 차단 사유와 해지 의사 회신 초안 표시 |
| `06-replay.png` | 재생 화면 — B30 9단계 타임라인(match_runbook 단계 선택)과 단계 데이터 |
| `07-rules.png` | 규칙 화면 — 활성 R-1·R-2·R-4, 차단 R-3·R-5, 스크립트 학습 기록 3건, 결정 기록 |
| `08-benchmark.png` | 벤치마크 화면 — 3시스템 비교표, F1 막대, 코퍼스 구성, 7회 반복, 청구서별 FP/FN, 학습 표 |
| `09-how.png` | 작동 방식 — 5대 필승 구조 · 9단계 상태 머신 파이프라인 · 한계 |
| `10-triage-390.png` | 390px 좁은 화면 — 가로 넘침 0 |
| `og-cover.png` | 1200×630 공유 카드(og:image) |
| `e2e-results.json` · `e2e-results-live.json` | 로컬·라이브 E2E 원시 결과 |

## 5. 저장소 · 커밋 · 배포

- 저장소: https://github.com/changgi/contract-bill-guard (public, MIT)
- 커밋: `4a5faba` v1.0.0 (48파일) → `7abe16a` Add CI workflow (GitHub 웹 편집기로 추가된 워크플로) → `ea4f9c8` 실측 증빙 통합 (이 문서·라이브 E2E·ui-craft 결과) → 최종 커밋은 드라이브 백업 경로만 갱신
- CI: `.github/workflows/ci.yml` — 구문 검사 → `npm test`(55) → `node scripts/benchmark.mjs --gate --no-write` → `python3 scripts/verify_doc_sync.py --gate` → 서버 `/api/health`·`/`·`/app/app.js` 200·`/api/scenarios`. run `51767250067` (`7abe16a`) **success** (잡 6초) · `51767978441` (`ea4f9c8`) **success** (잡 7초).
- Pages: `main` / `/ (root)` (Deploy from a branch) — pages build `51767720157` (`7abe16a`) · `51767977048` (`ea4f9c8`) **success** 후 라이브 200(13,777 B). 라이브 E2E 37/37 통과(같은 Chromium, GitHub Pages 대상). 라이브 `audit_ui_craft.py` 100.0 A+ (failed 0 · warned 0).
- `agentic-repo-standard` 구성: `docs/PRODUCT.md` · `DESIGN.md` · `docs/SECURITY.md` · `.claude/skills/verify/SKILL.md` + `verify.recipe.json` · `docs/WEEKLY_MAINTENANCE.md` · `AGENTS.md` 절. lint 10/10 게이트 100.0, run 7/7 체크 PASS(기동 214ms, `ci_p90_minutes` 는 못 잼 N/A).

## 6. Google Drive 백업

- `peacle`(폴더 `17Bdq5_KlIoiXu69X8JAibyOWtTWMZ8dL`) 아래 `2026_타산지석4호_contract-bill-guard_20261225` 폴더(폴더 `1O4NU89viTHU4am-xOwqXsBiASo3_lBKi`, https://drive.google.com/drive/folders/1O4NU89viTHU4am-xOwqXsBiASo3_lBKi).
- 업로드 12파일: `contract-bill-guard_20261225.zip`(저장소 원문 52파일 + 스크린샷 + 실측, 3,892,520 B), `BENCHMARK_REPORT.md`, `EVIDENCE.md`, `README.md`, `benchmark.json`, 대표 스크린샷 7장(01·02·04·05·06·08·og-cover).

## 7. 확인하지 못한 것 · 경계

- `ci_p90_minutes` 예산은 `run` 이 직접 재지 못해 N/A 로 남겼다.
- 화면 E2E 는 레시피의 필수 체크가 아니다(Chromium 이 없는 CI 에서도 레시피가 통과해야 하므로). 로컬·라이브에서 따로 돌려 37/37 확인.
- 에이전트는 결정적 규칙 기반이라 구조화된 계약 조건(단가·수량·할인·무료기간·자동갱신·위약금)에 없는 의미 판단(약관 문구 해석 등)은 잡지 못한다. 런북 밖 신호는 “판단 갈림” 알림으로 사람에게 올림.
- GitHub App 권한 제한으로 저장소 생성·Pages 활성화·워크플로 파일 추가는 메인 에이전트의 브라우저 작업으로 처리된다(저장소 생성·Pages API 403 확인).
- 아직 하지 않은 것: 다른 타산지석 5~10호 프로젝트(각각 별도 핸드오프).
