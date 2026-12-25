import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8899;
const BASE = `http://127.0.0.1:${PORT}`;
let child;

async function waitUp() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(BASE + '/api/health');
      if (r.ok) return;
    } catch { /* 아직 안 떴음 */ }
    await sleep(100);
  }
  throw new Error('server did not start');
}
const post = async (path, body) => {
  const r = await fetch(BASE + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });
  return { status: r.status, body: await r.json() };
};

before(async () => {
  child = spawn(process.execPath, [join(ROOT, 'server', 'server.mjs')], { env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1' }, stdio: 'ignore' });
  await waitUp();
  await post('/api/reset');
});
after(() => { if (child) child.kill(); });

test('GET /api/health — ok·버전·시나리오 32·활성 규칙 2', async () => {
  const r = await fetch(BASE + '/api/health');
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.ok, true);
  assert.equal(j.service, 'contract-bill-guard');
  assert.equal(j.scenarios, 32);
  assert.equal(j.activeRules, 2);
});

test('정적 파일 — / · /app/app.js · /app/styles.css · /reports/benchmark.js · /data/scenarios.js 200', async () => {
  for (const p of ['/', '/app/app.js', '/app/styles.css', '/reports/benchmark.js', '/data/scenarios.js']) {
    const r = await fetch(BASE + p);
    assert.equal(r.status, 200, p);
  }
  const bad = await fetch(BASE + '/..%2f..%2fpackage.json');
  assert.ok([403, 404].includes(bad.status));
});

test('GET /api/scenarios — 32개 청구서·계약·정답', async () => {
  const r = await fetch(BASE + '/api/scenarios');
  const j = await r.json();
  assert.equal(j.count, 32);
  assert.equal(j.scenarios.length, 32);
  const b30 = j.scenarios.find((s) => s.id === 'B30');
  assert.equal(b30.mustFlag.length, 2);
  assert.equal(b30.invoice.lines.length, 4);
  const b27 = j.scenarios.find((s) => s.id === 'B27');
  assert.ok(b27.invoice.lines.some((l) => l.ambiguity === 'rounding_fx'));
});

test('POST /api/analyze — 시나리오와 ad hoc(계약+청구서) 모두', async () => {
  const a = await post('/api/analyze', { scenarioId: 'B30' });
  assert.equal(a.status, 200);
  assert.equal(a.body.alerts.length, 2);
  assert.equal(a.body.trace.length, 9);

  const b = await post('/api/analyze', {
    title: '직접 입력 청구서',
    vendor: '테스트클라우드',
    contract: {
      contractNo: 'C-TEST-1', vendor: '테스트클라우드', vatIncluded: false,
      items: [{ name: '월 이용료', unitPrice: 10000, qty: 1 }],
      approvedAddons: [], terms: { autoRenew: { enabled: false }, penaltyClause: false },
    },
    invoice: {
      invoiceNo: 'INV-TEST-1', period: '2026-12', vatLabel: '별도',
      lines: [{ id: 'L1', name: '월 이용료', qty: 1, unitPrice: 15000, amount: 15000 }],
      supply: 15000, vat: 1500, total: 16500,
    },
  });
  assert.equal(b.status, 200);
  assert.equal(b.body.alerts.length, 1);
  assert.equal(b.body.alerts[0].reasonType, 'overcharge');
});

test('POST /api/compare — 에이전트 vs Baseline 같은 청구서 채점', async () => {
  const r = await post('/api/compare', { scenarioId: 'B06' });
  assert.equal(r.status, 200);
  assert.equal(r.body.agent.score.tp, 1);
  assert.equal(r.body.agent.score.fn, 0);
  assert.equal(r.body.baseline.score.tp, 0);
  assert.equal(r.body.baseline.score.fn, 1);
  assert.equal(r.body.baseline.score.fp, 0);
});

test('HITL — 승인하면 결정 기록이 남는다', async () => {
  const an = await post('/api/analyze', { scenarioId: 'B30' });
  const f = an.body.alerts[0];
  const ap = await post('/api/decide', { scenarioId: 'B30', findingId: f.id, decision: 'approve' });
  assert.equal(ap.status, 200);
  assert.equal(ap.body.decision, 'approve');
  const rules = await (await fetch(BASE + '/api/rules')).json();
  assert.equal(rules.decisions.some((d) => d.decision === 'approve' && d.scenarioId === 'B30'), true);
});

test('HITL — 거절하면 규칙 후보와 회귀시험 결과를 돌려주고, 통과한 것만 활성화', async () => {
  // B29 모호한 실비(남은 판단 갈림)를 "이 라인만 넘어감" 으로 거절 → 활성화
  const an = await post('/api/analyze', { scenarioId: 'B29' });
  const f = an.body.alerts.find((x) => x.lineId === 'L4');
  assert.ok(f, 'B29 L4 알림 있음');
  const rej = await post('/api/decide', { scenarioId: 'B29', findingId: f.id, decision: 'reject', reasonCode: 'this_only', reasonText: '현장 교통비 한 건만 넘어감' });
  assert.equal(rej.status, 200);
  assert.equal(rej.body.rule.status, 'active');
  assert.equal(rej.body.validation.passed, true);
  assert.equal(rej.body.validation.fpReduced, 1);
  assert.equal(rej.body.validation.misses, 0);

  // B16 자동갱신 철회 마감(D-1)을 "이 라인만 넘어감" 으로 거절 → 미탐 1건으로 차단
  const an16 = await post('/api/analyze', { scenarioId: 'B16' });
  const f16 = an16.body.alerts.find((x) => x.reasonType === 'auto_renew');
  const rej16 = await post('/api/decide', { scenarioId: 'B16', findingId: f16.id, decision: 'reject', reasonCode: 'this_only' });
  assert.equal(rej16.status, 200);
  assert.equal(rej16.body.rule.status, 'blocked');
  assert.equal(rej16.body.validation.passed, false);
  assert.equal(rej16.body.validation.misses, 1);

  const rules = await (await fetch(BASE + '/api/rules')).json();
  assert.equal(rules.active.length, 3);
  assert.equal(rules.blocked.length, 2);
});

test('POST /api/reset — 학습 초기 상태(활성 2 · 차단 1)로 되돌린다', async () => {
  const r = await post('/api/reset');
  assert.equal(r.status, 200);
  assert.equal(r.body.activeRules, 2);
  assert.equal(r.body.blocked, 1);
  const rules = await (await fetch(BASE + '/api/rules')).json();
  assert.equal(rules.decisions.length, 0);
});
