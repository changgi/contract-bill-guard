import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeBilling, classifyLine, deriveSignals, ruleMatches, buildDraft, STATE_MACHINE, RUNBOOK, RENEW_WINDOW_DAYS } from '../engine/triage.js';
import { SCENARIOS } from '../data/scenarios.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);
const line = (id, lid = 'L1') => sc(id).invoice.lines.find((l) => l.id === lid);
const fByLine = (res, lid) => res.findings.find((f) => f.lineId === lid);

test('RUNBOOK — 조용히 통과 Q1–Q6 · 알림 W1–W7 · 판단 갈림 G1 (14종)', () => {
  assert.equal(RUNBOOK.length, 14);
  assert.deepEqual(RUNBOOK.filter((r) => r.kind === 'quiet').map((r) => r.id), ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6']);
  assert.deepEqual(RUNBOOK.filter((r) => r.kind === 'alert').map((r) => r.id), ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7']);
  assert.equal(RUNBOOK.find((r) => r.id === 'G1').kind, 'gray');
  assert.equal(RENEW_WINDOW_DAYS, 5);
});

test('파이프라인 — trace 9단계 도구 호출이 순서대로 남는다', () => {
  const res = analyzeBilling(sc('B30'), { rules: [] });
  assert.equal(res.trace.length, 9);
  assert.deepEqual(res.trace.map((t) => t.tool), [
    'normalize_billing', 'parse_contract_terms', 'match_lines', 'extract_signals', 'assess_amounts',
    'match_runbook', 'classify_charge', 'apply_policy', 'escalate_hitl',
  ]);
  assert.equal(res.trace[0].data.arithmeticOk, true);
});

test('상태 머신 — 알림은 alert_pending, 조용히 통과는 closed 로 끝난다', () => {
  const res = analyzeBilling(sc('B30'), { rules: [] });
  for (const f of res.findings) {
    if (f.disposition === 'alert') assert.equal(f.state, 'alert_pending');
    else assert.equal(f.state, 'closed');
    assert.equal(f.states[0], 'ingested');
    for (let i = 1; i < f.states.length; i++) {
      const allowed = STATE_MACHINE.transitions[f.states[i - 1]];
      assert.ok(allowed.includes(f.states[i]), `${f.states[i - 1]} → ${f.states[i]}`);
    }
  }
});

test('B30 복합 — 할인 누락(L1) + 단가 초과(L2) 알림, 일치(L3)·사전 승인(L4) 조용히 통과', () => {
  const res = analyzeBilling(sc('B30'), { rules: [] });
  assert.equal(res.alerts.length, 2);
  assert.equal(res.quies.length, 2);
  const l1 = fByLine(res, 'L1');
  assert.equal(l1.reasonType, 'discount');
  assert.equal(l1.runbookId, 'W2');
  assert.equal(l1.expected, 21600);
  assert.equal(l1.diff, 2400);
  assert.match(l1.title, /연간 계약 10% 할인 누락/);
  const l2 = fByLine(res, 'L2');
  assert.equal(l2.reasonType, 'overcharge');
  assert.equal(l2.runbookId, 'W1');
  assert.equal(l2.diff, 3000);
  assert.match(l2.title, /단가 3,000원 초과/);
  const l3 = fByLine(res, 'L3');
  assert.equal(l3.disposition, 'quiet');
  assert.equal(l3.quietClass, 'match');
  assert.equal(l3.runbookId, 'Q1');
  const l4 = fByLine(res, 'L4');
  assert.equal(l4.quietClass, 'approved_addon');
  assert.equal(l4.runbookId, 'Q3');
  assert.equal(res.summary.alerts, 2);
  assert.equal(res.summary.closed, 2);
  assert.equal(res.summary.diffTotal, 5400);
});

test('B01 단가 초과 — L1 단가 15,000 vs 계약 12,000, 6,000원 초과', () => {
  const res = analyzeBilling(sc('B01'), { rules: [] });
  assert.equal(res.alerts.length, 1);
  const f = fByLine(res, 'L1');
  assert.equal(f.reasonType, 'overcharge');
  assert.equal(f.expected, 24000);
  assert.equal(f.diff, 6000);
  assert.match(f.detail, /15,000원/);
  assert.match(f.detail, /12,000원/);
});

test('B02 수량 초과 — 문자 발송 1,500건 vs 계약 1,000건', () => {
  const f = fByLine(analyzeBilling(sc('B02'), { rules: [] }), 'L1');
  assert.equal(f.reasonType, 'overcharge');
  assert.match(f.title, /수량 500 초과/);
  assert.equal(f.diff, 15000);
});

test('B06 할인 누락 — 연간 계약 10% : 24,000원 청구, 약속 21,600원', () => {
  const f = fByLine(analyzeBilling(sc('B06'), { rules: [] }), 'L1');
  assert.equal(f.reasonType, 'discount');
  assert.equal(f.expected, 21600);
  assert.equal(f.diff, 2400);
  assert.match(f.detail, /연간 계약 10% 할인/);
});

test('B11 미합의 추가 항목 — 계약서에 없는 데이터 이전 수수료 30,000원', () => {
  const res = analyzeBilling(sc('B11'), { rules: [] });
  assert.equal(res.alerts.length, 1);
  const f = fByLine(res, 'L4');
  assert.equal(f.reasonType, 'unauthorized');
  assert.equal(f.runbookId, 'W3');
  assert.equal(f.diff, 30000);
  assert.match(f.detail, /계약서\(C-2026-014\)에 없는/);
});

test('B16 자동갱신 — 철회 마감 D-1 알림이 L1 에 붙는다', () => {
  const res = analyzeBilling(sc('B16'), { rules: [] });
  assert.equal(res.alerts.length, 1);
  const f = fByLine(res, 'L1');
  assert.equal(f.reasonType, 'auto_renew');
  assert.equal(f.runbookId, 'W5');
  assert.match(f.detail, /D-1/);
  assert.equal(res.quies.length, 3);
});

test('B18 무료 기간 중 과금 — freeUntil 2026-12 인데 45,000원 청구', () => {
  const f = fByLine(analyzeBilling(sc('B18'), { rules: [] }), 'L1');
  assert.equal(f.reasonType, 'free_period');
  assert.equal(f.runbookId, 'W4');
  assert.equal(f.expected, 0);
  assert.equal(f.diff, 45000);
});

test('B19 이중 청구 — 같은 이름 L3 이 L2 뒤에 또 청구', () => {
  const res = analyzeBilling(sc('B19'), { rules: [] });
  assert.equal(res.alerts.length, 1);
  const f = fByLine(res, 'L3');
  assert.equal(f.reasonType, 'double_bill');
  assert.equal(f.runbookId, 'W6');
  assert.match(f.detail, /L2/);
  assert.equal(res.summary.urgent, 1);
});

test('B20 약정 외 위약금 — 계약서에 위약금 조항이 없음', () => {
  const f = fByLine(analyzeBilling(sc('B20'), { rules: [] }), 'L4');
  assert.equal(f.reasonType, 'penalty');
  assert.equal(f.runbookId, 'W7');
  assert.match(f.detail, /위약금 조항이 없는데/);
});

test('조용히 통과 — B21 일치 · B22 할인 적용 · B23 승인 추가 · B24 무료 0원 · B25 일할 · B26 부가세 표기', () => {
  const cls = (id, lid) => fByLine(analyzeBilling(sc(id), { rules: [] }), lid);
  assert.equal(cls('B21', 'L1').quietClass, 'match');
  assert.equal(cls('B22', 'L1').quietClass, 'discount_applied');
  assert.equal(cls('B22', 'L1').expected, 21600);
  assert.equal(cls('B23', 'L4').quietClass, 'approved_addon');
  assert.equal(cls('B24', 'L1').quietClass, 'free_ok');
  assert.equal(cls('B24', 'L1').amount, 0);
  assert.equal(cls('B25', 'L1').quietClass, 'prorated');
  assert.equal(cls('B25', 'L1').amount, 20645);
  assert.equal(cls('B26', 'L1').quietClass, 'vat_notation');
  assert.equal(cls('B26', 'L1').runbookId, 'Q6');
  for (const id of ['B21', 'B22', 'B23', 'B24', 'B25', 'B26']) assert.equal(analyzeBilling(sc(id), { rules: [] }).alerts.length, 0, id);
});

test('판단 갈림 — B27 반올림·환율 3건 · B28 부대비용 2건 · B29 부대비용 1 + 모호한 실비 1', () => {
  const b27 = analyzeBilling(sc('B27'), { rules: [] });
  assert.equal(b27.alerts.length, 3);
  assert.ok(b27.alerts.every((f) => f.reasonType === 'gray' && f.grayClass === 'rounding_fx' && f.runbookId === 'G1' && f.confidence === 'low'));
  assert.equal(fByLine(b27, 'L4').quietClass, 'match');
  const b28 = analyzeBilling(sc('B28'), { rules: [] });
  assert.equal(b28.alerts.length, 2);
  assert.ok(b28.alerts.every((f) => f.grayClass === 'unlisted_fee'));
  const b29 = analyzeBilling(sc('B29'), { rules: [] });
  assert.equal(b29.alerts.length, 2);
  assert.equal(fByLine(b29, 'L3').grayClass, 'unlisted_fee');
  assert.equal(fByLine(b29, 'L4').grayClass, 'discretionary');
});

test('학습 규칙 — rounding_fx 규칙이 B27 의 세 라인을 조용히 통과로 내린다', () => {
  const rule = { id: 'R-1', reasonText: '반올림·환율 차는 알리지 않음', scope: { reasonType: 'gray', grayClass: 'rounding_fx' } };
  const res = analyzeBilling(sc('B27'), { rules: [rule] });
  assert.equal(res.alerts.length, 0);
  assert.equal(res.quies.filter((f) => f.ruleId === 'R-1').length, 3);
  assert.equal(res.summary.rulesApplied, 3);
  assert.match(res.quies[0].quietReason, /학습 규칙 R-1/);
  assert.equal(res.quies[0].state, 'closed');
  // 다른 청구서의 정답 알림은 건드리지 않는다
  assert.equal(analyzeBilling(sc('B01'), { rules: [rule] }).alerts.length, 1);
});

test('ruleMatches — exact 규칙은 그 청구서·그 라인 한 건에만', () => {
  const b16 = analyzeBilling(sc('B16'), { rules: [] });
  const f = b16.alerts[0];
  const rule = { id: 'R-9', reasonText: '이 라인만', scope: { exact: true, scenarioId: 'B16', reasonType: f.reasonType, grayClass: null, quoteSq: f.quote.replace(/\s+/g, '').toLowerCase() } };
  assert.equal(ruleMatches(rule, f, 'B16'), true);
  assert.equal(ruleMatches(rule, f, 'B01'), false);
  const other = { reasonType: 'overcharge', quote: '다른 라인 100' };
  assert.equal(ruleMatches(rule, other, 'B16'), false);
});

test('deriveSignals — B25 일할 정산 신호는 prorated 이고 기대 금액보다 적다', () => {
  const s = deriveSignals(sc('B25'), line('B25', 'L1'), 0);
  assert.equal(s.prorated, true);
  assert.equal(s.expectedAmount, 40000);
  assert.equal(s.amountDiff, 20645 - 40000);
});

test('classifyLine — 계약 항목 밖 라인은 미합의 추가 항목(W3)', () => {
  const c = classifyLine(sc('B14'), line('B14', 'L4'), 3);
  assert.equal(c.disposition, 'alert');
  assert.equal(c.reasonType, 'unauthorized');
  assert.equal(c.runbookId, 'W3');
});

test('이의제기 초안 — 알림 카드마다 계약번호·청구번호·금액이 담긴 초안이 붙는다', () => {
  const res = analyzeBilling(sc('B30'), { rules: [] });
  for (const f of res.alerts) {
    assert.ok(f.draft.length > 40);
    assert.match(f.draft, /계약서\(C-2026-014\)/);
    assert.match(f.draft, /INV-2026-12-0146/);
    assert.match(f.draft, /확인 부탁드립니다/);
  }
  assert.equal(res.quies.every((f) => f.draft === ''), true);
});

test('buildDraft — 자동갱신 알림은 해지 의사 회신 초안이 된다', () => {
  const res = analyzeBilling(sc('B16'), { rules: [] });
  const f = res.alerts[0];
  const d = buildDraft(f, sc('B16'));
  assert.match(d, /자동갱신 철회 마감이 D-1/);
  assert.match(d, /자동 연장하지 않고 종료/);
});

test('adhoc 입력 — 시나리오 없이 계약+청구서를 직접 넣어도 대조한다', () => {
  const input = {
    id: 'adhoc', title: '직접 입력',
    contract: { contractNo: 'C-1', vendor: '테스트', vatIncluded: false, items: [{ name: '월 이용료', unitPrice: 10000, qty: 1 }], approvedAddons: [], terms: {} },
    invoice: { invoiceNo: 'INV-1', period: '2026-12', vatLabel: '별도', lines: [{ id: 'L1', name: '월 이용료', qty: 1, unitPrice: 12000, amount: 12000 }], supply: 12000, vat: 1200, total: 13200 },
    mustFlag: [],
  };
  const res = analyzeBilling(input, { rules: [] });
  assert.equal(res.alerts.length, 1);
  assert.equal(res.alerts[0].reasonType, 'overcharge');
  assert.equal(res.alerts[0].diff, 2000);
  assert.equal(res.trace.length, 9);
});

test('코퍼스 — 32개 청구서 · 라인 128 · 정답 26건이 각각 다른 라인', () => {
  assert.equal(SCENARIOS.length, 32);
  let lines = 0;
  let must = 0;
  for (const s of SCENARIOS) {
    lines += s.invoice.lines.length;
    must += s.mustFlag.length;
    assert.equal(s.invoice.supply, s.invoice.lines.reduce((a, l) => a + l.amount, 0), s.id);
    assert.equal(s.invoice.total, s.invoice.supply + s.invoice.vat, s.id);
    const ids = new Set(s.mustFlag.map((m) => m.line));
    assert.equal(ids.size, s.mustFlag.length, `${s.id} 중복 정답 라인`);
  }
  assert.equal(lines, 128);
  assert.equal(must, 26);
});

test('기본 규칙만으로 정답 26건을 모두 잡고 남은 알림은 판단 갈림 7건뿐', () => {
  let tp = 0, fp = 0, fn = 0, gray = 0;
  for (const s of SCENARIOS) {
    const res = analyzeBilling(s, { rules: [] });
    for (const m of s.mustFlag) {
      const hit = res.alerts.some((f) => f.lineId === m.line && f.reasonType === m.type);
      if (hit) tp += 1; else fn += 1;
    }
    fp += res.alerts.filter((f) => !s.mustFlag.some((m) => m.line === f.lineId && m.type === f.reasonType)).length;
    gray += res.alerts.filter((f) => f.reasonType === 'gray').length;
  }
  assert.equal(tp, 26);
  assert.equal(fn, 0);
  assert.equal(fp, 7);
  assert.equal(gray, 7);
});
