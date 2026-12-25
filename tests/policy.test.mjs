import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRuleCandidate, validateCandidate, learnFromEpisodes, nextRuleId } from '../engine/policy.js';
import { analyzeBilling, ruleMatches } from '../engine/triage.js';
import { SCENARIOS, LEARNING_EPISODES } from '../data/scenarios.js';
import { evaluate, predictionsFromResult } from '../engine/evaluate.js';

const sc = (id) => SCENARIOS.find((s) => s.id === id);
const fpOf = (rules) => SCENARIOS.reduce((a, s) => a + evaluate(predictionsFromResult(analyzeBilling(s, { rules })), s.mustFlag).fp, 0);
const fnOf = (rules) => SCENARIOS.reduce((a, s) => a + evaluate(predictionsFromResult(analyzeBilling(s, { rules })), s.mustFlag).fn, 0);

test('nextRuleId — 기존 번호 다음으로', () => {
  assert.equal(nextRuleId([]), 'R-1');
  assert.equal(nextRuleId([{ id: 'R-1' }, { id: 'R-3' }]), 'R-4');
});

test('buildRuleCandidate — rounding_ok 는 "반올림·환율 차" 분류 전체 규칙으로', () => {
  const res = analyzeBilling(sc('B27'), { rules: [] });
  const f = res.alerts.find((x) => x.lineId === 'L1');
  const rule = buildRuleCandidate(f, 'rounding_ok', '반올림·환율 차는 알리지 않음', 'B27', []);
  assert.equal(rule.scope.reasonType, 'gray');
  assert.equal(rule.scope.grayClass, 'rounding_fx');
  assert.equal(rule.scope.exact, undefined);
  assert.equal(rule.effect, 'quiet');
  assert.equal(rule.status, 'pending');
});

test('buildRuleCandidate — unlisted_ok 는 명시 안 된 부대비용 분류 규칙으로', () => {
  const res = analyzeBilling(sc('B28'), { rules: [] });
  const f = res.alerts.find((x) => x.lineId === 'L2');
  const rule = buildRuleCandidate(f, 'unlisted_ok', '', 'B28', []);
  assert.equal(rule.scope.grayClass, 'unlisted_fee');
});

test('buildRuleCandidate — gray_ok 는 이 판단 갈림 분류에만', () => {
  const res = analyzeBilling(sc('B29'), { rules: [] });
  const f = res.alerts.find((x) => x.lineId === 'L4');
  const rule = buildRuleCandidate(f, 'gray_ok', '', 'B29', []);
  assert.equal(rule.scope.reasonType, 'gray');
  assert.equal(rule.scope.grayClass, 'discretionary');
});

test('buildRuleCandidate — this_only 는 그 청구서·그 라인 한 건에만 (quoteSq 포함)', () => {
  const res = analyzeBilling(sc('B29'), { rules: [] });
  const unlisted = res.alerts.find((x) => x.lineId === 'L3');
  const disc = res.alerts.find((x) => x.lineId === 'L4');
  const rule = buildRuleCandidate(disc, 'this_only', '', 'B29', []);
  assert.equal(rule.scope.exact, true);
  assert.equal(rule.scope.scenarioId, 'B29');
  assert.ok(rule.scope.quoteSq.length > 0);
  assert.equal(ruleMatches(rule, disc, 'B29'), true);
  assert.equal(ruleMatches(rule, unlisted, 'B29'), false);
  assert.equal(ruleMatches(rule, disc, 'B27'), false);
});

test('validateCandidate — rounding_ok: 오탐 3건 감소, 미탐 0건 → 통과', () => {
  const res = analyzeBilling(sc('B27'), { rules: [] });
  const f = res.alerts.find((x) => x.lineId === 'L1');
  const rule = buildRuleCandidate(f, 'rounding_ok', '', 'B27', []);
  const before = fpOf([]);
  const v = validateCandidate(rule, SCENARIOS, []);
  assert.equal(v.passed, true);
  assert.equal(v.fpBefore, before);
  assert.equal(v.fpAfter, before - 3);
  assert.equal(v.misses, 0);
  assert.equal(v.cases, 32);
  assert.equal(v.fpFixed.length, 3);
});

