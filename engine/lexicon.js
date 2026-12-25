// 청구 대조관 — 어휘 사전 (알림 유형 · 조용히 통과 사유 · 판단 갈림 분류 · 거절 사유)
// "조용히 통과" 와 "알림" 을 가르는 근거가 되는 이름표.

/** 알림이 필요한 이유(알림 유형) */
export const REASON_LABELS = {
  overcharge: '단가·수량 초과',
  discount: '약속된 할인 누락',
  unauthorized: '미합의 추가 항목',
  free_period: '무료 기간 중 과금',
  auto_renew: '자동갱신 철회 임박',
  double_bill: '이중 청구',
  penalty: '약정 외 위약금',
  gray: '판단 갈림',
};

/** 조용히 통과시키는 이유 */
export const QUIET_LABELS = {
  match: '계약과 일치',
  discount_applied: '할인 정상 적용',
  approved_addon: '사전 승인 추가분',
  free_ok: '무료 기간 정상 0원',
  prorated: '약정 내 일할 정산',
  vat_notation: '부가세 표기 차이',
};

export const QUIET_REASONS = {
  match: '단가·수량·금액이 계약서 약속과 같습니다',
  discount_applied: '약속한 할인이 청구서에 그대로 반영되었습니다',
  approved_addon: '계약 밖 항목이지만 사전에 승인한 금액 이내입니다',
  free_ok: '무료 제공 기간 안의 항목이 0원으로 청구되었습니다',
  prorated: '중도 시작·종료에 따른 일할 계산이 계약 범위 안입니다',
  vat_notation: '부가세 포함/별도 표기만 다르고 합계 검산은 맞습니다',
};

/** 판단이 갈리는 알림의 분류 */
export const GRAY_LABELS = {
  rounding_fx: '반올림·환율 차',
  unlisted_fee: '명시 안 된 부대비용',
  discretionary: '모호한 실비 항목',
  unclassified: '미분류 판단 갈림',
};

export const GRAY_REASONS = {
  rounding_fx: '소액 반올림·환율 정산 차이 — 이의제기할 만한 금액인지 사람이 정합니다.',
  unlisted_fee: '계약서에 항목이 없는 부대비용 — 약관에 있는지 사람이 정합니다.',
  discretionary: '실비 범위가 모호한 항목 — 계약 문구를 사람이 확인합니다.',
  unclassified: '명확한 런북 규칙에 걸리지 않았습니다 — 사람이 확인합니다.',
};

/** 거절 사유 — 사람이 고르는 이유와 그것이 만드는 규칙의 범위 */
export const REJECT_REASONS = [
  {
    code: 'rounding_ok', label: '반올림·환율 차는 알리지 않음',
    hint: '소액 환율·반올림 정산 차이를 앞으로 조용히 통과시킵니다.',
    scope: { reasonType: 'gray', grayClass: 'rounding_fx' },
  },
  {
    code: 'unlisted_ok', label: '명시 안 된 부대비용은 알리지 않음',
    hint: '계약서에 항목이 없는 부대비용을 앞으로 조용히 통과시킵니다.',
    scope: { reasonType: 'gray', grayClass: 'unlisted_fee' },
  },
  {
    code: 'gray_ok', label: '이 유형의 판단 갈림은 알리지 않음',
    hint: '이 분류의 판단 갈림 라인을 앞으로 조용히 통과시킵니다.',
    dynamicGray: true, scope: { reasonType: 'gray' },
  },
  {
    code: 'this_only', label: '이 라인만 넘어감',
    hint: '이 청구서의 이 라인 한 건에만 적용합니다.',
    scope: { exact: true },
  },
];
