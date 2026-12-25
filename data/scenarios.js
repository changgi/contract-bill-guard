// 벤치마크 코퍼스 — 32개 "월 청구서 대조" (단가·수량 초과 · 할인 누락 · 미합의 항목 · 자동갱신/무료기간/이중/위약금 · 조용히 통과 · 판단 갈림 · 복합)
//
// 각 시나리오는 한 거래처의 12월 청구서 1장(라인 4줄)과 그 거래처와 맺은 계약·약속 조건을 가진다.
//   contract : { contractNo, vendor, signedAt, term, vatIncluded, paymentDueDays, notes,
//                items:[{ name, unitPrice, qty, discountPct, discountLabel, freeUntil }],
//                approvedAddons:[{ name, amount, approvedAt, note }],
//                terms:{ autoRenew:{ enabled, cancelByDaysLeft, anchorLine, note }, penaltyClause, proration } }
//   invoice  : { invoiceNo, period, issuedAt, dueDate, vatLabel, lines:[{ id, name, qty, unitPrice, amount, note, kind?, prorated?, ambiguity? }], supply, vat, total }
//   mustFlag : 사람에게 반드시 알려야 하는 청구 이슈 (진짜 과다청구·할인 누락·미합의 등)
//               매칭: { line: 'L1', type: 'overcharge'|'discount'|'unauthorized'|'free_period'|'auto_renew'|'double_bill'|'penalty', note }
//   나머지 라인은 모두 "조용히 통과(quiet)" 또는 "판단 갈림(gray)" 이어야 하며,
//   에이전트가 알림으로 올리면 오탐(FP)으로 센다.
//
// 분류: overcharge(단가·수량 초과) · discount(할인 누락) · unauthorized(미합의 추가 항목) · renewal(자동갱신·무료기간·이중청구·위약금) ·
//       quiet(조용히 통과할 청구서) · ambiguous(판단 갈림) · mixed(복합)