test('validateCandidate — unlisted_ok 는 오탐 3건을 더 줄인다 (B28 2 + B29 1)', () => {
  const r1 = buildRuleCandidate(analyzeBilling(sc('B27'), { rules: [] }).alerts.find((x) => x.lineId === 'L1'), 'rounding_ok', '', 'B27', []);
  assert.equal(validateCandidate(r1, SCENARIOS, []).passed, true);
  r1.status = 'active';
  const f2 = analyzeBilling(sc('B28'), { rules: [r1] }).alerts.find((x) => x.lineId === 'L2');
  const r2 = buildRuleCandidate(f2, 'unlisted_ok', '', 'B28', [r1]);
  const v2 = validateCandidate(r2, SCENARIOS, [r1]);
  assert.equal(v2.passed, true);
  assert.equal(v2.fpBefore, 4);
  assert.equal(v2.fpAfter, 1);
  assert.equal(v2.misses, 0);
  assert.equal(v2.fpFixed.length, 3);
});

test('validateCandidate — 모호한 실비(B29 L4)를 this_only 로 넘기면 오탐 1→0 · 미탐 0 → 통과', () => {
  const r1 = buildRuleCandidate(analyzeBilling(sc('B27'), { rules: [] }).alerts.find((x) => x.lineId === 'L1'), 'rounding_ok', '', 'B27', []);
  r1.status = 'active';
  const r2 = buildRuleCandidate(analyzeBilling(sc('B28'), { rules: [r1] }).alerts.find((x) => x.lineId === 'L2'), 'unlisted_ok', '', 'B28', [r1]);
  r2.status = 'active';
  const res = analyzeBilling(sc('B29'), { rules: [r1, r2] });
  assert.equal(res.alerts.length, 1);
  const f = res.alerts[0];
  assert.equal(f.lineId, 'L4');
  assert.equal(f.grayClass, 'discretionary');
  const rule = buildRuleCandidate(f, 'this_only', '', 'B29', [r1, r2]);
  const v = validateCandidate(rule, SCENARIOS, [r1, r2]);
  assert.equal(v.passed, true);
  assert.equal(v.fpBefore, 1);
  assert.equal(v.fpAfter, 0);
  assert.equal(v.fpReduced, 1);
  assert.equal(v.misses, 0);
  assert.equal(v.fpFixed[0].scenarioId, 'B29');
});

test('validateCandidate — 자동갱신 마감(B16 L1)을 넘기면 미탐 1건으로 차단', () => {
  const res = analyzeBilling(sc('B16'), { rules: [] });
  const f = res.alerts.find((x) => x.lineId === 'L1');
  assert.equal(f.reasonType, 'auto_renew');
  const rule = buildRuleCandidate(f, 'this_only', '자동갱신 안내 건을 넘기려 함', 'B16', []);
  const v = validateCandidate(rule, SCENARIOS, []);
  assert.equal(v.passed, false);
  assert.equal(v.misses, 1);
  assert.equal(v.missList.length, 1);
  assert.equal(v.missList[0].scenarioId, 'B16');
  assert.equal(v.missList[0].line, 'L1');
  assert.match(v.reason, /미탐 1건/);
});

test('validateCandidate — 과다청구(B01 L1)를 넘기려 해도 미탐으로 차단', () => {
  const res = analyzeBilling(sc('B01'), { rules: [] });
  const rule = buildRuleCandidate(res.alerts[0], 'this_only', '', 'B01', []);
  const v = validateCandidate(rule, SCENARIOS, []);
  assert.equal(v.passed, false);
  assert.equal(v.misses, 1);
});

test('validateCandidate — 효과 없는 규칙(이미 같은 규칙이 활성)은 차단', () => {
  const r1 = buildRuleCandidate(analyzeBilling(sc('B28'), { rules: [] }).alerts.find((x) => x.lineId === 'L2'), 'unlisted_ok', '', 'B28', []);
  r1.status = 'active';
  const dup = { ...r1, id: 'R-9', status: 'pending' };
  const v = validateCandidate(dup, SCENARIOS, [r1]);
  assert.equal(v.passed, false);
  assert.match(v.reason, /오탐 감소 없음/);
});

test('learnFromEpisodes — 스크립트 3건: R-1 활성 · R-2 활성 · R-3 차단', () => {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  assert.equal(learned.activeRules.length, 2);
  assert.deepEqual(learned.activeRules.map((r) => r.id), ['R-1', 'R-2']);
  assert.equal(learned.log[0].accepted, true);
  assert.equal(learned.log[1].accepted, true);
  assert.equal(learned.log[2].accepted, false);
  assert.equal(learned.log[2].rule.id, 'R-3');
  assert.equal(learned.log[2].rule.status, 'blocked');
  assert.equal(learned.log[2].validation.misses, 1);
  assert.equal(fpOf(learned.activeRules), 1);
  assert.equal(fnOf(learned.activeRules), 0);
  assert.equal(fpOf([]), 7);
});
