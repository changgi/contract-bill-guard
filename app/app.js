// 청구 대조관 — 화면 애플리케이션 (의존성 0, 브라우저에서 바로 실행)
// 모든 판단은 engine/triage.js 를 브라우저 안에서 돌려 얻는다. 서버가 없어도 GitHub Pages 에서 그대로 동작한다.
// 학습 규칙과 사람의 결정은 localStorage 에만 저장한다.

import { SCENARIOS, LEARNING_EPISODES } from '../data/scenarios.js';
import { analyzeBilling, VERSION } from '../engine/triage.js';
import { evaluate, predictionsFromResult, predictionsFromBaseline } from '../engine/evaluate.js';
import { buildRuleCandidate, validateCandidate, learnFromEpisodes } from '../engine/policy.js';
import {
  REJECT_REASONS, REASON_LABELS, QUIET_LABELS, GRAY_LABELS,
} from '../engine/lexicon.js';
import { BENCHMARK } from '../reports/benchmark.js';
import { escapeHtml, money, signedMoney } from '../engine/text.js';

const LS_KEY = 'contract-bill-guard-state-v1';
const $ = (sel, root = document) => root.querySelector(sel);
const esc = escapeHtml;
const won = money;
const sgn = signedMoney;

const CAT_LABEL = { overcharge: '단가·수량 초과', discount: '할인 누락', unauthorized: '미합의 추가 항목', renewal: '자동갱신·무료기간·이중·위약금', quiet: '조용히 통과할 청구서', ambiguous: '판단 갈림', mixed: '복합' };
const CAT_ORDER = ['overcharge', 'discount', 'unauthorized', 'renewal', 'quiet', 'ambiguous', 'mixed'];

// ── 초기 상태: 스크립트 에피소드로 학습한 규칙(결정적)에서 시작한다 ──
function seed() {
  const learned = learnFromEpisodes(LEARNING_EPISODES, SCENARIOS);
  const blocked = learned.log.filter((l) => l.rule && !l.accepted).map((l) => l.rule);
  return { active: learned.activeRules, blocked, decisions: [] };
}

const state = {
  active: [], blocked: [], decisions: [],
  selected: 'B30', last: null, step: 0, rejectOpen: null, lastValidation: null, playing: null, timer: null, view: 'triage',
};

function loadSaved() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s.active) && Array.isArray(s.blocked)) {
        state.active = s.active; state.blocked = s.blocked; state.decisions = s.decisions || [];
        return;
      }
    }
  } catch { /* 저장본이 깨졌으면 초기 상태로 */ }
  const s = seed();
  state.active = s.active; state.blocked = s.blocked; state.decisions = s.decisions;
}
function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify({ active: state.active, blocked: state.blocked, decisions: state.decisions })); } catch { /* 저장 불가 환경은 그냥 진행 */ }
}
function resetLearning() {
  const s = seed();
  state.active = s.active; state.blocked = s.blocked; state.decisions = s.decisions;
  state.lastValidation = null; state.rejectOpen = null;
  try { localStorage.removeItem(LS_KEY); } catch { /* noop */ }
  runSelected(); renderRules();
}

const scenarioById = (id) => SCENARIOS.find((s) => s.id === id);
const currentScenario = () => scenarioById(state.selected) || SCENARIOS[0];

// ────────────────────────────── 대조 화면 ──────────────────────────────

function shortTitle(s) {
  const parts = s.title.split(' — ');
  return parts.length > 1 ? parts.slice(1).join(' — ') : s.title;
}

function renderScenarioList() {
  const box = $('#scenario-list');
  let html = '';
  for (const cat of CAT_ORDER) {
    const items = SCENARIOS.filter((s) => s.category === cat);
    if (!items.length) continue;
    html += `<div class="group">${esc(CAT_LABEL[cat])} · ${items.length}</div>`;
    for (const s of items) {
      html += `<button type="button" class="scenario-item" data-scenario="${esc(s.id)}" aria-pressed="${s.id === state.selected ? 'true' : 'false'}"><span class="sid">${esc(s.id)}</span>${esc(shortTitle(s))}</button>`;
    }
  }
  box.innerHTML = html;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
  const musts = SCENARIOS.reduce((a, s) => a + s.mustFlag.length, 0);
  $('#scenario-count-note').textContent = `${SCENARIOS.length}개 청구서 · 정답 청구 이슈 ${musts}건`;
}

function signalChips(sig) {
  const out = [];
  const s = sig || {};
  if (s.unitOver) out.push('단가 초과');
  if (s.qtyOver) out.push('수량 초과');
  if (s.discountMissing) out.push('할인 누락');
  if (s.unauthorized) out.push('계약 밖 항목');
  if (s.freePeriod) out.push('무료기간 과금');
  if (s.freeOk) out.push('무료기간 0원');
  if (s.approvedAddon) out.push('사전 승인 추가');
  if (s.addonOver) out.push('승인 금액 초과');
  if (s.prorated) out.push('일할 정산');
  if (s.duplicate) out.push('이중 청구');
  if (s.penaltyLine) out.push('위약금 라인');
  if (s.autoRenewSoon) out.push(`자동갱신 철회 D-${s.cancelByDaysLeft}`);
  if (s.vatNotation) out.push('부가세 표기 차이');
  if (s.discountPct > 0 && !s.discountMissing && !(s.freeActive)) out.push(`할인 ${s.discountPct}%`);
  if (s.freeActive && s.freeUntil) out.push(`무료 ${s.freeUntil}까지`);
  if (s.ambiguity) out.push(GRAY_LABELS[s.ambiguity] || s.ambiguity);
  if (s.expectedAmount != null && s.amountDiff != null && s.amountDiff !== 0 && !out.length) out.push(`차액 ${sgn(s.amountDiff)}`);
  return out;
}

