# 청구 대조관 — Contract Bill Guard

**약속한 조건과 다른 청구만 짚어 알립니다.**

계약서·견적서에는 단가·수량·할인·무료기간·자동갱신 철회 기한·위약금 조항이 적혀 있지만, 실제 청구서·명세서·인보이스는 그 옆에 놓고 한 줄씩 맞대 보지 않으면 어디가 다른지 눈에 띄지 않습니다. 청구 대조관은 한 달치 청구서와 그 거래처의 **계약·약속 조건**을 받아 ① **약속과 다른 청구**(단가·수량 초과 · 약속된 할인 누락 · 미합의 추가 항목 · 무료 기간 중 과금 · 자동갱신 철회 임박 · 이중 청구 · 약정 외 위약금)만 근거 조항과 **이의제기 메일 초안**과 함께 알림으로 올리고 ② 계약과 같은 청구(일치 · 할인 정상 적용 · 사전 승인 추가분 · 무료 기간 0원 · 약정 내 일할 정산 · 부가세 표기 차이)는 이유와 함께 **조용히 통과**시키며 ③ 런북 밖의 **판단 갈림**(소액 반올림·환율 차 · 명시 안 된 부대비용 · 모호한 실비 항목)은 지우지 않고 사람에게 묻습니다.

- 라이브 데모: **https://changgi.github.io/contract-bill-guard/** (GitHub Pages, 브라우저 안에서 결정적으로 실행 — 서버 없음)
- 벤치마크 전문: [BENCHMARK_REPORT.md](BENCHMARK_REPORT.md)
- 증빙: [EVIDENCE.md](EVIDENCE.md)

> 2026 LangChain Personal Agent Hackathon 심사 총평(타산지석)의 5대 필승 구조를 그대로 구현한 10대 프로젝트 중 **4호**. 모티브는 “그때 그 약속 + 웨딩 가드” — 그때 계약서에 적은 약속을 청구서가 지켰는지 대조한다.

---

## 30초 데모 (화면에 그대로 있는 순서)

1. **대조** 탭 — 청구서 32장(단가·수량 초과 5 · 할인 누락 5 · 미합의 추가 항목 5 · 자동갱신·무료기간·이중·위약금 5 · 조용히 통과할 청구서 6 · 판단 갈림 3 · 복합 3). 기본 B30을 열면 계약 조건(연간 10% 할인·사전 승인 추가분)과 청구 라인 4줄이 나란히 있고, **할인 누락(L1)과 단가 초과(L2) 2건만 알림**으로 올라오며 계약과 같은 L3·사전 승인된 L4는 이유와 함께 조용히 통과합니다.
2. **HITL 승인/거절** — 알림 카드마다 `청구처에 보낼 이의제기 메일 초안`이 붙어 있고, `타당 · 이의제기 초안 승인` 또는 `거절…` → 사유 선택(반올림·환율 차는 알리지 않음 / 명시 안 된 부대비용은 알리지 않음 / 이 유형의 판단 갈림은 알리지 않음 / 이 라인만 넘어감) → `거절하고 회귀시험 돌리기`.
   - B29의 모호한 실비 항목(판단 갈림)을 “이 라인만 넘어감”으로 거절 → 과거 32개 청구서 회귀시험 **오탐 1 → 0 · 미탐 0** 통과 → 규칙 `R-4` 활성화, 알림 0건.
   - B16의 자동갱신 철회 마감(D-1) 알림을 거절 → 회귀시험에서 **미탐 1건**(진짜 알림을 놓침) → 규칙 **차단**.
3. **재생** 탭 — 청구서 정규화부터 HITL 승인 요청까지 9단계 도구 호출(`normalize_billing` → `parse_contract_terms` → `match_lines` → `extract_signals` → `assess_amounts` → `match_runbook` → `classify_charge` → `apply_policy` → `escalate_hitl`)과 각 단계의 데이터를 타임라인으로 재생합니다.
4. **규칙** 탭 — 활성 규칙, 차단된 후보(놓치게 되는 정답 라인 목록), 스크립트 학습 기록 3건, 내가 내린 결정 기록.
5. **벤치마크** 탭 — Baseline · 에이전트 기본 · 에이전트 학습 후 비교표, 7회 반복 분산, 청구서별 FP/FN.

