// 청구 대조관 — 텍스트 도구 (브라우저·Node 공용, 의존성 0)
// 정규화 · 비교용 형태 · 잘라내기 · HTML 이스케이프 · 금액 표기

export function nfc(s) {
  return (s == null ? '' : String(s)).normalize('NFC');
}

const PUNCT_SQUEEZE = /[\s\u00a0\u3000]+|[「」『』"'“”‘’()\[\]{}<>《》〈〉·•,，、;；:：.!?。！？…~\-–—_/\\|]/g;

/** 공백·문장부호를 걷어낸 비교용 형태 */
export function squeeze(s) {
  return nfc(s).toLowerCase().replace(PUNCT_SQUEEZE, '');
}

export function clip(s, n = 100) {
  const t = nfc(s).replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
}

export function tokenize(s) {
  return nfc(s).toLowerCase().match(/[가-힣a-z0-9_./-]+/g) || [];
}

/** 금액 표기 — 12000 → "12,000원" */
export function money(n) {
  const v = Math.round(Number(n) || 0);
  return `${v.toLocaleString('ko-KR')}원`;
}

/** 부호 있는 차액 — 3000 → "+3,000원", -40 → "-40원" */
export function signedMoney(n) {
  const v = Math.round(Number(n) || 0);
  if (v === 0) return '0원';
  return `${v > 0 ? '+' : '-'}${Math.abs(v).toLocaleString('ko-KR')}원`;
}

export function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
