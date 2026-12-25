// 청구 대조관 — 계약·약속 조건 vs 실제 청구서 대조 에이전트 핵심 (브라우저·Node 공용, 의존성 0)
// 한 달치 청구서(라인 4줄)와 그 거래처와 맺은 계약·약속 조건을 받아
// ① 약속과 다른 청구(단가·수량 초과 · 할인 누락 · 미합의 추가 항목 · 무료 기간 과금 · 자동갱신 철회 임박 · 이중 청구 · 약정 외 위약금)
// ② 조용히 통과시킬 청구(계약 일치 · 할인 정상 적용 · 사전 승인 추가분 · 무료 기간 0원 · 일할 정산 · 부가세 표기 차이)
// ③ 판단이 갈리는 청구(반올림·환율 차 · 명시 안 된 부대비용 · 모호한 실비 항목)
// 를 가르고, 상태 머신 파이프라인의 판단 과정을 trace 로 남긴다.

import { nfc, squeeze, money, signedMoney } from './text.js';
import {
  REASON_LABELS, QUIET_LABELS, GRAY_LABELS, GRAY_REASONS, QUIET_REASONS,
} from './lexicon.js';

export const VERSION = '1.0.0';
export const RENEW_WINDOW_DAYS = 5;

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const round = (x) => Math.round(x * 100) / 100;

// ───────────────────────────── 상태 머신 ─────────────────────────────
// 청구 라인 하나가 거치는 상태 전이. 파이프라인은 이 표에 있는 전이만 허용한다.

export const STATE_MACHINE = {
  initial: 'ingested',
  states: ['ingested', 'normalized', 'parsed', 'matched', 'signalized', 'scored', 'triaged', 'policy_checked', 'alert_pending', 'closed', 'approved', 'rejected'],
  transitions: {
    ingested: ['normalized'],
    normalized: ['parsed'],
    parsed: ['matched'],
    matched: ['signalized'],
    signalized: ['scored'],
    scored: ['triaged'],
    triaged: ['policy_checked'],
    policy_checked: ['alert_pending', 'closed'],
    alert_pending: ['approved', 'rejected'],
    closed: [],
    approved: [],
    rejected: [],
  },
};

function walkStates(steps) {
  let cur = STATE_MACHINE.initial;
  const path = [cur];
  for (const next of steps) {
    const allowed = STATE_MACHINE.transitions[cur] || [];
    if (!allowed.includes(next)) throw new Error(`invalid state transition ${cur} → ${next}`);
    cur = next;
    path.push(cur);
  }
  return path;
}

// ───────────────────────────── 런북 규칙표 ─────────────────────────────

export const RUNBOOK = [
  { id: 'Q1', kind: 'quiet', quietClass: 'match', name: '계약과 일치', when: '단가·수량·금액이 계약서 약속과 같음' },
  { id: 'Q2', kind: 'quiet', quietClass: 'discount_applied', name: '할인 정상 적용', when: '약속한 할인이 청구서에 그대로 반영됨' },
  { id: 'Q3', kind: 'quiet', quietClass: 'approved_addon', name: '사전 승인 추가분', when: '계약 밖 항목이지만 사전에 승인한 금액 이내' },
  { id: 'Q4', kind: 'quiet', quietClass: 'free_ok', name: '무료 기간 정상 0원', when: '무료 제공 기간 안의 항목이 0원으로 청구됨' },
  { id: 'Q5', kind: 'quiet', quietClass: 'prorated', name: '약정 내 일할 정산', when: '중도 시작·종료에 따른 일할 계산이 계약 범위 안' },
  { id: 'Q6', kind: 'quiet', quietClass: 'vat_notation', name: '부가세 표기 차이', when: '부가세 포함/별도 표기만 다르고 합계 검산은 맞음' },
  { id: 'W1', kind: 'alert', reasonType: 'overcharge', name: '단가·수량 초과', when: '청구 단가나 수량이 계약서 약속을 넘음' },
  { id: 'W2', kind: 'alert', reasonType: 'discount', name: '할인 누락', when: '약속한 할인이 청구서에 반영되지 않음' },
  { id: 'W3', kind: 'alert', reasonType: 'unauthorized', name: '미합의 추가 항목', when: '계약에 없는 항목·수수료가 청구됨' },
  { id: 'W4', kind: 'alert', reasonType: 'free_period', name: '무료 기간 중 과금', when: '무료 제공 기간인데 요금이 청구됨' },
  { id: 'W5', kind: 'alert', reasonType: 'auto_renew', name: '자동갱신 철회 임박', when: '자동갱신 해지 마감이 5일 안으로 다가옴' },
  { id: 'W6', kind: 'alert', reasonType: 'double_bill', name: '이중 청구', when: '같은 항목이 한 청구서에 두 번 청구됨' },
  { id: 'W7', kind: 'alert', reasonType: 'penalty', name: '약정 외 위약금', when: '계약에 없는 위약금이 청구됨' },
  { id: 'G1', kind: 'gray', reasonType: 'gray', name: '판단 갈림', when: '소액 반올림·환율 차, 명시 안 된 부대비용 등 — 사람이 정함' },
];