function contractPanel(sc) {
  const c = sc.contract;
  const ar = c.terms && c.terms.autoRenew ? c.terms.autoRenew : { enabled: false };
  const chips = [
    `<span class="chip neutral">계약 ${esc(c.contractNo)}</span>`,
    `<span class="chip neutral">${esc(c.term)}</span>`,
    `<span class="chip neutral">부가세 ${c.vatIncluded ? '포함' : '별도'}</span>`,
    c.paymentDueDays != null ? `<span class="chip neutral">결제 ${esc(String(c.paymentDueDays))}일</span>` : '',
    ar.enabled ? `<span class="chip warn">자동갱신 · 철회 D-${esc(String(ar.cancelByDaysLeft))}</span>` : '',
    c.terms && c.terms.penaltyClause ? '' : '<span class="chip neutral">위약금 조항 없음</span>',
  ].filter(Boolean).join('');
  const items = (c.items || []).map((it) => {
    const bits = [`${won(it.unitPrice)} × ${it.qty}`];
    if (it.discountPct > 0) bits.push(`${it.discountLabel || `할인 ${it.discountPct}%`} (−${it.discountPct}%)`);
    if (it.freeUntil) bits.push(`무료 ${it.freeUntil}까지`);
    return `<li><span class="ci-name">${esc(it.name)}</span><span class="ci-meta">${esc(bits.join(' · '))}</span></li>`;
  }).join('');
  const addons = (c.approvedAddons || []).map((a) => `<li><span class="ci-name">${esc(a.name)}</span><span class="ci-meta">사전 승인 ${won(a.amount)} · ${esc(a.approvedAt || '')} ${esc(a.note || '')}</span></li>`).join('');
  const arNote = ar.enabled && ar.note ? `<div class="contract-note">자동갱신 — ${esc(ar.note)}</div>` : '';
  return `<div class="contract">
    <div class="contract-head"><span class="lbl">계약·약속 조건</span>${chips}</div>
    <p class="contract-notes">${esc(c.notes || '')}</p>
    <ul class="contract-items">${items}${addons}</ul>
    ${arNote}
  </div>`;
}

function lineMeta(line) {
  const bits = [`수량 ${line.qty} × ${won(line.unitPrice)} = ${won(line.amount)}`];
  if (line.note) bits.push(`메모 — ${line.note}`);
  return bits.map((b) => `<div class="line-meta">${esc(b)}</div>`).join('');
}

function verdictChip(finding) {
  if (!finding) return '<span class="chip neutral verdict">대조 전</span>';
  if (finding.disposition === 'quiet' && finding.ruleId) return `<span class="chip quiet verdict">학습 규칙 ${esc(finding.ruleId)} · 조용히</span>`;
  if (finding.disposition === 'quiet') return `<span class="chip quiet verdict">조용히 통과 · ${esc(finding.runbookId)}</span>`;
  if (finding.reasonType === 'gray') return `<span class="chip warn verdict">판단 갈림 · ${esc(finding.runbookId)}</span>`;
  return `<span class="chip alert verdict">알림 · ${esc(finding.runbookId)}</span>`;
}

function lineCard(line, finding) {
  const sigs = finding ? signalChips(finding.evidence.signals) : [];
  return `<article class="line" data-line="${esc(line.id)}">
    <div class="line-head">
      <span class="eid">${esc(line.id)}</span>
      ${line.kind === 'penalty' ? '<span class="chip neutral">위약금</span>' : ''}
      <span class="lamount">${won(line.amount)}</span>
    </div>
    <h3 class="etitle">${esc(line.name)}</h3>
    ${lineMeta(line)}
    ${sigs.length ? `<div class="sig-row">${sigs.map((x) => `<span class="sig">${esc(x)}</span>`).join('')}</div>` : ''}
    <div class="actions"><span class="decision-tag">판정</span>${verdictChip(finding)}</div>
  </article>`;
}

function renderScenario() {
  const sc = currentScenario();
  const res = state.last && state.last.scenarioId === sc.id ? state.last : null;
  const byLine = {};
  if (res) res.findings.forEach((f) => { byLine[f.lineId] = f; });
  $('#sc-title').textContent = `${sc.id} · ${sc.title}`;
  $('#sc-meta').textContent = `${CAT_LABEL[sc.category]} · ${sc.vendor} · 청구서 ${sc.invoice.invoiceNo} · ${sc.invoice.issuedAt} 발행 · 라인 ${sc.invoice.lines.length}건 · 정답 청구 이슈 ${sc.mustFlag.length}건`;
  $('#sc-contract').innerHTML = contractPanel(sc);  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
  $('#sc-lines').innerHTML = `<div class="line-list">${sc.invoice.lines.map((l) => lineCard(l, byLine[l.id])).join('')}</div>`;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
}

function latestDecision(scenarioId, findingId) {
  for (let i = state.decisions.length - 1; i >= 0; i--) {
    const d = state.decisions[i];
    if (d.scenarioId === scenarioId && d.findingId === findingId) return d;
  }
  return null;
}

