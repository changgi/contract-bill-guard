// 단순 합계 비교 Baseline — "청구서 공급가액이 계약서 정가 합계(단가×수량)와 다르면 청구서 전체를 의심으로 올린다"
// 흔한 첫 청구 대조 봇이다. 할인·무료 기간·일할 정산·사전 승인 추가분을 구분하지 못해
// 조용히 통과할 청구서를 의심으로 올리고(오탐), 할인 누락·무료 기간 과금·자동갱신처럼
// 총액이 정가와 같은 함정은 놓친다(미탐).

const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

/** 계약서 정가 합계 — 할인·무료 기간·승인 추가분을 무시한 단가×수량 합 */
export function baselineListTotal(contract) {
  return (contract && Array.isArray(contract.items) ? contract.items : [])
    .reduce((a, it) => a + (Number(it.unitPrice) || 0) * (Number(it.qty) || 0), 0);
}

export function baselineAnalyze(sc) {
  const t0 = now();
  const contract = (sc && sc.contract) || {};
  const invoice = (sc && sc.invoice) || {};
  const listTotal = baselineListTotal(contract);
  const supply = Number(invoice.supply || 0);
  const flags = [];
  if (supply !== listTotal) {
    for (const line of invoice.lines || []) {
      flags.push({
        lineId: line.id,
        reason: 'total_mismatch',
        text: `${line.name || ''} ${line.amount ?? 0} — 공급가 ${supply} ≠ 계약 정가 합계 ${listTotal}`,
      });
    }
  }
  const t1 = now();
  return { flags, listTotal, supply, diff: supply - listTotal, latencyMs: Math.round((t1 - t0) * 100) / 100 };
}