// ───────────────────────────── 신호 추출 ─────────────────────────────
// 계약 조건(항목·할인·무료기간·승인 추가분·자동갱신·위약금 조항)과 청구 라인을 숫자로 맞대어 본다.

export function normalizeLine(l, i) {
  return {
    id: l.id || `L${i + 1}`,
    name: nfc(l.name || ''),
    qty: Number(l.qty == null ? 1 : l.qty),
    unitPrice: Number(l.unitPrice == null ? 0 : l.unitPrice),
    amount: Number(l.amount == null ? 0 : l.amount),
    note: nfc(l.note || ''),
    kind: l.kind || 'charge',
    prorated: l.prorated === true,
    ambiguity: l.ambiguity || null,
  };
}

export function normalizeItem(it) {
  return {
    name: nfc(it.name || ''),
    unitPrice: Number(it.unitPrice == null ? 0 : it.unitPrice),
    qty: Number(it.qty == null ? 1 : it.qty),
    discountPct: Number(it.discountPct == null ? 0 : it.discountPct),
    discountLabel: nfc(it.discountLabel || ''),
    freeUntil: it.freeUntil || null,
  };
}

/** 라인 하나의 신호 — 계약과 청구를 숫자로 맞대어 계산한다 */
export function deriveSignals(sc, line, index) {
  const contract = (sc && sc.contract) || {};
  const invoice = (sc && sc.invoice) || {};
  const items = Array.isArray(contract.items) ? contract.items : [];
  const lines = Array.isArray(invoice.lines) ? invoice.lines : [];
  const item = items.find((it) => squeeze(it.name) === squeeze(line.name)) || null;
  const addon = (Array.isArray(contract.approvedAddons) ? contract.approvedAddons : [])
    .find((a) => squeeze(a.name) === squeeze(line.name)) || null;
  const terms = contract.terms || {};
  const ar = terms.autoRenew || {};

  const dupOf = lines.findIndex((x, i) => i < index && squeeze(x.name) === squeeze(line.name));
  const duplicate = dupOf >= 0;

  const freeActive = !!(item && item.freeUntil && String(invoice.period || '') <= String(item.freeUntil));
  const discountPct = item ? Number(item.discountPct || 0) : 0;
  const expectedAmount = item
    ? (freeActive ? 0 : Math.round(item.unitPrice * item.qty * (1 - discountPct / 100)))
    : (addon ? Number(addon.amount) || 0 : 0);

  const unitOver = !!(item && Number(line.unitPrice) > item.unitPrice);
  const qtyOver = !!(item && Number(line.qty) > item.qty);
  const discountMissing = !!(item && !freeActive && discountPct > 0 && line.amount > expectedAmount);
  const freePeriod = !!(freeActive && line.amount > 0);
  const freeOk = !!(freeActive && line.amount === 0);
  const addonOver = !!(addon && line.amount > (Number(addon.amount) || 0));
  const approvedAddon = !!(addon && line.amount <= (Number(addon.amount) || 0));
  const prorated = !!(line.prorated && item && line.amount < expectedAmount);
  const ambiguity = line.ambiguity || null;
  const penaltyLine = line.kind === 'penalty';
  const penaltyClause = !!terms.penaltyClause;
  const unauthorized = !item && !addon && !penaltyLine && !ambiguity;
  const amountDiff = round(line.amount - expectedAmount);

  const autoRenewSoon = !!(ar.enabled && typeof ar.cancelByDaysLeft === 'number'
    && ar.cancelByDaysLeft <= RENEW_WINDOW_DAYS && (ar.anchorLine || 'L1') === line.id);
  const cancelByDaysLeft = ar.enabled && typeof ar.cancelByDaysLeft === 'number' ? ar.cancelByDaysLeft : null;

  const vatLabel = invoice.vatLabel || (contract.vatIncluded ? '포함' : '별도');
  const vatNotation = !!(contract.vatIncluded === false && vatLabel === '포함'
    && Number(invoice.supply) + Number(invoice.vat) === Number(invoice.total));

  return {
    item, addon, dupOf, duplicate, freeActive, discountPct, expectedAmount,
    unitOver, qtyOver, discountMissing, freePeriod, freeOk, addonOver, approvedAddon, prorated,
    ambiguity, penaltyLine, penaltyClause, unauthorized, amountDiff, autoRenewSoon, cancelByDaysLeft, vatNotation,
  };
}

// ───────────────────────────── 라인 분류 ─────────────────────────────