---

## 실측 결과 (단순 Baseline 대비 · 같은 32개 청구서 · 7회 반복)

| 시스템 | 정밀도 | 재현율 | F1 | TP | FP | FN | 오알람률 | 지연 중앙(ms) | p95(ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 단순 Baseline (합계 금액 비교) | 0.205 | 0.692 | 0.316 | 18 | 70 | 8 | 79.5% | 0.00 | 0.00 |
| 에이전트 · 기본 규칙 | 0.788 | 1.000 | 0.881 | 26 | 7 | 0 | 21.2% | 0.05 | 0.15 |
| **에이전트 · 학습 규칙 후** | **0.963** | **1.000** | **0.981** | **26** | **1** | **0** | **3.7%** | **0.05** | **0.08** |

- 코퍼스: **시나리오 32개 · 정답 청구 이슈 26건 · 라인 128건** · 7회 반복(시스템마다 224회 실행). 판단은 결정적이라 정밀도·재현율은 회차마다 같고 지연만 달라진다.
- 에이전트는 기본 규칙만으로 정답 청구 이슈 26건을 모두 잡습니다(미탐 0). 남은 오탐 7건은 모두 **판단 갈림**(반올림·환율 차 3 · 명시 안 된 부대비용 3 · 모호한 실비 항목 1)이고, 사람의 거절 2건이 규칙이 되어 6건이 내려가 **1건**이 남습니다.
- 사람이 거절한 3번째 사유(자동갱신 철회 마감을 넘기려는 시도)는 회귀시험에서 미탐 1건이 생겨 **차단**되었습니다 — “미탐 0건 + 오탐 감소”를 모두 만족해야만 규칙이 활성화됩니다.
- Baseline은 청구서 공급가액이 계약서 정가 합계와 다르면 라인 4개를 모두 의심으로 올립니다. 그래서 할인 누락(총액이 정가 그대로), 자동갱신 철회 임박, 무료 기간 과금 8건을 놓치고(미탐 8), 조용히 통과할 할인 적용·승인 추가분·무료 0원·일할 정산·판단 갈림의 라인까지 오탐 70건으로 냅니다. 자세한 정의·산식·청구서별 표는 [BENCHMARK_REPORT.md](BENCHMARK_REPORT.md).

---

## 5대 필승 구조 ↔ 이 저장소

| # | 원칙 | 구현 |
| --- | --- | --- |
| 1 | **초선명 고통 1점** | “약속한 조건과 다른 청구만 알림” 하나만. 자동 결제 차단·분쟁 메일 자동 발송·법무 자문은 하지 않는다 |
| 2 | **Quiet vs Alert + HITL** | `engine/triage.js` 의 9단계 상태 머신 파이프라인(런북 Q1–Q6 조용히 · W1–W7 알림 · G1 판단 갈림) + 카드별 승인/거절 UI·API(`POST /api/decide`) + 이의제기 메일 초안 |
| 3 | **거절 이유 → 규칙화 → 과거 회귀시험** | `engine/policy.js` — `buildRuleCandidate` → `validateCandidate`(32개 청구서 전체에 적용해 전/후 비교) → 미탐 0 & 오탐 감소일 때만 `active`, 아니면 `blocked` + 차단 사유 |
| 4 | **Baseline 대비 실측 + 다회 반복** | `engine/baseline.js`(합계 금액 비교) vs 에이전트. `scripts/benchmark.mjs` 7회 반복 → `reports/benchmark.json` → [BENCHMARK_REPORT.md](BENCHMARK_REPORT.md) |
| 5 | **Trace + Replay 웹 UI + 표준 100점** | 9단계 trace 를 남기고 재생 화면에서 타임라인·스테이지로 재생. `agentic-repo-standard` lint 100.0 · run PASS |

---

## 판단 파이프라인 (9단계 · 상태 머신)

```
한 청구서 ─▶ 1 normalize_billing     ─ 청구서·계약 정규화 · 공급가/부가세/합계 검산             [ingested → normalized]
           ─▶ 2 parse_contract_terms ─ 약속 항목·할인·무료기간·승인 추가분·자동갱신·위약금 조항   [normalized → parsed]
           ─▶ 3 match_lines          ─ 청구 라인 ↔ 계약 항목 매칭(같은 이름)                     [parsed → matched]
           ─▶ 4 extract_signals      ─ 단가 초과·수량 초과·할인 누락·무료기간·이중·위약금·일할 신호   [matched → signalized]
           ─▶ 5 assess_amounts       ─ 기대 금액 대비 차액과 심각도 평가                          [signalized → scored]
           ─▶ 6 match_runbook        ─ Q1–Q6(조용히) · W1–W7(알림) · G1(판단 갈림)                [scored → triaged]
           ─▶ 7 classify_charge      ─ Quiet(조용히 통과) vs Alert(알림) vs 판단 갈림              [triaged → policy_checked]
           ─▶ 8 apply_policy         ─ 학습 규칙으로 알림을 조용히 통과로                           [policy_checked → closed]
           ─▶ 9 escalate_hitl        ─ 남은 알림을 이의제기 메일 초안과 함께 사람 승인 요청          [policy_checked → alert_pending]
```

- **상태 머신**: 라인 하나가 `ingested → normalized → parsed → matched → signalized → scored → triaged → policy_checked → alert_pending | closed` 로만 전이합니다. 표에 없는 전이는 `walkStates` 가 거부합니다. HITL 승인·거절 뒤에는 `alert_pending → approved | rejected`.
- **런북**: 조용히 통과 — Q1 계약과 일치 · Q2 할인 정상 적용 · Q3 사전 승인 추가분 · Q4 무료 기간 정상 0원 · Q5 약정 내 일할 정산 · Q6 부가세 표기 차이. 알림 — W1 단가·수량 초과 · W2 할인 누락 · W3 미합의 추가 항목 · W4 무료 기간 중 과금 · W5 자동갱신 철회 임박(5일 안) · W6 이중 청구 · W7 약정 외 위약금. 판단 갈림 — G1(반올림·환율 차 · 명시 안 된 부대비용 · 모호한 실비 항목).
- **채점**: 예측은 `alerts[]`(알림 후보 + 판단 갈림), 정답은 `mustFlag`. 라인과 알림 유형이 모두 같아야 TP.

---

## 실행·검증

```bash
npm test                                           # 단위 시험 55개 (node:test)
node scripts/benchmark.mjs --gate --no-write       # 벤치마크 게이트 6/6
node scripts/benchmark.mjs                         # 7회 반복 → reports/benchmark.json · .js
python3 scripts/verify_doc_sync.py --gate          # 문서 수치 ↔ 실측 대조
HOST=127.0.0.1 PORT=8787 node server/server.mjs    # 로컬 서버 + 정적 화면
python3 tests/e2e_ui.py --base http://127.0.0.1:8787 --shots docs/screenshots   # 화면 E2E 37검사
python3 <ai-dev-toolkit>/skills/agentic-repo-standard/scripts/repo_standard.py lint --project .
python3 <ai-dev-toolkit>/skills/agentic-repo-standard/scripts/repo_standard.py run --project . --out .verify
```

- 브라우저 화면은 GitHub Pages 정적 호스팅에서 서버 없이 돌아갑니다(외부 요청 0, iPhone Safari 호환, 판단·학습 기록은 `localStorage` 키 `contract-bill-guard-state-v1`).
- 의존성 0 — Node 20+ 표준 라이브러리와 브라우저 표준 API 만 씁니다. 외부 LLM·네트워크 호출이 없습니다.
- 구조: `engine/{triage,policy,evaluate,baseline,text,lexicon}.js` · `data/scenarios.js` · `app/{app.js,styles.css}` · `index.html` · `server/server.mjs` · `tests/` · `scripts/` · `docs/`.
- 화면 파일: `index.html`, `app/app.js`, `app/styles.css`, `reports/benchmark.js`, `data/scenarios.js`, `engine/*.js` — 모두 상대 경로 ES 모듈.

## 라이선스

MIT — [LICENSE](LICENSE)