function compareRows(f) {
  const s = f.evidence.signals;
  const item = f.evidence.contract.item;
  const line = f.evidence.line;
  if (f.reasonType === 'auto_renew') {
    return [['자동갱신 철회 마감', `D-${s.cancelByDaysLeft}`, '해지 의사 없음', '1년 자동 연장']];
  }
  if (f.reasonType === 'double_bill') {
    return [['금액', '0원 (이미 청구)', won(f.amount), sgn(f.amount)]];
  }
  const rows = [];
  if (item) {
    rows.push(['단가', won(item.unitPrice), won(line.unitPrice), line.unitPrice === item.unitPrice ? '0원' : sgn(line.unitPrice - item.unitPrice)]);
    rows.push(['수량', String(item.qty), String(line.qty), line.qty === item.qty ? '0' : `${line.qty > item.qty ? '+' : ''}${line.qty - item.qty}`]);
    if (s.discountPct > 0) rows.push(['할인', `${s.discountPct}%`, s.discountMissing ? '미적용' : '적용', s.discountMissing ? sgn(f.diff) : '0원']);
  }
  if (f.reasonType === 'unauthorized' || f.reasonType === 'penalty') rows.push(['계약', '없음', '청구', sgn(f.diff)]);
  rows.push(['금액', won(f.expected), won(f.amount), sgn(f.diff)]);
  return rows;
}