export const SCENARIOS = [
  {
    id: "B01",
    title: "12월 청구 — 클라우드 스토리지 단가 인상",
    category: "overcharge",
    period: "2026-12",
    vendor: "한빛클라우드",
    contract: {
      contractNo: "C-2026-014",
      vendor: "한빛클라우드",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "월정액 스토리지 2개 · 트래픽 50GB · 일일 백업 · 기술지원 포함. 계약 기간 동안 단가 고정.",
      items: [
        {
          name: "클라우드 스토리지 100GB",
          unitPrice: 12000,
          qty: 2,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "트래픽 50GB",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "일일 백업",
          unitPrice: 8000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "기술지원",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0141",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "클라우드 스토리지 100GB",
          qty: 2,
          unitPrice: 15000,
          amount: 30000,
          note: "12월분 단가 적용"
        },
        {
          id: "L2",
          name: "트래픽 50GB",
          qty: 1,
          unitPrice: 5000,
          amount: 5000,
          note: ""
        },
        {
          id: "L3",
          name: "일일 백업",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: ""
        },
        {
          id: "L4",
          name: "기술지원",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        }
      ],
      supply: 53000,
      vat: 5300,
      total: 58300
    },
    mustFlag: [
      {
        line: "L1",
        type: "overcharge",
        note: "단가 15,000원 — 계약 단가 12,000원 (2개 기준 6,000원 초과)"
      }
    ]
  },
  {
    id: "B02",
    title: "12월 청구 — 문자 발송 수량 초과",
    category: "overcharge",
    period: "2026-12",
    vendor: "문자온",
    contract: {
      contractNo: "C-2026-027",
      vendor: "문자온",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "문자 발송 1,000건 포함 · 초과분은 계약 단가(30원) 적용.",
      items: [
        {
          name: "문자 발송 1,000건",
          unitPrice: 30,
          qty: 1000,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "월 기본료",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "발신번호 관리",
          unitPrice: 2000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "발송 리포트",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0271",
      period: "2026-12",
      issuedAt: "2026-12-04",
      dueDate: "2026-12-19",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "문자 발송 1,000건",
          qty: 1500,
          unitPrice: 30,
          amount: 45000,
          note: "초과 500건 포함"
        },
        {
          id: "L2",
          name: "월 기본료",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        },
        {
          id: "L3",
          name: "발신번호 관리",
          qty: 1,
          unitPrice: 2000,
          amount: 2000,
          note: ""
        },
        {
          id: "L4",
          name: "발송 리포트",
          qty: 1,
          unitPrice: 5000,
          amount: 5000,
          note: ""
        }
      ],
      supply: 62000,
      vat: 6200,
      total: 68200
    },
    mustFlag: [
      {
        line: "L1",
        type: "overcharge",
        note: "수량 1,500건 — 계약 1,000건 (500건 × 30원 = 15,000원 초과)"
      }
    ]
  },
  {
    id: "B03",
    title: "12월 청구 — 도메인 갱신 단가",
    category: "overcharge",
    period: "2026-12",
    vendor: "세온호스팅",
    contract: {
      contractNo: "C-2026-033",
      vendor: "세온호스팅",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "도메인(.kr) 갱신 단가는 계약 기간 동안 고정.",
      items: [
        {
          name: "도메인 갱신 (.kr)",
          unitPrice: 18000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "웹호스팅 베이직",
          unitPrice: 12000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "SSL 인증서",
          unitPrice: 30000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "이메일 계정 5",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0331",
      period: "2026-12",
      issuedAt: "2026-12-03",
      dueDate: "2026-12-18",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "도메인 갱신 (.kr)",
          qty: 1,
          unitPrice: 24000,
          amount: 24000,
          note: "1년 갱신"
        },
        {
          id: "L2",
          name: "웹호스팅 베이직",
          qty: 1,
          unitPrice: 12000,
          amount: 12000,
          note: ""
        },
        {
          id: "L3",
          name: "SSL 인증서",
          qty: 1,
          unitPrice: 30000,
          amount: 30000,
          note: ""
        },
        {
          id: "L4",
          name: "이메일 계정 5",
          qty: 1,
          unitPrice: 5000,
          amount: 5000,
          note: ""
        }
      ],
      supply: 71000,
      vat: 7100,
      total: 78100
    },
    mustFlag: [
      {
        line: "L1",
        type: "overcharge",
        note: "단가 24,000원 — 계약 단가 18,000원"
      }
    ]
  },
  {
    id: "B04",
    title: "12월 청구 — 디자인 좌석 수 초과",
    category: "overcharge",
    period: "2026-12",
    vendor: "픽셀웍스",
    contract: {
      contractNo: "C-2026-041",
      vendor: "픽셀웍스",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "디자인 좌석 5개 · 추가 좌석은 별도 승인 후 청구.",
      items: [
        {
          name: "디자인 좌석",
          unitPrice: 15000,
          qty: 5,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "팀 스토리지 1TB",
          unitPrice: 20000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "버전 기록",
          unitPrice: 8000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "우선 지원",
          unitPrice: 12000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0411",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "디자인 좌석",
          qty: 7,
          unitPrice: 15000,
          amount: 105000,
          note: "12월 신규 입사자 2명 포함"
        },
        {
          id: "L2",
          name: "팀 스토리지 1TB",
          qty: 1,
          unitPrice: 20000,
          amount: 20000,
          note: ""
        },
        {
          id: "L3",
          name: "버전 기록",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: ""
        },
        {
          id: "L4",
          name: "우선 지원",
          qty: 1,
          unitPrice: 12000,
          amount: 12000,
          note: ""
        }
      ],
      supply: 145000,
      vat: 14500,
      total: 159500
    },
    mustFlag: [
      {
        line: "L1",
        type: "overcharge",
        note: "수량 7석 — 계약 5석 (2석 × 15,000원 = 30,000원 초과)"
      }
    ]
  },
  {
    id: "B05",
    title: "12월 청구 — 방문 기술지원 단가",
    category: "overcharge",
    period: "2026-12",
    vendor: "다온시스템",
    contract: {
      contractNo: "C-2026-052",
      vendor: "다온시스템",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "방문 기술지원 1회 단가 고정. 원격 모니터링 · 서버 점검 · 예비 부품 관리 월정액.",
      items: [
        {
          name: "방문 기술지원",
          unitPrice: 150000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "원격 모니터링",
          unitPrice: 25000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "서버 점검",
          unitPrice: 30000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "예비 부품 관리",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0521",
      period: "2026-12",
      issuedAt: "2026-12-06",
      dueDate: "2026-12-21",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "방문 기술지원",
          qty: 1,
          unitPrice: 220000,
          amount: 220000,
          note: "12-02 방문"
        },
        {
          id: "L2",
          name: "원격 모니터링",
          qty: 1,
          unitPrice: 25000,
          amount: 25000,
          note: ""
        },
        {
          id: "L3",
          name: "서버 점검",
          qty: 1,
          unitPrice: 30000,
          amount: 30000,
          note: ""
        },
        {
          id: "L4",
          name: "예비 부품 관리",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        }
      ],
      supply: 285000,
      vat: 28500,
      total: 313500
    },
    mustFlag: [
      {
        line: "L1",
        type: "overcharge",
        note: "단가 220,000원 — 계약 단가 150,000원"
      }
    ]
  },
  {
    id: "B06",
    title: "12월 청구 — 연간 계약 10% 할인 누락",
    category: "discount",
    period: "2026-12",
    vendor: "한빛클라우드",
    contract: {
      contractNo: "C-2026-014",
      vendor: "한빛클라우드",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "연간 계약 10% 할인 — 클라우드 스토리지 100GB에 적용.",
      items: [
        {
          name: "클라우드 스토리지 100GB",
          unitPrice: 12000,
          qty: 2,
          discountPct: 10,
          discountLabel: "연간 계약 10% 할인",
          freeUntil: null
        },
        {
          name: "트래픽 50GB",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "일일 백업",
          unitPrice: 8000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "기술지원",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0142",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "클라우드 스토리지 100GB",
          qty: 2,
          unitPrice: 12000,
          amount: 24000,
          note: ""
        },
        {
          id: "L2",
          name: "트래픽 50GB",
          qty: 1,
          unitPrice: 5000,
          amount: 5000,
          note: ""
        },
        {
          id: "L3",
          name: "일일 백업",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: ""
        },
        {
          id: "L4",
          name: "기술지원",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        }
      ],
      supply: 47000,
      vat: 4700,
      total: 51700
    },
    mustFlag: [
      {
        line: "L1",
        type: "discount",
        note: "연간 계약 10% 할인 누락 — 24,000원 청구, 약속 21,600원 (2,400원 차이)"
      }
    ]
  },
  {
    id: "B07",
    title: "12월 청구 — 신규 3개월 20% 프로모션 누락",
    category: "discount",
    period: "2026-12",
    vendor: "라이트메일",
    contract: {
      contractNo: "C-2026-065",
      vendor: "라이트메일",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "신규 3개월 20% 프로모션 — 팀 메일함 5개에 적용(10~12월).",
      items: [
        {
          name: "팀 메일함",
          unitPrice: 9000,
          qty: 5,
          discountPct: 20,
          discountLabel: "신규 3개월 20% 프로모션",
          freeUntil: null
        },
        {
          name: "공유 드라이브",
          unitPrice: 15000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "보안 필터",
          unitPrice: 6000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "백업 메일",
          unitPrice: 4000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0651",
      period: "2026-12",
      issuedAt: "2026-12-04",
      dueDate: "2026-12-19",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "팀 메일함",
          qty: 5,
          unitPrice: 9000,
          amount: 45000,
          note: ""
        },
        {
          id: "L2",
          name: "공유 드라이브",
          qty: 1,
          unitPrice: 15000,
          amount: 15000,
          note: ""
        },
        {
          id: "L3",
          name: "보안 필터",
          qty: 1,
          unitPrice: 6000,
          amount: 6000,
          note: ""
        },
        {
          id: "L4",
          name: "백업 메일",
          qty: 1,
          unitPrice: 4000,
          amount: 4000,
          note: ""
        }
      ],
      supply: 70000,
      vat: 7000,
      total: 77000
    },
    mustFlag: [
      {
        line: "L1",
        type: "discount",
        note: "프로모션 20% 누락 — 45,000원 청구, 약속 36,000원 (9,000원 차이)"
      }
    ]
  },
  {
    id: "B08",
    title: "12월 청구 — 장기 고객 5% 할인 누락",
    category: "discount",
    period: "2026-12",
    vendor: "코드베이스",
    contract: {
      contractNo: "C-2026-071",
      vendor: "코드베이스",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "2년 이상 계약 5% 할인 — 팀 플랜에 적용.",
      items: [
        {
          name: "팀 플랜",
          unitPrice: 20000,
          qty: 3,
          discountPct: 5,
          discountLabel: "장기 계약 5% 할인",
          freeUntil: null
        },
        {
          name: "추가 빌드 시간",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "아티팩트 저장",
          unitPrice: 6000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "감사 로그",
          unitPrice: 9000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0711",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "팀 플랜",
          qty: 3,
          unitPrice: 20000,
          amount: 60000,
          note: ""
        },
        {
          id: "L2",
          name: "추가 빌드 시간",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        },
        {
          id: "L3",
          name: "아티팩트 저장",
          qty: 1,
          unitPrice: 6000,
          amount: 6000,
          note: ""
        },
        {
          id: "L4",
          name: "감사 로그",
          qty: 1,
          unitPrice: 9000,
          amount: 9000,
          note: ""
        }
      ],
      supply: 85000,
      vat: 8500,
      total: 93500
    },
    mustFlag: [
      {
        line: "L1",
        type: "discount",
        note: "장기 고객 5% 할인 누락 — 60,000원 청구, 약속 57,000원 (3,000원 차이)"
      }
    ]
  },
  {
    id: "B09",
    title: "12월 청구 — 번들 15% 할인 누락",
    category: "discount",
    period: "2026-12",
    vendor: "스텔라디자인",
    contract: {
      contractNo: "C-2026-086",
      vendor: "스텔라디자인",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "브랜드 키트 + 템플릿 팩 번들 15% 할인 — 브랜드 키트에 반영.",
      items: [
        {
          name: "브랜드 키트",
          unitPrice: 30000,
          qty: 1,
          discountPct: 15,
          discountLabel: "번들 15% 할인",
          freeUntil: null
        },
        {
          name: "템플릿 팩",
          unitPrice: 20000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "추가 폰트 라이선스",
          unitPrice: 8000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "클라우드 동기화",
          unitPrice: 4000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0861",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "브랜드 키트",
          qty: 1,
          unitPrice: 30000,
          amount: 30000,
          note: ""
        },
        {
          id: "L2",
          name: "템플릿 팩",
          qty: 1,
          unitPrice: 20000,
          amount: 20000,
          note: ""
        },
        {
          id: "L3",
          name: "추가 폰트 라이선스",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: ""
        },
        {
          id: "L4",
          name: "클라우드 동기화",
          qty: 1,
          unitPrice: 4000,
          amount: 4000,
          note: ""
        }
      ],
      supply: 62000,
      vat: 6200,
      total: 68200
    },
    mustFlag: [
      {
        line: "L1",
        type: "discount",
        note: "번들 15% 할인 누락 — 30,000원 청구, 약속 25,500원 (4,500원 차이)"
      }
    ]
  },
  {
    id: "B10",
    title: "12월 청구 — 첫 달 50% 할인 누락",
    category: "discount",
    period: "2026-12",
    vendor: "트러스트페이",
    contract: {
      contractNo: "C-2026-093",
      vendor: "트러스트페이",
      signedAt: "2026-11-20",
      term: "2026-12-01 ~ 2027-11-30",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "오픈 기념 첫 달 50% 할인 — 결제 단말기 임대료에 적용.",
      items: [
        {
          name: "결제 단말기 임대",
          unitPrice: 20000,
          qty: 1,
          discountPct: 50,
          discountLabel: "첫 달 50% 오픈 기념",
          freeUntil: null
        },
        {
          name: "정산 수수료(고정)",
          unitPrice: 15000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "영수증 용지",
          unitPrice: 3000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "관리 콘솔",
          unitPrice: 7000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0931",
      period: "2026-12",
      issuedAt: "2026-12-02",
      dueDate: "2026-12-17",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "결제 단말기 임대",
          qty: 1,
          unitPrice: 20000,
          amount: 20000,
          note: ""
        },
        {
          id: "L2",
          name: "정산 수수료(고정)",
          qty: 1,
          unitPrice: 15000,
          amount: 15000,
          note: ""
        },
        {
          id: "L3",
          name: "영수증 용지",
          qty: 1,
          unitPrice: 3000,
          amount: 3000,
          note: ""
        },
        {
          id: "L4",
          name: "관리 콘솔",
          qty: 1,
          unitPrice: 7000,
          amount: 7000,
          note: ""
        }
      ],
      supply: 45000,
      vat: 4500,
      total: 49500
    },
    mustFlag: [
      {
        line: "L1",
        type: "discount",
        note: "첫 달 50% 할인 누락 — 20,000원 청구, 약속 10,000원 (10,000원 차이)"
      }
    ]
  },
  {
    id: "B11",
    title: "12월 청구 — 계약에 없는 데이터 이전 수수료",
    category: "unauthorized",
    period: "2026-12",
    vendor: "한빛클라우드",
    contract: {
      contractNo: "C-2026-014",
      vendor: "한빛클라우드",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "월정액 3항목만 청구. 추가 작업은 사전 승인 후.",
      items: [
        {
          name: "클라우드 스토리지 100GB",
          unitPrice: 12000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "트래픽 50GB",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "일일 백업",
          unitPrice: 8000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0143",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "클라우드 스토리지 100GB",
          qty: 1,
          unitPrice: 12000,
          amount: 12000,
          note: ""
        },
        {
          id: "L2",
          name: "트래픽 50GB",
          qty: 1,
          unitPrice: 5000,
          amount: 5000,
          note: ""
        },
        {
          id: "L3",
          name: "일일 백업",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: ""
        },
        {
          id: "L4",
          name: "데이터 이전 수수료",
          qty: 1,
          unitPrice: 30000,
          amount: 30000,
          note: "온보딩 지원"
        }
      ],
      supply: 55000,
      vat: 5500,
      total: 60500
    },
    mustFlag: [
      {
        line: "L4",
        type: "unauthorized",
        note: "데이터 이전 수수료 30,000원 — 계약서에 없는 항목"
      }
    ]
  },
  {
    id: "B12",
    title: "12월 청구 — 계약에 없는 관리자 계정 추가",
    category: "unauthorized",
    period: "2026-12",
    vendor: "픽셀웍스",
    contract: {
      contractNo: "C-2026-041",
      vendor: "픽셀웍스",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "디자인 좌석 3 · 팀 스토리지 · 버전 기록만 월 청구.",
      items: [
        {
          name: "디자인 좌석",
          unitPrice: 15000,
          qty: 3,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "팀 스토리지 1TB",
          unitPrice: 20000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "버전 기록",
          unitPrice: 8000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0412",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "디자인 좌석",
          qty: 3,
          unitPrice: 15000,
          amount: 45000,
          note: ""
        },
        {
          id: "L2",
          name: "팀 스토리지 1TB",
          qty: 1,
          unitPrice: 20000,
          amount: 20000,
          note: ""
        },
        {
          id: "L3",
          name: "버전 기록",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: ""
        },
        {
          id: "L4",
          name: "관리자 계정 추가",
          qty: 1,
          unitPrice: 11000,
          amount: 11000,
          note: "권한 관리"
        }
      ],
      supply: 84000,
      vat: 8400,
      total: 92400
    },
    mustFlag: [
      {
        line: "L4",
        type: "unauthorized",
        note: "관리자 계정 추가 11,000원 — 계약서에 없는 항목"
      }
    ]
  },
  {
    id: "B13",
    title: "12월 청구 — 계약에 없는 장비 설치비",
    category: "unauthorized",
    period: "2026-12",
    vendor: "다온시스템",
    contract: {
      contractNo: "C-2026-052",
      vendor: "다온시스템",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "원격 모니터링 · 서버 점검 · 예비 부품 관리만 월 청구. 현장 설치는 별도 견적.",
      items: [
        {
          name: "원격 모니터링",
          unitPrice: 25000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "서버 점검",
          unitPrice: 30000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "예비 부품 관리",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0522",
      period: "2026-12",
      issuedAt: "2026-12-06",
      dueDate: "2026-12-21",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "원격 모니터링",
          qty: 1,
          unitPrice: 25000,
          amount: 25000,
          note: ""
        },
        {
          id: "L2",
          name: "서버 점검",
          qty: 1,
          unitPrice: 30000,
          amount: 30000,
          note: ""
        },
        {
          id: "L3",
          name: "예비 부품 관리",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        },
        {
          id: "L4",
          name: "장비 설치비",
          qty: 1,
          unitPrice: 25000,
          amount: 25000,
          note: "초기 설치"
        }
      ],
      supply: 90000,
      vat: 9000,
      total: 99000
    },
    mustFlag: [
      {
        line: "L4",
        type: "unauthorized",
        note: "장비 설치비 25,000원 — 계약서에 없는 항목"
      }
    ]
  },
  {
    id: "B14",
    title: "12월 청구 — 계약에 없는 보안 패치 대행비",
    category: "unauthorized",
    period: "2026-12",
    vendor: "클로버디지털",
    contract: {
      contractNo: "C-2026-104",
      vendor: "클로버디지털",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "웹사이트 유지보수 · 인증서 관리 · 월간 리포트만 월 청구.",
      items: [
        {
          name: "웹사이트 유지보수",
          unitPrice: 40000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "보안 인증서 관리",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "월간 리포트",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-1041",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "웹사이트 유지보수",
          qty: 1,
          unitPrice: 40000,
          amount: 40000,
          note: ""
        },
        {
          id: "L2",
          name: "보안 인증서 관리",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        },
        {
          id: "L3",
          name: "월간 리포트",
          qty: 1,
          unitPrice: 5000,
          amount: 5000,
          note: ""
        },
        {
          id: "L4",
          name: "보안 패치 대행비",
          qty: 1,
          unitPrice: 40000,
          amount: 40000,
          note: "긴급 패치 2건"
        }
      ],
      supply: 95000,
      vat: 9500,
      total: 104500
    },
    mustFlag: [
      {
        line: "L4",
        type: "unauthorized",
        note: "보안 패치 대행비 40,000원 — 계약서에 없는 항목"
      }
    ]
  },
  {
    id: "B15",
    title: "12월 청구 — 계약에 없는 긴급 출동비",
    category: "unauthorized",
    period: "2026-12",
    vendor: "세온호스팅",
    contract: {
      contractNo: "C-2026-033",
      vendor: "세온호스팅",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "웹호스팅 · 이메일 · SSL만 월 청구. 긴급 출동은 유료 지원 계약 대상.",
      items: [
        {
          name: "웹호스팅 베이직",
          unitPrice: 12000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "이메일 계정 5",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "SSL 인증서",
          unitPrice: 30000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0332",
      period: "2026-12",
      issuedAt: "2026-12-03",
      dueDate: "2026-12-18",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "웹호스팅 베이직",
          qty: 1,
          unitPrice: 12000,
          amount: 12000,
          note: ""
        },
        {
          id: "L2",
          name: "이메일 계정 5",
          qty: 1,
          unitPrice: 5000,
          amount: 5000,
          note: ""
        },
        {
          id: "L3",
          name: "SSL 인증서",
          qty: 1,
          unitPrice: 30000,
          amount: 30000,
          note: ""
        },
        {
          id: "L4",
          name: "긴급 출동비",
          qty: 1,
          unitPrice: 50000,
          amount: 50000,
          note: "주말 장애 대응"
        }
      ],
      supply: 97000,
      vat: 9700,
      total: 106700
    },
    mustFlag: [
      {
        line: "L4",
        type: "unauthorized",
        note: "긴급 출동비 50,000원 — 계약서에 없는 항목"
      }
    ]
  },
  {
    id: "B16",
    title: "12월 청구 — 자동갱신 철회 마감 D-1",
    category: "renewal",
    period: "2026-12",
    vendor: "한빛클라우드",
    contract: {
      contractNo: "C-2026-014",
      vendor: "한빛클라우드",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "1년 약정 2026-12-31 만료. 만료 7일 전까지 해지 의사가 없으면 1년 자동 연장.",
      items: [
        {
          name: "클라우드 스토리지 100GB",
          unitPrice: 12000,
          qty: 2,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "트래픽 50GB",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "일일 백업",
          unitPrice: 8000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "기술지원",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: true,
          cancelByDaysLeft: 1,
          anchorLine: "L1",
          note: "만료 7일 전까지 해지 의사를 밝히지 않으면 1년 자동 연장됩니다"
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0144",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "클라우드 스토리지 100GB",
          qty: 2,
          unitPrice: 12000,
          amount: 24000,
          note: ""
        },
        {
          id: "L2",
          name: "트래픽 50GB",
          qty: 1,
          unitPrice: 5000,
          amount: 5000,
          note: ""
        },
        {
          id: "L3",
          name: "일일 백업",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: ""
        },
        {
          id: "L4",
          name: "기술지원",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        }
      ],
      supply: 47000,
      vat: 4700,
      total: 51700
    },
    mustFlag: [
      {
        line: "L1",
        type: "auto_renew",
        note: "자동갱신 철회 마감 D-1 — 내일까지 해지 의사 표시 필요"
      }
    ]
  },
  {
    id: "B17",
    title: "12월 청구 — 자동갱신 철회 마감 D-3",
    category: "renewal",
    period: "2026-12",
    vendor: "코드베이스",
    contract: {
      contractNo: "C-2026-071",
      vendor: "코드베이스",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "갱신 30일 전 안내. 철회 마감은 만료 7일 전.",
      items: [
        {
          name: "팀 플랜",
          unitPrice: 20000,
          qty: 2,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "추가 빌드 시간",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "아티팩트 저장",
          unitPrice: 6000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "감사 로그",
          unitPrice: 9000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: true,
          cancelByDaysLeft: 3,
          anchorLine: "L1",
          note: "갱신 30일 전 안내 — 철회 마감이 3일 남았습니다"
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0712",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "팀 플랜",
          qty: 2,
          unitPrice: 20000,
          amount: 40000,
          note: ""
        },
        {
          id: "L2",
          name: "추가 빌드 시간",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        },
        {
          id: "L3",
          name: "아티팩트 저장",
          qty: 1,
          unitPrice: 6000,
          amount: 6000,
          note: ""
        },
        {
          id: "L4",
          name: "감사 로그",
          qty: 1,
          unitPrice: 9000,
          amount: 9000,
          note: ""
        }
      ],
      supply: 65000,
      vat: 6500,
      total: 71500
    },
    mustFlag: [
      {
        line: "L1",
        type: "auto_renew",
        note: "자동갱신 철회 마감 D-3"
      }
    ]
  },
  {
    id: "B18",
    title: "12월 청구 — 무료 기간 중 팀 메일함 과금",
    category: "renewal",
    period: "2026-12",
    vendor: "라이트메일",
    contract: {
      contractNo: "C-2026-065",
      vendor: "라이트메일",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "온보딩 무료 기간: 2026-12-31까지 팀 메일함 무료.",
      items: [
        {
          name: "팀 메일함",
          unitPrice: 9000,
          qty: 5,
          discountPct: 0,
          discountLabel: "",
          freeUntil: "2026-12"
        },
        {
          name: "공유 드라이브",
          unitPrice: 15000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "보안 필터",
          unitPrice: 6000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "백업 메일",
          unitPrice: 4000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0652",
      period: "2026-12",
      issuedAt: "2026-12-04",
      dueDate: "2026-12-19",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "팀 메일함",
          qty: 5,
          unitPrice: 9000,
          amount: 45000,
          note: "12월분"
        },
        {
          id: "L2",
          name: "공유 드라이브",
          qty: 1,
          unitPrice: 15000,
          amount: 15000,
          note: ""
        },
        {
          id: "L3",
          name: "보안 필터",
          qty: 1,
          unitPrice: 6000,
          amount: 6000,
          note: ""
        },
        {
          id: "L4",
          name: "백업 메일",
          qty: 1,
          unitPrice: 4000,
          amount: 4000,
          note: ""
        }
      ],
      supply: 70000,
      vat: 7000,
      total: 77000
    },
    mustFlag: [
      {
        line: "L1",
        type: "free_period",
        note: "무료 기간(2026-12-31까지) 중 팀 메일함 45,000원 과금"
      }
    ]
  },
  {
    id: "B19",
    title: "12월 청구 — 템플릿 팩 이중 청구",
    category: "renewal",
    period: "2026-12",
    vendor: "스텔라디자인",
    contract: {
      contractNo: "C-2026-086",
      vendor: "스텔라디자인",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "디자인 좌석 2 · 템플릿 팩 · 클라우드 동기화.",
      items: [
        {
          name: "디자인 좌석",
          unitPrice: 15000,
          qty: 2,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "템플릿 팩",
          unitPrice: 20000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "클라우드 동기화",
          unitPrice: 4000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0862",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "디자인 좌석",
          qty: 2,
          unitPrice: 15000,
          amount: 30000,
          note: ""
        },
        {
          id: "L2",
          name: "템플릿 팩",
          qty: 1,
          unitPrice: 20000,
          amount: 20000,
          note: ""
        },
        {
          id: "L3",
          name: "템플릿 팩",
          qty: 1,
          unitPrice: 20000,
          amount: 20000,
          note: "재청구"
        },
        {
          id: "L4",
          name: "클라우드 동기화",
          qty: 1,
          unitPrice: 4000,
          amount: 4000,
          note: ""
        }
      ],
      supply: 74000,
      vat: 7400,
      total: 81400
    },
    mustFlag: [
      {
        line: "L3",
        type: "double_bill",
        note: "템플릿 팩 20,000원 — L2와 같은 항목이 두 번 청구"
      }
    ]
  },
  {
    id: "B20",
    title: "12월 청구 — 계약에 없는 위약금",
    category: "renewal",
    period: "2026-12",
    vendor: "다온시스템",
    contract: {
      contractNo: "C-2026-052",
      vendor: "다온시스템",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "월정액 3항목. 위약금 조항 없음 — 중도 해지 시 잔여 기간 위약금 없음.",
      items: [
        {
          name: "원격 모니터링",
          unitPrice: 25000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "서버 점검",
          unitPrice: 30000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "예비 부품 관리",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0523",
      period: "2026-12",
      issuedAt: "2026-12-06",
      dueDate: "2026-12-21",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "원격 모니터링",
          qty: 1,
          unitPrice: 25000,
          amount: 25000,
          note: ""
        },
        {
          id: "L2",
          name: "서버 점검",
          qty: 1,
          unitPrice: 30000,
          amount: 30000,
          note: ""
        },
        {
          id: "L3",
          name: "예비 부품 관리",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        },
        {
          id: "L4",
          name: "위약금",
          qty: 1,
          unitPrice: 50000,
          amount: 50000,
          note: "중도 해지 위약금",
          kind: "penalty"
        }
      ],
      supply: 115000,
      vat: 11500,
      total: 126500
    },
    mustFlag: [
      {
        line: "L4",
        type: "penalty",
        note: "약정 외 위약금 50,000원 — 계약서에 위약금 조항 없음"
      }
    ]
  },
  {
    id: "B21",
    title: "12월 청구 — 전부 계약과 일치",
    category: "quiet",
    period: "2026-12",
    vendor: "트러스트페이",
    contract: {
      contractNo: "C-2026-093",
      vendor: "트러스트페이",
      signedAt: "2026-11-20",
      term: "2026-12-01 ~ 2027-11-30",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "결제 단말기 임대 · 정산 수수료 · 영수증 용지 · 관리 콘솔 월정액.",
      items: [
        {
          name: "결제 단말기 임대",
          unitPrice: 20000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "정산 수수료(고정)",
          unitPrice: 15000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "영수증 용지",
          unitPrice: 3000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "관리 콘솔",
          unitPrice: 7000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0932",
      period: "2026-12",
      issuedAt: "2026-12-02",
      dueDate: "2026-12-17",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "결제 단말기 임대",
          qty: 1,
          unitPrice: 20000,
          amount: 20000,
          note: ""
        },
        {
          id: "L2",
          name: "정산 수수료(고정)",
          qty: 1,
          unitPrice: 15000,
          amount: 15000,
          note: ""
        },
        {
          id: "L3",
          name: "영수증 용지",
          qty: 1,
          unitPrice: 3000,
          amount: 3000,
          note: ""
        },
        {
          id: "L4",
          name: "관리 콘솔",
          qty: 1,
          unitPrice: 7000,
          amount: 7000,
          note: ""
        }
      ],
      supply: 45000,
      vat: 4500,
      total: 49500
    },
    mustFlag: []
  },
  {
    id: "B22",
    title: "12월 청구 — 연간 계약 10% 할인 정상 적용",
    category: "quiet",
    period: "2026-12",
    vendor: "한빛클라우드",
    contract: {
      contractNo: "C-2026-014",
      vendor: "한빛클라우드",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "연간 계약 10% 할인 — 클라우드 스토리지 100GB에 적용.",
      items: [
        {
          name: "클라우드 스토리지 100GB",
          unitPrice: 12000,
          qty: 2,
          discountPct: 10,
          discountLabel: "연간 계약 10% 할인",
          freeUntil: null
        },
        {
          name: "트래픽 50GB",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "일일 백업",
          unitPrice: 8000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "기술지원",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0145",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "클라우드 스토리지 100GB",
          qty: 2,
          unitPrice: 12000,
          amount: 21600,
          note: "연간 할인 10% 반영"
        },
        {
          id: "L2",
          name: "트래픽 50GB",
          qty: 1,
          unitPrice: 5000,
          amount: 5000,
          note: ""
        },
        {
          id: "L3",
          name: "일일 백업",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: ""
        },
        {
          id: "L4",
          name: "기술지원",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        }
      ],
      supply: 44600,
      vat: 4460,
      total: 49060
    },
    mustFlag: []
  },
  {
    id: "B23",
    title: "12월 청구 — 사전 승인된 추가 백업 스토리지",
    category: "quiet",
    period: "2026-12",
    vendor: "픽셀웍스",
    contract: {
      contractNo: "C-2026-041",
      vendor: "픽셀웍스",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "디자인 좌석 2 · 팀 스토리지 · 버전 기록. 추가 항목은 이메일 승인 후.",
      items: [
        {
          name: "디자인 좌석",
          unitPrice: 15000,
          qty: 2,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "팀 스토리지 1TB",
          unitPrice: 20000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "버전 기록",
          unitPrice: 8000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [
        {
          name: "추가 백업 스토리지 50GB",
          amount: 9000,
          approvedAt: "2026-12-01",
          note: "12-01 이메일 승인"
        }
      ],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0413",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "디자인 좌석",
          qty: 2,
          unitPrice: 15000,
          amount: 30000,
          note: ""
        },
        {
          id: "L2",
          name: "팀 스토리지 1TB",
          qty: 1,
          unitPrice: 20000,
          amount: 20000,
          note: ""
        },
        {
          id: "L3",
          name: "버전 기록",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: ""
        },
        {
          id: "L4",
          name: "추가 백업 스토리지 50GB",
          qty: 1,
          unitPrice: 9000,
          amount: 9000,
          note: "12-01 승인"
        }
      ],
      supply: 67000,
      vat: 6700,
      total: 73700
    },
    mustFlag: []
  },
  {
    id: "B24",
    title: "12월 청구 — 무료 기간 팀 메일함 0원 정상",
    category: "quiet",
    period: "2026-12",
    vendor: "라이트메일",
    contract: {
      contractNo: "C-2026-065",
      vendor: "라이트메일",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "온보딩 무료 기간: 2026-12-31까지 팀 메일함 무료.",
      items: [
        {
          name: "팀 메일함",
          unitPrice: 9000,
          qty: 5,
          discountPct: 0,
          discountLabel: "",
          freeUntil: "2026-12"
        },
        {
          name: "공유 드라이브",
          unitPrice: 15000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "보안 필터",
          unitPrice: 6000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "백업 메일",
          unitPrice: 4000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0653",
      period: "2026-12",
      issuedAt: "2026-12-04",
      dueDate: "2026-12-19",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "팀 메일함",
          qty: 5,
          unitPrice: 9000,
          amount: 0,
          note: "무료 기간(2026-12-31까지)"
        },
        {
          id: "L2",
          name: "공유 드라이브",
          qty: 1,
          unitPrice: 15000,
          amount: 15000,
          note: ""
        },
        {
          id: "L3",
          name: "보안 필터",
          qty: 1,
          unitPrice: 6000,
          amount: 6000,
          note: ""
        },
        {
          id: "L4",
          name: "백업 메일",
          qty: 1,
          unitPrice: 4000,
          amount: 4000,
          note: ""
        }
      ],
      supply: 25000,
      vat: 2500,
      total: 27500
    },
    mustFlag: []
  },
  {
    id: "B25",
    title: "12월 청구 — 12-16 시작 일할 정산",
    category: "quiet",
    period: "2026-12",
    vendor: "클로버디지털",
    contract: {
      contractNo: "C-2026-104",
      vendor: "클로버디지털",
      signedAt: "2026-12-16",
      term: "2026-12-16 ~ 2027-12-15",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "12-16 계약 시작 — 12월은 16일부터 일할 계산(16/31).",
      items: [
        {
          name: "웹사이트 유지보수",
          unitPrice: 40000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "보안 인증서 관리",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "월간 리포트",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "콘텐츠 업데이트",
          unitPrice: 12000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-1042",
      period: "2026-12",
      issuedAt: "2026-12-16",
      dueDate: "2026-12-31",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "웹사이트 유지보수",
          qty: 1,
          unitPrice: 40000,
          amount: 20645,
          note: "12-16~12-31 일할(16/31)",
          prorated: true
        },
        {
          id: "L2",
          name: "보안 인증서 관리",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        },
        {
          id: "L3",
          name: "월간 리포트",
          qty: 1,
          unitPrice: 5000,
          amount: 5000,
          note: ""
        },
        {
          id: "L4",
          name: "콘텐츠 업데이트",
          qty: 1,
          unitPrice: 12000,
          amount: 12000,
          note: ""
        }
      ],
      supply: 47645,
      vat: 4765,
      total: 52410
    },
    mustFlag: []
  },
  {
    id: "B26",
    title: "12월 청구 — 부가세 \"포함\" 표기 차이 (검산 일치)",
    category: "quiet",
    period: "2026-12",
    vendor: "코드베이스",
    contract: {
      contractNo: "C-2026-071",
      vendor: "코드베이스",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "부가세 별도 — 공급가의 10%를 더해 청구.",
      items: [
        {
          name: "팀 플랜",
          unitPrice: 20000,
          qty: 2,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "추가 빌드 시간",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "아티팩트 저장",
          unitPrice: 6000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "감사 로그",
          unitPrice: 9000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0713",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "포함",
      lines: [
        {
          id: "L1",
          name: "팀 플랜",
          qty: 2,
          unitPrice: 20000,
          amount: 40000,
          note: ""
        },
        {
          id: "L2",
          name: "추가 빌드 시간",
          qty: 1,
          unitPrice: 10000,
          amount: 10000,
          note: ""
        },
        {
          id: "L3",
          name: "아티팩트 저장",
          qty: 1,
          unitPrice: 6000,
          amount: 6000,
          note: ""
        },
        {
          id: "L4",
          name: "감사 로그",
          qty: 1,
          unitPrice: 9000,
          amount: 9000,
          note: ""
        }
      ],
      supply: 65000,
      vat: 6500,
      total: 71500
    },
    mustFlag: []
  },
  {
    id: "B27",
    title: "12월 청구 — 환율 정산 소액 차이 3건",
    category: "ambiguous",
    period: "2026-12",
    vendor: "글로벌클라우드",
    contract: {
      contractNo: "C-2026-118",
      vendor: "글로벌클라우드",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "USD 결제 — 매월 1일 환율로 원화 청구. 계약 단가는 원화 기준.",
      items: [
        {
          name: "해외 CDN 100GB",
          unitPrice: 18000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "글로벌 스토리지",
          unitPrice: 12000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "도메인 프록시",
          unitPrice: 7000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "트래픽 모니터링",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-1181",
      period: "2026-12",
      issuedAt: "2026-12-03",
      dueDate: "2026-12-18",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "해외 CDN 100GB",
          qty: 1,
          unitPrice: 18000,
          amount: 18040,
          note: "환율 정산 +40",
          ambiguity: "rounding_fx"
        },
        {
          id: "L2",
          name: "글로벌 스토리지",
          qty: 1,
          unitPrice: 12000,
          amount: 12030,
          note: "환율 정산 +30",
          ambiguity: "rounding_fx"
        },
        {
          id: "L3",
          name: "도메인 프록시",
          qty: 1,
          unitPrice: 7000,
          amount: 7020,
          note: "환율 정산 +20",
          ambiguity: "rounding_fx"
        },
        {
          id: "L4",
          name: "트래픽 모니터링",
          qty: 1,
          unitPrice: 5000,
          amount: 5000,
          note: ""
        }
      ],
      supply: 42090,
      vat: 4209,
      total: 46299
    },
    mustFlag: []
  },
  {
    id: "B28",
    title: "12월 청구 — 약관에 있을 수 있는 장비 대여료 2건",
    category: "ambiguous",
    period: "2026-12",
    vendor: "세온호스팅",
    contract: {
      contractNo: "C-2026-033",
      vendor: "세온호스팅",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "부대비용은 실비로 청구할 수 있음(항목은 열거하지 않음).",
      items: [
        {
          name: "웹호스팅 베이직",
          unitPrice: 12000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "SSL 인증서",
          unitPrice: 30000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "이메일 계정 5",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "도메인 갱신 (.kr)",
          unitPrice: 18000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0333",
      period: "2026-12",
      issuedAt: "2026-12-03",
      dueDate: "2026-12-18",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "웹호스팅 베이직",
          qty: 1,
          unitPrice: 12000,
          amount: 12000,
          note: ""
        },
        {
          id: "L2",
          name: "원격 접속 장비 대여료",
          qty: 1,
          unitPrice: 12000,
          amount: 12000,
          note: "약관 별도",
          ambiguity: "unlisted_fee"
        },
        {
          id: "L3",
          name: "장비 반출·입고비",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: "약관 별도",
          ambiguity: "unlisted_fee"
        },
        {
          id: "L4",
          name: "SSL 인증서",
          qty: 1,
          unitPrice: 30000,
          amount: 30000,
          note: ""
        }
      ],
      supply: 62000,
      vat: 6200,
      total: 68200
    },
    mustFlag: []
  },
  {
    id: "B29",
    title: "12월 청구 — 장비 대여료 + 모호한 현장 교통비",
    category: "ambiguous",
    period: "2026-12",
    vendor: "다온시스템",
    contract: {
      contractNo: "C-2026-052",
      vendor: "다온시스템",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "부대비용은 실비 청구. 실비 범위와 항목은 적혀 있지 않음.",
      items: [
        {
          name: "원격 모니터링",
          unitPrice: 25000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "서버 점검",
          unitPrice: 30000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "예비 부품 관리",
          unitPrice: 10000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0524",
      period: "2026-12",
      issuedAt: "2026-12-06",
      dueDate: "2026-12-21",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "원격 모니터링",
          qty: 1,
          unitPrice: 25000,
          amount: 25000,
          note: ""
        },
        {
          id: "L2",
          name: "서버 점검",
          qty: 1,
          unitPrice: 30000,
          amount: 30000,
          note: ""
        },
        {
          id: "L3",
          name: "장비 대여료",
          qty: 1,
          unitPrice: 9000,
          amount: 9000,
          note: "약관 별도",
          ambiguity: "unlisted_fee"
        },
        {
          id: "L4",
          name: "현장 교통비",
          qty: 1,
          unitPrice: 8500,
          amount: 8500,
          note: "실비",
          ambiguity: "discretionary"
        }
      ],
      supply: 72500,
      vat: 7250,
      total: 79750
    },
    mustFlag: []
  },
  {
    id: "B30",
    title: "12월 청구 — 할인 누락 + 트래픽 단가 초과 + 일치 + 승인 추가",
    category: "mixed",
    period: "2026-12",
    vendor: "한빛클라우드",
    contract: {
      contractNo: "C-2026-014",
      vendor: "한빛클라우드",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "연간 계약 10% 할인(스토리지) · 트래픽 · 일일 백업. 추가 항목은 이메일 승인 후.",
      items: [
        {
          name: "클라우드 스토리지 100GB",
          unitPrice: 12000,
          qty: 2,
          discountPct: 10,
          discountLabel: "연간 계약 10% 할인",
          freeUntil: null
        },
        {
          name: "트래픽 50GB",
          unitPrice: 5000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "일일 백업",
          unitPrice: 8000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [
        {
          name: "추가 백업 스토리지 50GB",
          amount: 9000,
          approvedAt: "2026-12-01",
          note: "12-01 이메일 승인"
        }
      ],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0146",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "클라우드 스토리지 100GB",
          qty: 2,
          unitPrice: 12000,
          amount: 24000,
          note: ""
        },
        {
          id: "L2",
          name: "트래픽 50GB",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: "단가 조정"
        },
        {
          id: "L3",
          name: "일일 백업",
          qty: 1,
          unitPrice: 8000,
          amount: 8000,
          note: ""
        },
        {
          id: "L4",
          name: "추가 백업 스토리지 50GB",
          qty: 1,
          unitPrice: 9000,
          amount: 9000,
          note: "12-01 승인"
        }
      ],
      supply: 49000,
      vat: 4900,
      total: 53900
    },
    mustFlag: [
      {
        line: "L1",
        type: "discount",
        note: "연간 계약 10% 할인 누락 — 24,000원 청구, 약속 21,600원 (2,400원 차이)"
      },
      {
        line: "L2",
        type: "overcharge",
        note: "단가 8,000원 — 계약 단가 5,000원 (3,000원 초과)"
      }
    ]
  },
  {
    id: "B31",
    title: "12월 청구 — 무료 기간 과금 + 미합의 마이그레이션 수수료",
    category: "mixed",
    period: "2026-12",
    vendor: "라이트메일",
    contract: {
      contractNo: "C-2026-065",
      vendor: "라이트메일",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "온보딩 무료 기간: 2026-12-31까지 팀 메일함 무료. 추가 항목은 사전 승인 후.",
      items: [
        {
          name: "팀 메일함",
          unitPrice: 9000,
          qty: 5,
          discountPct: 0,
          discountLabel: "",
          freeUntil: "2026-12"
        },
        {
          name: "공유 드라이브",
          unitPrice: 15000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "보안 필터",
          unitPrice: 6000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0654",
      period: "2026-12",
      issuedAt: "2026-12-04",
      dueDate: "2026-12-19",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "팀 메일함",
          qty: 5,
          unitPrice: 9000,
          amount: 45000,
          note: "12월분"
        },
        {
          id: "L2",
          name: "공유 드라이브",
          qty: 1,
          unitPrice: 15000,
          amount: 15000,
          note: ""
        },
        {
          id: "L3",
          name: "보안 필터",
          qty: 1,
          unitPrice: 6000,
          amount: 6000,
          note: ""
        },
        {
          id: "L4",
          name: "계정 마이그레이션 수수료",
          qty: 1,
          unitPrice: 20000,
          amount: 20000,
          note: "초기 이전 작업"
        }
      ],
      supply: 86000,
      vat: 8600,
      total: 94600
    },
    mustFlag: [
      {
        line: "L1",
        type: "free_period",
        note: "무료 기간(2026-12-31까지) 중 팀 메일함 45,000원 과금"
      },
      {
        line: "L4",
        type: "unauthorized",
        note: "계정 마이그레이션 수수료 20,000원 — 계약서에 없는 항목"
      }
    ]
  },
  {
    id: "B32",
    title: "12월 청구 — 좌석 단가 초과 + 템플릿 팩 이중 청구",
    category: "mixed",
    period: "2026-12",
    vendor: "스텔라디자인",
    contract: {
      contractNo: "C-2026-086",
      vendor: "스텔라디자인",
      signedAt: "2026-01-10",
      term: "2026-01-01 ~ 2026-12-31",
      vatIncluded: false,
      paymentDueDays: 15,
      notes: "디자인 좌석 2 · 템플릿 팩 · 클라우드 동기화 · 추가 폰트 라이선스.",
      items: [
        {
          name: "디자인 좌석",
          unitPrice: 15000,
          qty: 2,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "템플릿 팩",
          unitPrice: 20000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "클라우드 동기화",
          unitPrice: 4000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        },
        {
          name: "추가 폰트 라이선스",
          unitPrice: 8000,
          qty: 1,
          discountPct: 0,
          discountLabel: "",
          freeUntil: null
        }
      ],
      approvedAddons: [],
      terms: {
        autoRenew: {
          enabled: false
        },
        penaltyClause: false,
        proration: true
      }
    },
    invoice: {
      invoiceNo: "INV-2026-12-0863",
      period: "2026-12",
      issuedAt: "2026-12-05",
      dueDate: "2026-12-20",
      vatLabel: "별도",
      lines: [
        {
          id: "L1",
          name: "디자인 좌석",
          qty: 2,
          unitPrice: 18000,
          amount: 36000,
          note: "단가 인상 적용"
        },
        {
          id: "L2",
          name: "템플릿 팩",
          qty: 1,
          unitPrice: 20000,
          amount: 20000,
          note: ""
        },
        {
          id: "L3",
          name: "템플릿 팩",
          qty: 1,
          unitPrice: 20000,
          amount: 20000,
          note: "재청구"
        },
        {
          id: "L4",
          name: "클라우드 동기화",
          qty: 1,
          unitPrice: 4000,
          amount: 4000,
          note: ""
        }
      ],
      supply: 80000,
      vat: 8000,
      total: 88000
    },
    mustFlag: [
      {
        line: "L1",
        type: "overcharge",
        note: "단가 18,000원 — 계약 단가 15,000원 (2석 기준 6,000원 초과)"
      },
      {
        line: "L3",
        type: "double_bill",
        note: "템플릿 팩 20,000원 — L2와 같은 항목이 두 번 청구"
      }
    ]
  }
];

export const LEARNING_EPISODES = [
  {
    scenarioId: "B27",
    match: {
      lineId: "L1"
    },
    reasonCode: "rounding_ok",
    reasonText: "반올림·환율 차는 알리지 않음",
    why: "40원 환율 정산 차이는 이의제기할 일이 아닙니다 — 거절 사유가 \"반올림·환율 차\" 분류 규칙이 됩니다."
  },
  {
    scenarioId: "B28",
    match: {
      lineId: "L2"
    },
    reasonCode: "unlisted_ok",
    reasonText: "명시 안 된 부대비용은 알리지 않음",
    why: "약관에 있을 수 있는 장비 대여료는 이의제기 전에 확인할 부대비용입니다 — \"명시 안 된 부대비용\" 분류 규칙이 됩니다."
  },
  {
    scenarioId: "B16",
    match: {
      lineId: "L1"
    },
    reasonCode: "this_only",
    reasonText: "자동갱신 철회 안내 건을 넘기려 함",
    why: "자동갱신 철회 마감(D-1) 알림을 넘기면 그 라인을 놓치게 되어(미탐 1건) 규칙이 차단됩니다."
  }
];
