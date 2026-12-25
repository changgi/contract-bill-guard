import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baselineAnalyze, baselineListTotal } from '../engine/baseline.js';
import { evaluate, predictionsFromResult, predictionsFromBaseline, round3 } from '../engine/evaluate.js';
import { analyzeBilling } from '../engine/triage.js';
import { SCENARIOS } from '../data/scenarios.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);

test('정가 합계 — 할인·무료 기간·승인 추가분을 무시한 단가×수량 합', () => {
  assert.equal(baselineListTotal(sc('B22').contract), 47000);
  assert.equal(baselineListTotal(sc('B24').contract), 70000);
});

test('Baseline — 공급가가 정가 합계와 다르면 청구서 라인 4개를 모두 의심으로 올린다 (B01)', () => {
  const out = baselineAnalyze(sc('B01'));
  assert.equal(out.listTotal, 47000);
  assert.equal(out.supply, 53000);
  assert.equal(out.flags.length, 4);
  assert.ok(out.flags.every((f) => f.reason === 'total_mismatch'));
  assert.deepEqual(out.flags.map((f) => f.lineId), ['L1', 'L2', 'L3', 'L4']);
});

test('Baseline — 할인 누락(B06)·자동갱신(B16)·무료 기간 과금(B18)은 총액이 정가와 같아 놓친다', () => {
  for (const id of ['B06', 'B16', 'B18']) {
    const out = baselineAnalyze(sc(id));
    assert.equal(out.supply, out.listTotal, id);
    assert.equal(out.flags.length, 0, id);
  }
});

test('Baseline — 조용히 통과할 청구서(B22·B23·B24·B25)와 판단 갈림(B27·B28·B29)을 의심으로 올린다(오탐)', () => {
  for (const id of ['B22', 'B23', 'B24', 'B25']) {
    assert.equal(baselineAnalyze(sc(id)).flags.length, 4, id);
  }
  for (const id of ['B27', 'B28', 'B29']) assert.equal(baselineAnalyze(sc(id)).flags.length, 4, id);
  assert.equal(baselineAnalyze(sc('B21')).flags.length, 0);
  assert.equal(baselineAnalyze(sc('B26')).flags.length, 0);
});

test('Baseline — 채점하면 미탐으로 놓치고 오탐이 많다 (TP 18 · FP 70 · FN 8)', () => {
  let tp = 0, fp = 0, fn = 0;
  for (const s of SCENARIOS) {
    const base = baselineAnalyze(s);
    const evv = evaluate(predictionsFromBaseline(base), s.mustFlag);
    tp += evv.tp; fp += evv.fp; fn += evv.fn;
  }
  assert.equal(tp, 18);
  assert.equal(fp, 70);
  assert.equal(fn, 8);
});

test('evaluate — 정밀도·재현율·F1·오알람률 산식', () => {
  const r = evaluate([{ lineId: 'L1', type: 'overcharge' }, { lineId: 'L2', type: 'gray' }], [{ line: 'L1', type: 'overcharge' }]);
  assert.equal(r.tp, 1);
  assert.equal(r.fp, 1);
  assert.equal(r.fn, 0);
  assert.equal(round3(r.precision), 0.5);
  assert.equal(r.recall, 1);
  assert.equal(round3(r.f1), 0.667);
  assert.equal(r.falseAlarmRate, 0.5);
});

test('evaluate — 같은 라인이라도 알림 유형이 다르면 맞춘 것으로 세지 않는다', () => {
  const r = evaluate([{ lineId: 'L1', type: 'overcharge' }], [{ line: 'L1', type: 'discount' }]);
  assert.equal(r.tp, 0);
  assert.equal(r.fn, 1);
});

test('evaluate — baseline 의 any 유형은 라인만 같으면 맞춘다', () => {
  const r = evaluate([{ lineId: 'L3', type: 'any' }], [{ line: 'L3', type: 'double_bill' }]);
  assert.equal(r.tp, 1);
});

test('evaluate — 정답이 없고 알림도 없으면 만점(정밀도 1·재현율 1)', () => {
  const r = evaluate([], []);
  assert.equal(r.tp, 0); assert.equal(r.fp, 0); assert.equal(r.fn, 0);
  assert.equal(r.precision, 1); assert.equal(r.recall, 1); assert.equal(r.f1, 1);
});

test('predictions — 에이전트 예측은 라인·알림 유형을 싣고, Baseline 예측은 any 유형', () => {
  const res = analyzeBilling(sc('B30'), { rules: [] });
  const preds = predictionsFromResult(res);
  assert.equal(preds.length, 2);
  assert.equal(preds[0].lineId, 'L1');
  assert.equal(preds[0].type, 'discount');
  const bp = predictionsFromBaseline(baselineAnalyze(sc('B30')));
  assert.equal(bp.length, 4);
  assert.ok(bp.every((p) => p.type === 'any'));
});

test('B30 한 청구서 — 에이전트가 Baseline 을 이긴다', () => {
  const s = sc('B30');
  const a = evaluate(predictionsFromResult(analyzeBilling(s, { rules: [] })), s.mustFlag);
  const b = evaluate(predictionsFromBaseline(baselineAnalyze(s)), s.mustFlag);
  assert.equal(a.tp, 2); assert.equal(a.fp, 0); assert.equal(a.fn, 0);
  assert.equal(b.tp, 2); assert.equal(b.fp, 2); assert.equal(b.fn, 0);
  assert.ok(a.f1 > b.f1);
});

test('B06 할인 누락 — Baseline 은 0건, 에이전트는 1건을 잡는다', () => {
  const s = sc('B06');
  const a = evaluate(predictionsFromResult(analyzeBilling(s, { rules: [] })), s.mustFlag);
  const b = evaluate(predictionsFromBaseline(baselineAnalyze(s)), s.mustFlag);
  assert.equal(a.tp, 1);
  assert.equal(b.tp, 0);
  assert.equal(b.fn, 1);
});