function evidenceHtml(f) {
  const c = f.evidence.contract;
  const line = f.evidence.line;
  const rows = compareRows(f);
  const head = f.reasonType === 'auto_renew' ? '항목' : '항목';
  const col2 = f.reasonType === 'auto_renew' ? '약속' : '계약 약속';
  const col3 = f.reasonType === 'auto_renew' ? '현재' : '청구서';
  return `<div class="diff">
    <span class="lbl">계약 ${esc(c.contractNo)} · ${esc(c.vendor)} · ${esc(c.term)}${line.note ? ` · 라인 메모: ${esc(line.note)}` : ''}</span>
    <table class="cmp">
      <thead><tr><th>${head}</th><th class="num">${col2}</th><th class="num">${col3}</th><th class="num">차이</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><td>${esc(r[0])}</td><td class="num">${esc(r[1])}</td><td class="num">${esc(r[2])}</td><td class="num ${r[3].startsWith('+') ? 'plus' : r[3].startsWith('-') ? 'minus' : ''}">${esc(r[3])}</td></tr>`).join('')}</tbody>
    </table>
  </div>`;
}

function findingCard(f) {
  const sc = currentScenario();
  const dec = latestDecision(sc.id, f.id);
  const isQuiet = f.disposition === 'quiet';
  const isGray = f.reasonType === 'gray';
  const sevCls = isQuiet ? ' quiet-item' : isGray ? ' gray-item' : '';
  let badge;
  if (isQuiet) {
    badge = f.ruleId
      ? `<span class="chip quiet">학습 규칙으로 조용히</span><span class="chip neutral">${esc(f.ruleId)}</span>`
      : `<span class="chip quiet">조용히 통과</span><span class="chip neutral">${esc(f.runbookId)}</span><span class="chip neutral">${esc(QUIET_LABELS[f.quietClass] || f.quietClass)}</span>`;
  } else {
    badge = `<span class="chip ${isGray ? 'warn' : 'alert'}">${isGray ? '판단 갈림' : '알림'}</span><span class="chip neutral">${esc(f.runbookId)}</span><span class="chip neutral">${esc(REASON_LABELS[f.reasonType] || f.reasonType)}</span>`;
  }
  const meta = [];
  meta.push(`라인 ${f.lineId} · ${f.at || ''} · ${f.vendor || ''}`);
  if (isQuiet && f.quietReason) meta.push(f.quietReason);
  if (isGray && f.grayClass) meta.push(GRAY_LABELS[f.grayClass] || f.grayClass);
  let actions = '';
  if (!isQuiet) {
    if (dec && dec.decision === 'approve') {
      actions = `<div class="actions"><span class="chip ok">승인됨</span><span class="decision-tag">이의제기 초안이 승인 목록에 담겼습니다</span></div>`;
    } else {
      const blockedNote = dec && dec.decision === 'reject' && dec.accepted === false ? `<span class="chip alert">거절했지만 규칙 차단됨 (${esc(dec.ruleId || '')})</span>` : '';
      actions = `<div class="actions">
        <button class="btn small primary" type="button" data-action="approve" data-fid="${esc(f.id)}">타당 · 이의제기 초안 승인</button>
        <button class="btn small danger" type="button" data-action="open-reject" data-fid="${esc(f.id)}">거절…</button>
        ${blockedNote}
      </div>`;
      if (state.rejectOpen === f.id) actions += rejectBoxHtml(f);
    }
  }
  const draft = f.draft ? `<div class="draft-box"><span class="lbl">청구처에 보낼 이의제기 메일 초안 — 승인하면 이 초안으로 발송 대기</span>${esc(f.draft)}</div>` : '';
  const val = state.lastValidation && state.lastValidation.scenarioId === sc.id && state.lastValidation.findingId === f.id ? validationHtml(state.lastValidation) : '';
  return `<article class="finding${sevCls}" data-fid="${esc(f.id)}" data-line="${esc(f.lineId)}">
    <div class="finding-head">${badge}<span class="title">${esc(f.title)}</span></div>
    <p class="detail">${esc(f.detail)}</p>
    ${evidenceHtml(f)}
    ${draft}
    <div class="meta">${esc(meta.join(' · '))}</div>
    ${actions}
    ${val}
  </article>`;
}

function rejectBoxHtml(f) {  // nextsast:ignore ULTRA-GOV-004 — reject*·approve* 함수명(단어 경계 없는 정규식 오탐)
  const options = REJECT_REASONS.map((r, i) => `<label class="reason-option">
      <input type="radio" name="reason-${esc(f.id)}" value="${esc(r.code)}" ${i === 0 ? 'checked' : ''} />
      <span><span class="rl">${esc(r.label)}</span><span class="rh">${esc(r.hint)}</span></span>
    </label>`).join('');
  return `<div class="reject-box" data-reject-for="${esc(f.id)}">
    <fieldset>
      <legend>왜 거절하나요? 이유가 규칙 후보가 됩니다</legend>
      ${options}
    </fieldset>
    <input type="text" placeholder="메모(선택) — 예: 소액 환율 차이는 우리가 넘어갑니다" aria-label="거절 메모" />
    <div class="actions">
      <button class="btn small accent" type="button" data-action="submit-reject" data-fid="${esc(f.id)}">거절하고 회귀시험 돌리기</button>
      <button class="btn small ghost" type="button" data-action="cancel-reject">취소</button>
    </div>
  </div>`;
}

function validationHtml(v) {
  const val = v.validation;
  const pass = val.passed;
  const miss = val.missList && val.missList.length
    ? `<ul>${val.missList.map((m) => `<li>${esc(m.scenarioId)} ${esc(m.title)} — 라인 ${esc(m.line || '')} · ${esc(REASON_LABELS[m.type] || m.type)} ${esc(m.note || m.match || '')}</li>`).join('')}</ul>` : '';
  const fixed = val.fpFixed && val.fpFixed.length
    ? `<ul>${val.fpFixed.slice(0, 4).map((x) => `<li>${esc(x.scenarioId)} · ${esc((x.text || '').slice(0, 70))}</li>`).join('')}</ul>` : '';
  return `<div class="validation ${pass ? 'pass' : 'fail'}">
    <div class="vh"><span class="chip ${pass ? 'ok' : 'alert'}">${pass ? '규칙 활성화' : '규칙 차단'}</span> ${esc(v.rule.id)} · ${esc(v.rule.reasonText)}</div>
    <div class="vb">과거 ${val.cases}개 청구서 회귀시험 — 오탐 <b>${val.fpBefore} → ${val.fpAfter}</b> (${val.fpReduced > 0 ? `-${val.fpReduced}` : '변화 없음'}) · 미탐 <b>${val.misses}</b> · ${esc(val.reason)}</div>
    ${miss}${fixed}
  </div>`;
}

function renderResult() {
  const root = $('#result-root');
  const res = state.last;
  if (!res) { root.innerHTML = ''; return; }
  const sc = currentScenario();
  const isApproved = (f) => { const d = latestDecision(sc.id, f.id); return d && d.decision === 'approve'; };
  const alerts = res.alerts.filter((f) => !isApproved(f));
  const approved = res.alerts.filter((f) => isApproved(f));
  const quiet = res.findings.filter((f) => f.disposition === 'quiet');
  const s = res.summary;
  const bar = `<div class="summary-bar" role="group" aria-label="청구서 대조 요약">
    <div class="cell"><div class="v">${s.lines}</div><div class="k">청구 라인</div></div>
    <div class="cell"><div class="v alert">${res.alerts.length}</div><div class="k">사람에게 묻는 알림</div></div>
    <div class="cell"><div class="v">${s.gray}</div><div class="k">판단 갈림</div></div>
    <div class="cell"><div class="v quiet">${s.closed}</div><div class="k">조용히 통과</div></div>
    <div class="cell"><div class="v">${s.rulesApplied}</div><div class="k">학습 규칙 적용</div></div>
  </div>`;
  const head = alerts.length
    ? `<div class="section-title">알림 — 이의제기 초안 승인 대기 <span class="count">${alerts.length}건 — 높은 확신 ${alerts.filter((f) => f.reasonType !== 'gray').length} · 판단 갈림 ${alerts.filter((f) => f.reasonType === 'gray').length}</span></div>${alerts.map(findingCard).join('')}`
    : `<div class="panel" style="margin-top: 20px"><h3 style="font-size: 17px">알릴 것이 없습니다 — 조용한 청구서</h3><p class="hint" style="margin-top: 8px">약속과 다른 청구 라인을 찾지 못했습니다. 조용히 통과한 라인 ${quiet.length}건은 아래에 이유와 함께 기록했습니다.</p></div>`;
  const approvedHtml = approved.length
    ? `<div class="section-title">승인한 이의제기 초안 <span class="count">${approved.length}건 — 발송 대기</span></div>${approved.map(findingCard).join('')}` : '';
  const quietHtml = quiet.length
    ? `<div class="section-title">조용히 통과한 라인 <span class="count">${quiet.length}건 — 이유가 적힌 것만</span></div>${quiet.map(findingCard).join('')}` : '';
  root.innerHTML = bar + head + approvedHtml + quietHtml;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
}

function runSelected() {
  const sc = currentScenario();
  state.last = analyzeBilling(sc, { rules: state.active });
  state.step = 0; state.rejectOpen = null;
  renderScenarioList(); renderScenario(); renderResult(); renderReplay(); updateHeroStats();
}

function approveFinding(fid) {  // nextsast:ignore ULTRA-GOV-004 — reject*·approve* 함수명(단어 경계 없는 정규식 오탐)
  const sc = currentScenario();
  const f = state.last && state.last.findings.find((x) => x.id === fid);
  if (!f) return;
  state.decisions.push({
    scenarioId: sc.id, findingId: fid, lineId: f.lineId, reasonType: f.reasonType,
    title: f.title, decision: 'approve', at: new Date().toISOString(),
  });
  save(); renderResult(); renderRules();
}

function submitReject(fid) {
  const sc = currentScenario();
  const f = state.last && state.last.findings.find((x) => x.id === fid);
  if (!f) return;
  const box = document.querySelector(`[data-reject-for="${fid}"]`);
  if (!box) return;
  const picked = box.querySelector('input[type="radio"]:checked');
  const reasonCode = picked ? picked.value : 'this_only';
  const memo = (box.querySelector('input[type="text"]') || {}).value || '';
  const existing = [...state.active, ...state.blocked];
  const candidate = buildRuleCandidate(f, reasonCode, memo, sc.id, existing);
  const validation = validateCandidate(candidate, SCENARIOS, state.active);
  candidate.validation = validation;
  candidate.status = validation.passed ? 'active' : 'blocked';
  state.decisions.push({
    scenarioId: sc.id, findingId: fid, lineId: f.lineId, reasonType: f.reasonType, title: f.title,
    decision: 'reject', reasonCode: candidate.reasonCode, reasonText: candidate.reasonText,
    ruleId: candidate.id, accepted: validation.passed, at: new Date().toISOString(),
  });
  if (validation.passed) state.active.push(candidate); else state.blocked.push(candidate);
  state.lastValidation = { scenarioId: sc.id, findingId: fid, rule: candidate, validation };
  state.rejectOpen = null;
  save();
  state.last = analyzeBilling(sc, { rules: state.active });
  renderScenario(); renderResult(); renderRules(); renderReplay();
  const vbox = document.querySelector(`[data-fid="${fid}"] .validation`) || document.querySelector('.validation');
  if (vbox && vbox.scrollIntoView) vbox.scrollIntoView({ block: 'nearest' });
}

// ────────────────────────────── 재생 화면 ──────────────────────────────

function renderReplay() {
  if (!state.last) return;
  const res = state.last;
  const sc = currentScenario();
  $('#replay-scenario-note').textContent = `${sc.id} · ${sc.title} — 도구 호출 ${res.trace.length}단계 · 총 ${res.latencyMs}ms · 알림 ${res.alerts.length} · 조용히 통과 ${res.quies.length}`;
  const list = $('#timeline-list');
  /* nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음 */ list.innerHTML = res.trace.map((t, i) => `<button type="button" class="tl-step" role="listitem" data-step="${i}" aria-current="${i === state.step ? 'step' : 'false'}">
      <span class="tl-num">${String(t.seq).padStart(2, '0')}</span>
      <span><span class="tl-tool">${esc(t.tool)}</span><br><span class="tl-detail">${esc(t.detail)}</span></span>
      <span class="tl-ms">${esc(String(t.ms))}ms</span>
    </button>`).join('');
  const scrub = $('#replay-scrub');
  scrub.max = String(res.trace.length - 1);
  scrub.value = String(state.step);
  $('#replay-pos').textContent = `${state.step + 1} / ${res.trace.length}`;
  const t = res.trace[state.step];
  /* nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음 */ $('#replay-stage').innerHTML = `
    <div class="stage-step">단계 ${String(t.seq).padStart(2, '0')} · ${esc(t.tool)} · ${esc(String(t.ms))}ms</div>
    <h3>${esc(t.label)}</h3>
    <p class="stage-detail">${esc(t.detail)}</p>
    <pre>${esc(JSON.stringify(t.data, null, 2))}</pre>`;
}

function setStep(i) {
  if (!state.last) return;
  const n = state.last.trace.length;
  state.step = Math.max(0, Math.min(n - 1, i));
  renderReplay();
}

function stopPlay() {
  if (state.timer) { clearInterval(state.timer); state.timer = null; }
  state.playing = false;
  const btn = $('#replay-play');
  if (btn) btn.textContent = '재생';
}
function startPlay() {
  if (!state.last) return;
  if (state.playing) { stopPlay(); return; }
  state.playing = true;
  $('#replay-play').textContent = '멈춤';
  if (state.step >= state.last.trace.length - 1) state.step = 0;
  renderReplay();
  state.timer = setInterval(() => {
    if (state.step >= state.last.trace.length - 1) { stopPlay(); return; }
    state.step += 1;
    renderReplay();
  }, 900);
}

// ────────────────────────────── 규칙 화면 ──────────────────────────────

function scopeDesc(scope) {
  if (!scope) return '';
  if (scope.exact) {
    const g = scope.grayClass ? ` / ${GRAY_LABELS[scope.grayClass] || scope.grayClass}` : '';
    return `이 라인 한 건에만 · 청구서 ${scope.scenarioId || ''} · ${REASON_LABELS[scope.reasonType] || scope.reasonType || ''}${g}`;
  }
  const parts = [];
  if (scope.reasonType) parts.push(`알림 유형 ${REASON_LABELS[scope.reasonType] || scope.reasonType}`);
  if (scope.grayClass) parts.push(`판단 갈림 분류 ${GRAY_LABELS[scope.grayClass] || scope.grayClass}`);
  return parts.join(' · ') || '전체';
}

function ruleCard(r) {
  const v = r.validation;
  const stats = v ? `<div class="rule-stats">
      <span>시험한 청구서 <b>${v.cases}</b></span>
      <span>오탐 <b>${v.fpBefore} → ${v.fpAfter}</b></span>
      <span>미탐 <b>${v.misses}</b></span>
      <span>${v.passed ? '판정 통과' : '판정 차단'}</span>
    </div>` : '';
  const cls = r.status === 'blocked' ? 'alert' : 'ok';
  const from = r.fromFinding ? `출처 ${esc(r.fromFinding.scenarioId)} · 라인 ${esc(r.fromFinding.lineId || '')} · ${esc(r.fromFinding.title || '')}` : '';
  const missList = v && v.missList && v.missList.length
    ? `<div class="vb" style="margin-top: 8px"><b>차단 사유 — 놓치게 되는 정답 청구 이슈</b><ul>${v.missList.map((m) => `<li>${esc(m.scenarioId)} ${esc(m.title)} · 라인 ${esc(m.line || '')} ${esc(REASON_LABELS[m.type] || m.type)} ${esc(m.note || m.match || '')}</li>`).join('')}</ul></div>` : '';
  const fixed = v && v.fpFixed && v.fpFixed.length
    ? `<div class="vb" style="margin-top: 8px"><b>조용히 내려간 오탐</b><ul>${v.fpFixed.slice(0, 5).map((x) => `<li>${esc(x.scenarioId)} ${esc((x.text || '').slice(0, 80))}</li>`).join('')}</ul></div>` : '';
  return `<article class="rule">
    <div class="rule-head"><span class="rule-id">${esc(r.id)}</span><span class="chip ${cls}">${r.status === 'blocked' ? '차단됨' : '활성'}</span><strong>${esc(r.reasonText)}</strong></div>
    <div class="rule-scope">규칙 범위 — ${esc(scopeDesc(r.scope))}</div>
    <div class="why">${from}</div>
    ${stats}${missList}${fixed}
  </article>`;
}

function renderRules() {
  $('#active-count').textContent = `${state.active.length}건`;
  $('#blocked-count').textContent = `${state.blocked.length}건`;
  $('#active-rules').innerHTML = state.active.length ? state.active.map(ruleCard).join('') : `<p class="empty">활성 규칙이 없습니다.</p>`;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
  $('#blocked-rules').innerHTML = state.blocked.length ? state.blocked.map(ruleCard).join('') : `<p class="empty">차단된 후보가 없습니다.</p>`;  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
  const eps = BENCHMARK.learning.episodes;
  /* nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음 */ $('#learning-log').innerHTML = eps.map((e) => `<article class="rule">
      <div class="rule-head"><span class="rule-id">${esc(e.scenarioId)}</span><span class="chip ${e.accepted ? 'ok' : 'alert'}">${e.accepted ? '규칙 활성화' : '규칙 차단'}</span><span class="chip neutral">${esc(REJECT_REASONS.find((r) => r.code === e.reasonCode)?.label || e.reasonCode)}</span>${e.ruleId ? `<span class="rule-id">${esc(e.ruleId)}</span>` : ''}<strong>${esc(e.message)}</strong></div>
      <p class="why">${esc(e.why)}</p>
    </article>`).join('');
  const ds = state.decisions.slice().reverse();
  $('#decision-count').textContent = `${state.decisions.length}건`;
  $('#decision-log').innerHTML = ds.length  // nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음
    ? ds.map((d) => `<article class="rule"><div class="rule-head"><span class="rule-id">${esc(d.scenarioId)}</span><span class="chip ${d.decision === 'approve' ? 'ok' : d.accepted === false ? 'alert' : 'warn'}">${d.decision === 'approve' ? '승인' : d.accepted === false ? '거절 · 규칙 차단' : '거절 · 규칙 활성'}</span><strong>${esc(d.title || '')}</strong>${d.ruleId ? `<span class="rule-id">${esc(d.ruleId)}</span>` : ''}</div><p class="why">${esc(d.reasonText || '')} · ${esc((d.at || '').slice(0, 19).replace('T', ' '))}</p></article>`).join('')
    : `<p class="empty">아직 사람이 내린 결정이 없습니다. 대조 화면에서 알림을 승인하거나 거절해 보세요.</p>`;
}

// ────────────────────────────── 벤치마크 화면 ──────────────────────────────

function pct(x) { return `${(x * 100).toFixed(1)}%`; }

function renderBench() {
  const b = BENCHMARK;
  const s = b.systems;
  const sys = [s.baseline, s.agentBase, s.agentLearned];
  const names = { baseline: '단순 Baseline (합계 금액 비교)', 'agent-base': '에이전트 · 기본 규칙', 'agent-learned': '에이전트 · 학습 규칙 후' };
  $('#bench-note').textContent = `코퍼스 ${b.corpus.scenarios}개 청구서 · 라인 ${b.corpus.lines}건 · 정답 청구 이슈 ${b.corpus.mustFlag}건 · 시스템마다 ${b.repeat}회 반복(총 ${b.repeat * b.corpus.scenarios}회/시스템) · ${(b.generatedAt || '').slice(0, 10)} 실측`;
  const rows = sys.map((x) => `<tr class="${x.name === 'agent-learned' ? 'best' : ''}">
      <td><b>${esc(names[x.name])}</b></td>
      <td class="num">${x.precision.toFixed(3)}</td><td class="num">${x.recall.toFixed(3)}</td><td class="num"><b>${x.f1.toFixed(3)}</b></td>
      <td class="num">${x.tp}</td><td class="num">${x.fp}</td><td class="num">${x.fn}</td>
      <td class="num">${pct(x.falseAlarmRate)}</td><td class="num">${x.latencyMs.median.toFixed(2)}</td><td class="num">${x.latencyMs.p95.toFixed(2)}</td>
    </tr>`).join('');
  const bar = (label, value, cls) => `<div class="bar-row"><span>${esc(label)}</span><span class="bar-track"><span class="bar-fill ${cls}" style="display:block;width:${Math.round(value * 100)}%"></span></span><span class="bv">${value.toFixed(3)}</span></div>`;
  const runs = s.agentLearned.perRun.map((r, i) => `<tr><td class="num">${i + 1}</td><td class="num">${r.precision.toFixed(3)}</td><td class="num">${r.recall.toFixed(3)}</td><td class="num">${r.f1.toFixed(3)}</td><td class="num">${r.tp}</td><td class="num">${r.fp}</td><td class="num">${r.fn}</td><td class="num">${r.meanLatencyMs.toFixed(3)}</td></tr>`).join('');
  const ps = (sysName, i) => { const x = s[sysName].perScenario[i]; return `${x.fp}/${x.fn}`; };
  const tableRows = SCENARIOS.map((sc, i) => {
    const cat = CAT_LABEL[sc.category] || sc.category;
    const a = s.agentLearned.perScenario[i];
    const mark = a.fp || a.fn ? ' style="background: var(--warn-soft)"' : '';
    return `<tr${mark}><td class="num">${esc(sc.id)}</td><td class="wrap">${esc(sc.title)}</td><td>${esc(cat)}</td><td class="num">${ps('baseline', i)}</td><td class="num">${ps('agentBase', i)}</td><td class="num">${ps('agentLearned', i)}</td></tr>`;
  }).join('');
  const learnRows = b.learning.episodes.map((e) => `<tr><td class="num">${esc(e.scenarioId)}</td><td class="num">${esc(e.lineId || '')}</td><td>${esc(REJECT_REASONS.find((r) => r.code === e.reasonCode)?.label || e.reasonCode)}</td><td>${e.accepted ? '활성화 ' + esc(e.ruleId || '') : '차단 ' + esc(e.ruleId || '')}</td><td class="wrap">${esc(e.message)}</td></tr>`).join('');
  const catChips = Object.entries(b.corpus.byCategory).map(([k, v]) => `<span class="chip neutral">${esc(CAT_LABEL[k] || k)} ${v}</span>`).join(' ');
  const typeChips = Object.entries(b.corpus.mustByType).map(([k, v]) => `<span class="chip neutral">${esc(REASON_LABELS[k] || k)} ${v}</span>`).join(' ');
  const quietChips = Object.entries(b.corpus.quietByClass).map(([k, v]) => `<span class="chip neutral">${esc(QUIET_LABELS[k] || k)} ${v}</span>`).join(' ');
  const lat = s.agentLearned.latencyMs;
  const baseLat = s.baseline.latencyMs;
  /* nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음 */ $('#bench-root').innerHTML = `
    <div class="panel">
      <div class="panel-head"><h2 style="font-size: 20px">세 시스템 비교 — 같은 ${b.corpus.scenarios}개 청구서, 같은 채점</h2><span class="note">오알람률 = 오탐 / 전체 알림 (불필요한 알림률)</span></div>
      <div class="table-wrap"><table>
        <thead><tr><th>시스템</th><th class="num">정밀도</th><th class="num">재현율</th><th class="num">F1</th><th class="num">TP</th><th class="num">FP</th><th class="num">FN</th><th class="num">오알람률</th><th class="num">지연 중앙(ms)</th><th class="num">p95(ms)</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <div class="bars" style="margin-top: 20px">
        ${bar(names.baseline, s.baseline.f1, 'b1')}
        ${bar(names.agentBase, s.agentBase.f1, 'b2')}
        ${bar(names.agentLearned, s.agentLearned.f1, 'b3')}
      </div>
      <div class="legend"><span><i style="background: var(--accent)"></i>Baseline F1</span><span><i style="background: var(--warn)"></i>에이전트 기본 F1</span><span><i style="background: var(--ok)"></i>에이전트 학습 후 F1</span></div>
      <p class="hint" style="margin-top: 12px">기본 규칙만으로도 정답 청구 이슈 ${s.agentBase.tp}건을 모두 잡고(재현율 ${s.agentBase.recall.toFixed(2)}), 남은 오탐 ${s.agentBase.fp}건(판단 갈림)은 사람이 거절한 두 사유가 규칙이 되어 ${s.agentLearned.fp}건으로 줄었습니다. Baseline 은 공급가가 계약 정가 합계와 다르면 청구서 전체를 의심으로 올려 조용히 통과할 ${s.baseline.fp}개 라인을 오탐으로 내고, 할인 누락·자동갱신·무료 기간 과금 ${s.baseline.fn}건은 총액이 같아 놓칩니다.</p>
    </div>

    <div class="panel">
      <div class="panel-head"><h2 style="font-size: 20px">코퍼스 구성</h2><span class="note">라인 ${b.corpus.lines}건 · 정답 청구 이슈 ${b.corpus.mustFlag}건 · 조용히 통과 ${b.corpus.quietLines}건 · 판단 갈림 ${b.corpus.grayAlerts}건</span></div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap">${catChips}</div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px">${typeChips}</div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px">${quietChips}</div>
      <p class="hint" style="margin-top: 12px">정답 청구 이슈(mustFlag)는 단가·수량 초과(W1)·할인 누락(W2)·미합의 추가 항목(W3)·무료 기간 과금(W4)·자동갱신 철회 임박(W5)·이중 청구(W6)·약정 외 위약금(W7)입니다. 그 밖의 알림 — 판단 갈림을 포함해 — 모두 오탐(FP)으로 셉니다.</p>
    </div>

    <div class="panel">
      <div class="panel-head"><h2 style="font-size: 20px">다회 반복 — 에이전트(학습 후) ${b.repeat}회</h2><span class="note">지연 평균 ${lat.mean.toFixed(3)}ms ± ${lat.sd.toFixed(3)}ms · 범위 ${lat.min.toFixed(2)}–${lat.max.toFixed(2)}ms</span></div>
      <div class="table-wrap"><table>
        <thead><tr><th class="num">회차</th><th class="num">정밀도</th><th class="num">재현율</th><th class="num">F1</th><th class="num">TP</th><th class="num">FP</th><th class="num">FN</th><th class="num">시나리오 평균 지연(ms)</th></tr></thead>
        <tbody>${runs}</tbody>
      </table></div>
      <p class="hint" style="margin-top: 12px">판단은 결정적이라 정밀도·재현율은 회차마다 같습니다. 지연만 회차마다 달라집니다. Baseline 지연 중앙 ${baseLat.median.toFixed(2)}ms(±${baseLat.sd.toFixed(3)}) — 에이전트는 약 ${Math.max(1, Math.round(lat.median / Math.max(0.001, baseLat.median)))}배 더 걸리지만 그래도 1ms 아래입니다.</p>
    </div>

    <div class="panel">
      <div class="panel-head"><h2 style="font-size: 20px">청구서별 오탐/미탐 (FP/FN)</h2><span class="note">노란 줄 = 학습 후에도 남은 오탐 1건(모호한 실비 항목)</span></div>
      <div class="table-wrap"><table>
        <thead><tr><th class="num">ID</th><th>청구서</th><th>분류</th><th class="num">Baseline</th><th class="num">에이전트 기본</th><th class="num">에이전트 학습 후</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table></div>
    </div>

    <div class="panel">
      <div class="panel-head"><h2 style="font-size: 20px">거절 → 규칙 → 회귀시험 기록</h2><span class="note">스크립트 에피소드 ${b.repeat}회 반복에서 매번 같은 결과</span></div>
      <div class="table-wrap"><table>
        <thead><tr><th class="num">청구서</th><th class="num">라인</th><th>거절 사유</th><th>판정</th><th>회귀시험 결과</th></tr></thead>
        <tbody>${learnRows}</tbody>
      </table></div>
      <p class="hint" style="margin-top: 12px">세 번째 거절은 자동갱신 철회 마감(D-1) 알림을 넘기려 한 시도입니다. 그대로 규칙이 되면 그 라인을 놓치게 되어 미탐 1건으로 차단됩니다.</p>
    </div>`;
}

// ────────────────────────────── 공통 ──────────────────────────────

function updateHeroStats() {
  const s = BENCHMARK.systems;
  /* nextsast:ignore KR-GOV-KISA-1-04-XSS-001 — 정적 번들 데이터(SCENARIOS)·esc() 처리 값만 템플릿에 넣음 — 사용자 입력 없음 */ $('#hero-stats').innerHTML = `
    <div class="cell"><div class="v">${s.agentLearned.f1.toFixed(3)}</div><div class="k">에이전트 F1 (학습 규칙 후)</div></div>
    <div class="cell"><div class="v">${s.baseline.f1.toFixed(3)}</div><div class="k">단순 Baseline F1</div></div>
    <div class="cell"><div class="v">${s.agentLearned.tp} / ${BENCHMARK.corpus.mustFlag}</div><div class="k">정답 청구 이슈 재현 (미탐 ${s.agentLearned.fn})</div></div>
    <div class="cell"><div class="v">${BENCHMARK.repeat}회</div><div class="k">반복 실측 · ${BENCHMARK.corpus.scenarios}개 청구서</div></div>`;
}

function showView(name) {
  const views = ['triage', 'replay', 'rules', 'benchmark', 'how'];
  if (!views.includes(name)) name = 'triage';
  state.view = name;
  for (const v of views) {
    const sec = document.getElementById(`view-${v}`);
    if (sec) sec.hidden = v !== name;
  }
  document.querySelectorAll('[data-view-link]').forEach((a) => {
    if (a.dataset.viewLink === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (name === 'replay') renderReplay();
  if (name === 'rules') renderRules();
  if (name === 'benchmark') renderBench();
  if (name !== 'replay') stopPlay();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function onRoute() {
  const h = (location.hash || '#triage').replace('#', '');
  showView(h);
}

// ────────────────────────────── 이벤트 연결 ──────────────────────────────

function bindEvents() {
  $('#scenario-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-scenario]');
    if (!btn) return;
    state.selected = btn.dataset.scenario;
    state.last = null; state.lastValidation = null; state.rejectOpen = null;
    renderScenarioList(); renderScenario();
    $('#result-root').innerHTML = `<div class="panel" style="margin-top: 20px"><p class="hint">청구서를 골랐습니다. <b>청구서 대조 실행</b>을 누르면 계약 조건과 청구 라인을 대조합니다.</p></div>`;
  });
  $('#run-btn').addEventListener('click', () => { runSelected(); });
  $('#reset-state-btn').addEventListener('click', () => { resetLearning(); });
  $('#rules-reset-btn').addEventListener('click', () => { resetLearning(); });

  $('#result-root').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'approve') approveFinding(btn.dataset.fid);
    else if (action === 'open-reject') { state.rejectOpen = btn.dataset.fid; renderResult(); }
    else if (action === 'cancel-reject') { state.rejectOpen = null; renderResult(); }
    else if (action === 'submit-reject') submitReject(btn.dataset.fid);
  });

  $('#timeline-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-step]');
    if (!btn) return;
    stopPlay();
    setStep(Number(btn.dataset.step));
  });
  $('#replay-scrub').addEventListener('input', (e) => { stopPlay(); setStep(Number(e.target.value)); });
  $('#replay-play').addEventListener('click', startPlay);
  $('#replay-prev').addEventListener('click', () => { stopPlay(); setStep(state.step - 1); });
  $('#replay-next').addEventListener('click', () => { stopPlay(); setStep(state.step + 1); });

  window.addEventListener('hashchange', onRoute);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.rejectOpen) { state.rejectOpen = null; renderResult(); }
  });
}

function init() {
  loadSaved();
  bindEvents();
  updateHeroStats();
  renderScenarioList();
  const sc = currentScenario();
  state.last = analyzeBilling(sc, { rules: state.active });
  state.step = 0;
  renderScenario();
  renderResult();
  renderRules();
  renderBench();
  renderReplay();
  onRoute();
  window.__CBG_READY__ = { version: VERSION, scenarios: SCENARIOS.length, activeRules: state.active.length };
}

init();