/**
 * 청구 라인 하나를 런북(Q1..Q6 → W1..W7 → G1)에 태워 disposition·분류·설명을 정한다.
 * @returns {{disposition:'quiet'|'alert', reasonType:string|null, quietClass:string|null, grayClass:string|null, runbookId:string, confidence:string|null, detail:string, title:string}}
 */
export function classifyLine(sc, line, index, sig) {
  const s = sig || deriveSignals(sc, line, index);
  const item = s.item;
  const name = line.name;

  const A = (reasonType, runbookId, detail, title) => ({
    disposition: 'alert', reasonType, quietClass: null, grayClass: null, runbookId, confidence: 'high', detail, title: title || name,
  });
  const G = (grayClass, detail) => ({
    disposition: 'alert', reasonType: 'gray', quietClass: null, grayClass, runbookId: 'G1', confidence: 'low', detail,
    title: `${name} — ${GRAY_LABELS[grayClass] || grayClass}`,
  });
  const Q = (quietClass, runbookId, detail) => ({
    disposition: 'quiet', reasonType: null, quietClass, grayClass: null, runbookId, confidence: null, detail, title: name,
  });

  // 1) 위약금 — 계약에 위약금 조항이 없으면 약정 외 위약금
  if (s.penaltyLine) {
    if (!s.penaltyClause) {
      return A('penalty', 'W7',
        `계약서(${sc.contract.contractNo || ''})에 위약금 조항이 없는데 "${name}" ${money(line.amount)}이(가) 청구되었습니다.`,
        `${name} — 위약금 조항 없음`);
    }
    return Q('match', 'Q1', '계약에 있는 위약금 조항에 따른 청구입니다');
  }

  // 2) 이중 청구 — 같은 이름이 앞 라인에 이미 있음
  if (s.duplicate) {
    const prev = sc.invoice.lines[s.dupOf];
    return A('double_bill', 'W6',
      `같은 항목 "${name}"이(가) L${s.dupOf + 1}에 이어 두 번 청구되었습니다 — 이중 청구 ${money(line.amount)}.`,
      `${name} — L${s.dupOf + 1}와 같은 항목 이중 청구`);
  }

  // 3) 자동갱신 철회 임박 — 계약의 대표 라인에 붙는다
  if (s.autoRenewSoon) {
    const ar = sc.contract.terms.autoRenew;
    const d = s.cancelByDaysLeft;
    return A('auto_renew', 'W5',
      `자동갱신 철회 마감이 D-${d} — ${ar.note || '지금 해지 의사를 밝히지 않으면 다음 해 약정이 자동 연장됩니다.'}`,
      `자동갱신 철회 마감 D-${d} — ${name}`);
  }

  // 4) 계약 항목과 이름이 맞는 라인
  if (item) {
    if (s.freePeriod) {
      return A('free_period', 'W4',
        `무료 기간(${item.freeUntil}까지)인데 "${name}" ${money(line.amount)}이(가) 청구되었습니다.`,
        `${name} — 무료 기간 중 ${money(line.amount)} 청구`);
    }
    if (s.unitOver) {
      const over = (line.unitPrice - item.unitPrice) * item.qty;
      return A('overcharge', 'W1',
        `청구 단가 ${money(line.unitPrice)}이(가) 계약 단가 ${money(item.unitPrice)}을 넘습니다 — ${item.qty}개 기준 ${money(over)} 더 청구되었습니다.`,
        `${name} — 단가 ${money(line.unitPrice - item.unitPrice)} 초과`);
    }
    if (s.qtyOver) {
      const over = line.amount - item.unitPrice * item.qty;
      return A('overcharge', 'W1',
        `청구 수량 ${line.qty}이(가) 계약 수량 ${item.qty}을 넘습니다 — ${money(over)} 더 청구되었습니다.`,
        `${name} — 수량 ${line.qty - item.qty} 초과`);
    }
    if (s.discountMissing) {
      const label = item.discountLabel || `할인 ${item.discountPct}%`;
      return A('discount', 'W2',
        `약속한 "${label}"이(가) 빠져 ${money(line.amount - s.expectedAmount)} 더 청구되었습니다 — 청구 ${money(line.amount)} · 약속 ${money(s.expectedAmount)}.`,
        `${name} — ${label} 누락`);
    }
    if (s.ambiguity === 'rounding_fx') {
      return G('rounding_fx', `환율·반올림 정산으로 ${money(Math.abs(s.amountDiff))} 차이 — 사람이 확인합니다.`);
    }
    if (s.ambiguity === 'unlisted_fee') {
      return G('unlisted_fee', `계약서에 항목이 없는 부대비용 "${name}" ${money(line.amount)} — 약관에 있는지 사람이 확인합니다.`);
    }
    if (s.ambiguity === 'discretionary') {
      return G('discretionary', `실비 범위가 모호한 "${name}" ${money(line.amount)} — 사람이 확인합니다.`);
    }
    if (s.freeOk) {
      return Q('free_ok', 'Q4', `무료 기간(${item.freeUntil}까지) 안의 항목이 0원으로 청구되었습니다`);
    }
    if (s.prorated) {
      return Q('prorated', 'Q5', `일할 정산 ${money(line.amount)} — 계약 단가 ${money(item.unitPrice)} 기준 범위 안입니다`);
    }
    if (s.discountPct > 0 && line.amount === s.expectedAmount) {
      return Q('discount_applied', 'Q2', `약속한 "${item.discountLabel || `할인 ${s.discountPct}%`}"이(가) 반영되었습니다 (${money(line.amount)})`);
    }
    if (line.amount === s.expectedAmount) {
      if (index === 0 && s.vatNotation) {
        return Q('vat_notation', 'Q6', '청구서에 "부가세 포함"으로 적혀 있지만 공급가 + 부가세 합계가 계약 조건(별도)과 같습니다');
      }
      return Q('match', 'Q1', '단가·수량·금액이 계약서 약속과 같습니다');
    }
    if (line.amount > s.expectedAmount) {
      return A('overcharge', 'W1',
        `계약 기준 기대 금액 ${money(s.expectedAmount)}보다 ${money(line.amount - s.expectedAmount)} 더 청구되었습니다.`,
        `${name} — ${signedMoney(s.amountDiff)} 초과`);
    }
    return Q('prorated', 'Q5', `일할 정산 ${money(line.amount)} — 계약 기준 ${money(s.expectedAmount)}보다 적게 청구되었습니다`);
  }

  // 5) 계약 항목에 없는 라인
  if (s.approvedAddon) {
    return Q('approved_addon', 'Q3', `사전 승인된 추가 항목(${money(s.addon.amount)} 이내, ${s.addon.approvedAt || '승인'})입니다`);
  }
  if (s.addon && s.addonOver) {
    return A('overcharge', 'W1',
      `사전 승인된 금액 ${money(s.addon.amount)}보다 ${money(line.amount - s.addon.amount)} 많게 청구되었습니다.`,
      `${name} — 승인 금액 ${money(line.amount - s.addon.amount)} 초과`);
  }
  if (s.ambiguity === 'unlisted_fee') {
    return G('unlisted_fee', `계약서에 항목이 없는 부대비용 "${name}" ${money(line.amount)} — 약관에 있는지 사람이 확인합니다.`);
  }
  if (s.ambiguity === 'discretionary') {
    return G('discretionary', `실비 범위가 모호한 "${name}" ${money(line.amount)} — 사람이 확인합니다.`);
  }
  if (s.ambiguity === 'rounding_fx') {
    return G('rounding_fx', `환율·반올림 정산 차이 ${money(Math.abs(s.amountDiff))} — 사람이 확인합니다.`);
  }
  return A('unauthorized', 'W3',
    `계약서(${sc.contract.contractNo || ''})에 없는 "${name}" ${money(line.amount)}이(가) 청구되었습니다.`,
    `${name} — 계약에 없는 항목`);
}

export function priorityOf(sc, line, sig, cls) {
  const reasons = [];
  let level = 'low';
  if (cls.disposition === 'alert' && cls.reasonType !== 'gray') {
    level = (Math.abs(sig.amountDiff) >= 30000 || cls.reasonType === 'auto_renew') ? 'high' : 'medium';
    reasons.push(`${REASON_LABELS[cls.reasonType] || cls.reasonType} — ${signedMoney(sig.amountDiff)}`);
  } else if (cls.reasonType === 'gray') {
    reasons.push(GRAY_LABELS[cls.grayClass] || cls.grayClass);
  } else {
    reasons.push(QUIET_LABELS[cls.quietClass] || cls.quietClass);
  }
  return { level, reasons };
}

// ───────────────────────────── 이의제기 메일 초안 ─────────────────────────────

/** 승인하면 청구처에 보낼 이의제기·정정 요청 메일 초안을 만든다 */
export function buildDraft(f, sc) {
  const c = sc.contract || {};
  const inv = sc.invoice || {};
  const head = `${sc.vendor || c.vendor || '정산'} 담당자님께,`;
  const sign = `\n감사합니다.\n${inv.period || ''} 청구서 ${inv.invoiceNo || ''} 확인 요청드립니다.`;
  if (f.reasonType === 'auto_renew') {
    const ar = c.terms && c.terms.autoRenew ? c.terms.autoRenew : {};
    return `${head}\n${c.contractNo || ''} 계약의 자동갱신 철회 마감이 D-${ar.cancelByDaysLeft}로 안내되어 확인 부탁드립니다.\n` +
      `이번 계약은 자동 연장하지 않고 종료하겠습니다. 철회가 정상 접수되었는지 회신 부탁드립니다.\n` +
      `(안내 문구: ${ar.note || '만료 전 해지 의사 표시'})${sign}`;
  }
  if (f.reasonType === 'gray') {
    return `${head}\n${inv.period || ''} 청구서(${inv.invoiceNo || ''})의 "${f.name}" 항목에 대해 확인 부탁드립니다.\n` +
      `- 청구 금액: ${money(f.amount)}\n- 계약서(${c.contractNo || ''}) 기준: ${money(f.expected)}\n` +
      `계약에 명시된 부분인지, 근거 조항을 회신해 주시면 검토하겠습니다.${sign}`;
  }
  return `${head}\n${inv.period || ''} 청구서(${inv.invoiceNo || ''})의 "${f.name}" 항목이 계약서(${c.contractNo || ''})와 다르게 청구되어 확인 부탁드립니다.\n` +
    `- 청구 금액: ${money(f.amount)}\n- 계약서 기준: ${money(f.expected)}\n- 차액: ${signedMoney(f.diff)}\n` +
    `사유: ${f.detail}\n계약 조건대로 정정해 주시거나 근거를 회신해 주세요.${sign}`;
}

// ───────────────────────────── 규칙 매칭 ─────────────────────────────

export function ruleMatches(rule, finding, scenarioId) {
  const s = rule.scope || {};
  if (s.scenarioId && s.scenarioId !== scenarioId) return false;
  if (s.reasonType && s.reasonType !== finding.reasonType) return false;
  if (s.grayClass && s.grayClass !== (finding.grayClass || null)) return false;
  if (s.quoteSq && squeeze(finding.quote || '') !== s.quoteSq) return false;
  return true;
}

// ───────────────────────────── 메인 ─────────────────────────────

export function analyzeBilling(input, opts = {}) {
  const started = now();
  const src = input || {};
  const id = src.id || 'adhoc';
  const title = src.title || '';
  const vendor = nfc(src.vendor || (src.contract && src.contract.vendor) || '');
  const contractRaw = src.contract || {};
  const invoiceRaw = src.invoice || {};
  const rules = (opts.rules || []).filter((r) => r && r.status !== 'blocked');
  const trace = [];
  let seq = 0;
  const step = (tool, label, detail, data, ms) => {
    trace.push({ seq: ++seq, tool, label, detail, data, ms: round(ms || 0) });
  };

  // 1) 청구서·계약 정규화
  const t = now();
  const contract = {
    contractNo: nfc(contractRaw.contractNo || ''),
    vendor: nfc(contractRaw.vendor || vendor),
    signedAt: contractRaw.signedAt || null,
    term: nfc(contractRaw.term || ''),
    vatIncluded: contractRaw.vatIncluded === true,
    paymentDueDays: contractRaw.paymentDueDays == null ? null : Number(contractRaw.paymentDueDays),
    notes: nfc(contractRaw.notes || ''),
    items: (Array.isArray(contractRaw.items) ? contractRaw.items : []).map(normalizeItem),
    approvedAddons: (Array.isArray(contractRaw.approvedAddons) ? contractRaw.approvedAddons : []).map((a) => ({
      name: nfc(a.name || ''), amount: Number(a.amount) || 0, approvedAt: a.approvedAt || null, note: nfc(a.note || ''),
    })),
    terms: contractRaw.terms || {},
  };
  const invoice = {
    invoiceNo: nfc(invoiceRaw.invoiceNo || ''),
    period: nfc(invoiceRaw.period || ''),
    issuedAt: invoiceRaw.issuedAt || null,
    dueDate: invoiceRaw.dueDate || null,
    vatLabel: invoiceRaw.vatLabel || (contract.vatIncluded ? '포함' : '별도'),
    lines: (Array.isArray(invoiceRaw.lines) ? invoiceRaw.lines : []).map(normalizeLine),
    supply: Number(invoiceRaw.supply == null ? 0 : invoiceRaw.supply),
    vat: Number(invoiceRaw.vat == null ? 0 : invoiceRaw.vat),
    total: Number(invoiceRaw.total == null ? 0 : invoiceRaw.total),
  };
  const sc = { id, title, vendor, contract, invoice, mustFlag: src.mustFlag || [] };
  const lineSum = invoice.lines.reduce((a, l) => a + l.amount, 0);
  {
    const byKind = {};
    invoice.lines.forEach((l) => { byKind[l.kind] = (byKind[l.kind] || 0) + 1; });
    step('normalize_billing', '청구서·계약 정규화',
      `${vendor} · ${invoice.period || '기간 없음'} 청구서 ${invoice.invoiceNo || ''} — 라인 ${invoice.lines.length}건 · 공급가 ${money(invoice.supply)} · 부가세 ${money(invoice.vat)} (${invoice.vatLabel}) · 합계 ${money(invoice.total)}${lineSum === invoice.supply ? ' · 검산 일치' : ` · 검산 불일치(라인 합 ${money(lineSum)})`}`,
      {
        vendor, contractNo: contract.contractNo, invoiceNo: invoice.invoiceNo, period: invoice.period,
        issuedAt: invoice.issuedAt, dueDate: invoice.dueDate, vatLabel: invoice.vatLabel,
        supply: invoice.supply, vat: invoice.vat, total: invoice.total, lineSum, arithmeticOk: lineSum === invoice.supply,
        byKind, lines: invoice.lines.map((l) => ({ id: l.id, name: l.name, qty: l.qty, unitPrice: l.unitPrice, amount: l.amount })),
      }, now() - t);
  }

  // 2) 계약 조건 파싱
  {
    const t2 = now();
    const discounts = contract.items.filter((it) => it.discountPct > 0).map((it) => ({ name: it.name, pct: it.discountPct, label: it.discountLabel }));
    const frees = contract.items.filter((it) => it.freeUntil).map((it) => ({ name: it.name, freeUntil: it.freeUntil }));
    const ar = contract.terms.autoRenew || {};
    step('parse_contract_terms', '계약 조건 파싱',
      `약속 항목 ${contract.items.length} · 할인 ${discounts.length} · 무료기간 ${frees.length} · 사전 승인 추가 ${contract.approvedAddons.length} · 자동갱신 ${ar.enabled ? `켬(철회 D-${ar.cancelByDaysLeft})` : '끔'} · 위약금 조항 ${contract.terms.penaltyClause ? '있음' : '없음'}`,
      {
        contractNo: contract.contractNo, term: contract.term, vatIncluded: contract.vatIncluded, paymentDueDays: contract.paymentDueDays,
        notes: contract.notes, items: contract.items, discounts, frees, approvedAddons: contract.approvedAddons,
        autoRenew: ar.enabled ? { enabled: true, cancelByDaysLeft: ar.cancelByDaysLeft, anchorLine: ar.anchorLine || 'L1', note: ar.note || '' } : { enabled: false },
        penaltyClause: !!contract.terms.penaltyClause,
      }, now() - t2);
  }

  // 3) 청구 라인 ↔ 계약 항목 매칭
  const signals = invoice.lines.map((line, i) => deriveSignals(sc, line, i));
  {
    const t3 = now();
    const rows = invoice.lines.map((line, i) => {
      const s = signals[i];
      const how = s.item ? 'item' : (s.addon ? 'addon' : (line.kind === 'penalty' ? 'penalty' : 'none'));
      const why = s.item ? `계약 항목 "${s.item.name}"` : s.addon ? `사전 승인 "${s.addon.name}"` : line.kind === 'penalty' ? '위약금 라인' : (line.ambiguity ? `판단 갈림(${GRAY_LABELS[line.ambiguity] || line.ambiguity})` : '계약에 없는 항목');
      return { lineId: line.id, name: line.name, how, why, duplicateOf: s.duplicate ? invoice.lines[s.dupOf].id : null };
    });
    const c = { item: 0, addon: 0, penalty: 0, none: 0 };
    rows.forEach((r) => { c[r.how] = (c[r.how] || 0) + 1; });
    step('match_lines', '청구 라인 ↔ 계약 항목 매칭',
      `라인 ${invoice.lines.length}건 중 계약 항목 ${c.item} · 사전 승인 ${c.addon} · 위약금 ${c.penalty} · 계약 밖 ${c.none}`,
      { matches: rows }, now() - t3);
  }

  // 4) 신호 추출
  {
    const t4 = now();
    const count = (k) => signals.filter((s) => s[k]).length;
    const rows = invoice.lines.map((line, i) => {
      const s = signals[i];
      return {
        lineId: line.id, name: line.name, expected: s.expectedAmount, billed: line.amount, diff: s.amountDiff,
        unitOver: s.unitOver, qtyOver: s.qtyOver, discountMissing: s.discountMissing, unauthorized: s.unauthorized,
        freePeriod: s.freePeriod, freeOk: s.freeOk, approvedAddon: s.approvedAddon, addonOver: s.addonOver,
        prorated: s.prorated, duplicate: s.duplicate, penaltyLine: s.penaltyLine, autoRenewSoon: s.autoRenewSoon,
        vatNotation: s.vatNotation, ambiguity: s.ambiguity,
      };
    });
    step('extract_signals', '신호 추출',
      `단가 초과 ${count('unitOver')} · 수량 초과 ${count('qtyOver')} · 할인 누락 ${count('discountMissing')} · 미합의 ${count('unauthorized')} · 무료기간 과금 ${count('freePeriod')} · 무료 0원 ${count('freeOk')} · 자동갱신 임박 ${count('autoRenewSoon')} · 이중 ${count('duplicate')} · 위약금 ${count('penaltyLine')} · 승인 추가 ${count('approvedAddon')} · 일할 ${count('prorated')} · 판단 갈림 ${signals.filter((s) => s.ambiguity).length}`,
      { signals: rows }, now() - t4);
  }

  // 5) 금액 차이 평가
  {
    const t5 = now();
    const expectedTotal = signals.reduce((a, s) => a + (s.expectedAmount || 0), 0);
    const billedTotal = invoice.supply;
    const diff = billedTotal - expectedTotal;
    const rows = invoice.lines.map((line, i) => {
      const s = signals[i];
      const absDiff = line.amount - s.expectedAmount;
      const level = absDiff === 0 ? 'none' : Math.abs(absDiff) >= 30000 ? 'high' : 'medium';
      return { lineId: line.id, name: line.name, expected: s.expectedAmount, billed: line.amount, diff: round(absDiff), level };
    });
    const c = { high: 0, medium: 0, none: 0 };
    rows.forEach((r) => { c[r.level] = (c[r.level] || 0) + 1; });
    step('assess_amounts', '금액 차이 평가',
      `기대 공급가 ${money(expectedTotal)} vs 청구 공급가 ${money(billedTotal)} — 차액 ${signedMoney(diff)} · 차액 있는 라인 ${rows.filter((r) => r.diff !== 0).length}건 (차액 큼 ${c.high} · 중간 ${c.medium})`,
      { expectedTotal, billedTotal, diff: round(diff), lines: rows }, now() - t5);
  }

  // 6) 런북 매칭 → 7) Quiet vs Alert 분류
  const clsByLine = invoice.lines.map((line, i) => classifyLine(sc, line, i, signals[i]));
  const findings = [];
  let findingSeq = 0;
  {
    const t6 = now();
    const hits = [];
    invoice.lines.forEach((line, i) => {
      const cls = clsByLine[i];
      const s = signals[i];
      const isAlert = cls.disposition === 'alert';
      const path = walkStates(['normalized', 'parsed', 'matched', 'signalized', 'scored', 'triaged', 'policy_checked', isAlert ? 'alert_pending' : 'closed']);
      const pri = priorityOf(sc, line, s, cls);
      const f = {
        id: `F-${String(++findingSeq).padStart(2, '0')}`,
        lineId: line.id,
        at: invoice.issuedAt,
        vendor: vendor || contract.vendor,
        name: line.name,
        qty: line.qty,
        unitPrice: line.unitPrice,
        amount: line.amount,
        expected: s.expectedAmount,
        diff: round(line.amount - s.expectedAmount),
        note: line.note,
        kind: line.kind,
        reasonType: isAlert ? cls.reasonType : null,
        grayClass: isAlert && cls.reasonType === 'gray' ? cls.grayClass : null,
        quietClass: isAlert ? null : cls.quietClass,
        runbookId: cls.runbookId,
        disposition: cls.disposition,
        confidence: cls.confidence,
        hitl: isAlert,
        decision: isAlert ? 'pending' : null,
        ruleId: null,
        quietReason: isAlert ? null : (QUIET_REASONS[cls.quietClass] || cls.quietClass),
        title: cls.title,
        detail: cls.detail,
        quote: `${line.name} ${line.amount}`,
        draft: '',
        priority: pri,
        evidence: {
          contract: {
            contractNo: contract.contractNo, vendor: contract.vendor, term: contract.term, vatIncluded: contract.vatIncluded,
            notes: contract.notes, item: s.item, addon: s.addon,
            autoRenew: s.autoRenewSoon ? (contract.terms.autoRenew || {}) : null,
          },
          line: { id: line.id, name: line.name, qty: line.qty, unitPrice: line.unitPrice, amount: line.amount, note: line.note, kind: line.kind, prorated: line.prorated, ambiguity: line.ambiguity },
          signals: {
            expectedAmount: s.expectedAmount, amountDiff: s.amountDiff, unitOver: s.unitOver, qtyOver: s.qtyOver,
            discountMissing: s.discountMissing, discountPct: s.discountPct, unauthorized: s.unauthorized, freePeriod: s.freePeriod,
            freeOk: s.freeOk, approvedAddon: s.approvedAddon, addonOver: s.addonOver, prorated: s.prorated,
            duplicate: s.duplicate, dupOf: s.duplicate ? invoice.lines[s.dupOf].id : null, penaltyLine: s.penaltyLine,
            penaltyClause: s.penaltyClause, autoRenewSoon: s.autoRenewSoon, cancelByDaysLeft: s.cancelByDaysLeft,
            vatNotation: s.vatNotation, ambiguity: s.ambiguity, freeActive: s.freeActive, freeUntil: s.item ? s.item.freeUntil : null,
          },
        },
        states: path,
        state: path[path.length - 1],
      };
      if (isAlert) f.draft = buildDraft(f, sc);
      findings.push(f);
      hits.push({ lineId: line.id, ruleId: cls.runbookId, disposition: cls.disposition, reasonType: f.reasonType, quietClass: f.quietClass, grayClass: f.grayClass });
    });
    const rc = {};
    hits.forEach((h) => { rc[h.ruleId] = (rc[h.ruleId] || 0) + 1; });
    step('match_runbook', '런북 규칙 매칭',
      `런북 ${RUNBOOK.length}종 중 ${Object.keys(rc).length}종 적중 — ${Object.entries(rc).map(([k, v]) => `${k} ${v}`).join(' · ') || '없음'}`,
      { hits, runbook: RUNBOOK.map((r) => ({ id: r.id, name: r.name, kind: r.kind })) }, now() - t6);
  }
  {
    const t7 = now();
    const alerts = findings.filter((f) => f.disposition === 'alert');
    const quies = findings.filter((f) => f.disposition === 'quiet');
    const byReason = {};
    alerts.forEach((f) => { byReason[f.reasonType] = (byReason[f.reasonType] || 0) + 1; });
    const byQuiet = {};
    quies.forEach((f) => { byQuiet[f.quietClass] = (byQuiet[f.quietClass] || 0) + 1; });
    step('classify_charge', 'Quiet vs Alert 분류',
      `알림 후보 ${alerts.length}건(높은 확신 ${alerts.filter((f) => f.confidence === 'high').length} · 판단 갈림 ${alerts.filter((f) => f.reasonType === 'gray').length}) · 조용히 통과 ${quies.length}건(${Object.entries(byQuiet).map(([k, v]) => `${QUIET_LABELS[k] || k} ${v}`).join(' · ') || '없음'})`,
      {
        alerts: alerts.map((f) => ({ id: f.id, lineId: f.lineId, name: f.name, reasonType: f.reasonType, grayClass: f.grayClass, runbookId: f.runbookId, diff: f.diff })),
        quiet: quies.map((f) => ({ id: f.id, lineId: f.lineId, name: f.name, quietClass: f.quietClass, runbookId: f.runbookId })),
        byReason, byQuiet,
      }, now() - t7);
  }

  // 8) 학습 규칙 적용
  {
    const t8 = now();
    const hits = [];
    for (const f of findings) {
      if (f.disposition !== 'alert') continue;
      for (const rule of rules) {
        if (!ruleMatches(rule, f, id)) continue;
        f.disposition = 'quiet';
        f.ruleId = rule.id;
        f.hitl = false;
        f.decision = null;
        f.confidence = null;
        f.quietReason = `학습 규칙 ${rule.id} — ${rule.reasonText}`;
        f.state = 'closed';
        f.states = walkStates(['normalized', 'parsed', 'matched', 'signalized', 'scored', 'triaged', 'policy_checked', 'closed']);
        hits.push({ findingId: f.id, lineId: f.lineId, ruleId: rule.id, reason: rule.reasonText, name: f.name });
        break;
      }
    }
    const quietN = findings.filter((f) => f.disposition === 'quiet').length;
    step('apply_policy', '학습 규칙 적용',
      `활성 규칙 ${rules.length}건 중 적용 ${hits.length}건 — 조용히 ${quietN} · 남은 알림 ${findings.length - quietN}`,
      { activeRules: rules.map((r) => ({ id: r.id, reason: r.reasonText, scope: r.scope })), hits }, now() - t8);
  }

  // 9) HITL 승인 요청
  const alerts = findings.filter((f) => f.disposition === 'alert');
  const quies = findings.filter((f) => f.disposition === 'quiet');
  {
    const t9 = now();
    const gray = alerts.filter((f) => f.reasonType === 'gray').length;
    step('escalate_hitl', '사람 승인 요청(HITL)',
      alerts.length
        ? `이의제기 초안 승인 요청 ${alerts.length}건 — 높은 확신 ${alerts.length - gray} · 판단 갈림 ${gray}`
        : '알림 없음 — 조용한 청구서',
      {
        pending: alerts.map((f) => ({ id: f.id, lineId: f.lineId, name: f.name, title: f.title, reasonType: f.reasonType, confidence: f.confidence, diff: f.diff })),
        closed: quies.map((f) => ({ id: f.id, lineId: f.lineId, quietClass: f.quietClass })),
      }, now() - t9);
  }

  const totalMs = now() - started;
  return {
    version: VERSION,
    scenarioId: id,
    title,
    vendor,
    findings,
    alerts,
    quies,
    summary: {
      lines: invoice.lines.length,
      alerts: alerts.length,
      urgent: alerts.filter((f) => f.reasonType !== 'gray').length,
      gray: alerts.filter((f) => f.reasonType === 'gray').length,
      closed: quies.length,
      rulesApplied: findings.filter((f) => f.ruleId).length,
      diffTotal: round(findings.reduce((a, f) => a + (f.disposition === 'alert' && f.reasonType !== 'gray' ? Math.max(0, f.diff) : 0), 0)),
    },
    trace,
    latencyMs: round(totalMs),
  };
}

export { REASON_LABELS, QUIET_LABELS, GRAY_LABELS, GRAY_REASONS };
