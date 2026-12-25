export const BENCHMARK = {
  "generatedAt": "2026-12-25T09:51:59.437Z",
  "corpus": {
    "scenarios": 32,
    "mustFlag": 26,
    "lines": 128,
    "quietLines": 95,
    "grayAlerts": 7,
    "byCategory": {
      "overcharge": 5,
      "discount": 5,
      "unauthorized": 5,
      "renewal": 5,
      "quiet": 6,
      "ambiguous": 3,
      "mixed": 3
    },
    "byLineKind": {
      "charge": 127,
      "penalty": 1
    },
    "mustByType": {
      "overcharge": 7,
      "discount": 6,
      "unauthorized": 6,
      "auto_renew": 2,
      "free_period": 2,
      "double_bill": 2,
      "penalty": 1
    },
    "quietByClass": {
      "match": 89,
      "discount_applied": 1,
      "approved_addon": 2,
      "free_ok": 1,
      "prorated": 1,
      "vat_notation": 1
    }
  },
  "repeat": 7,
  "systems": {
    "baseline": {
      "name": "baseline",
      "runs": 7,
      "scenarios": 32,
      "mustFlag": 26,
      "tp": 18,
      "fp": 70,
      "fn": 8,
      "precision": 0.205,
      "recall": 0.692,
      "f1": 0.316,
      "falseAlarmRate": 0.795,
      "falseAlarmPerScenario": 2.188,
      "scenariosWithFalseAlarm": 22,
      "latencyMs": {
        "n": 224,
        "mean": 0.003,
        "sd": 0.024,
        "min": 0,
        "median": 0,
        "p95": 0,
        "max": 0.34
      },
      "precisionRange": [
        0.205,
        0.205
      ],
      "recallRange": [
        0.692,
        0.692
      ],
      "f1Range": [
        0.316,
        0.316
      ],
      "perRun": [
        {
          "tp": 18,
          "fp": 70,
          "fn": 8,
          "precision": 0.205,
          "recall": 0.692,
          "f1": 0.316,
          "meanLatencyMs": 0.006
        },
        {
          "tp": 18,
          "fp": 70,
          "fn": 8,
          "precision": 0.205,
          "recall": 0.692,
          "f1": 0.316,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 70,
          "fn": 8,
          "precision": 0.205,
          "recall": 0.692,
          "f1": 0.316,
          "meanLatencyMs": 0.012
        },
        {
          "tp": 18,
          "fp": 70,
          "fn": 8,
          "precision": 0.205,
          "recall": 0.692,
          "f1": 0.316,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 70,
          "fn": 8,
          "precision": 0.205,
          "recall": 0.692,
          "f1": 0.316,
          "meanLatencyMs": 0
        },
        {
          "tp": 18,
          "fp": 70,
          "fn": 8,
          "precision": 0.205,
          "recall": 0.692,
          "f1": 0.316,
          "meanLatencyMs": 0.001
        },
        {
          "tp": 18,
          "fp": 70,
          "fn": 8,
          "precision": 0.205,
          "recall": 0.692,
          "f1": 0.316,
          "meanLatencyMs": 0
        }
      ],
      "perScenario": [
        {
          "id": "B01",
          "title": "12월 청구 — 클라우드 스토리지 단가 인상",
          "category": "overcharge",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "트래픽 50GB 5000 — 공급가 53000 ≠ 계약 정가 합계 47000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "일일 백업 8000 — 공급가 53000 ≠ 계약 정가 합계 47000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "기술지원 10000 — 공급가 53000 ≠ 계약 정가 합계 47000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B02",
          "title": "12월 청구 — 문자 발송 수량 초과",
          "category": "overcharge",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "월 기본료 10000 — 공급가 62000 ≠ 계약 정가 합계 47000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "발신번호 관리 2000 — 공급가 62000 ≠ 계약 정가 합계 47000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "발송 리포트 5000 — 공급가 62000 ≠ 계약 정가 합계 47000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B03",
          "title": "12월 청구 — 도메인 갱신 단가",
          "category": "overcharge",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "웹호스팅 베이직 12000 — 공급가 71000 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "SSL 인증서 30000 — 공급가 71000 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "이메일 계정 5 5000 — 공급가 71000 ≠ 계약 정가 합계 65000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B04",
          "title": "12월 청구 — 디자인 좌석 수 초과",
          "category": "overcharge",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "팀 스토리지 1TB 20000 — 공급가 145000 ≠ 계약 정가 합계 115000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "버전 기록 8000 — 공급가 145000 ≠ 계약 정가 합계 115000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "우선 지원 12000 — 공급가 145000 ≠ 계약 정가 합계 115000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B05",
          "title": "12월 청구 — 방문 기술지원 단가",
          "category": "overcharge",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "원격 모니터링 25000 — 공급가 285000 ≠ 계약 정가 합계 215000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "서버 점검 30000 — 공급가 285000 ≠ 계약 정가 합계 215000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "예비 부품 관리 10000 — 공급가 285000 ≠ 계약 정가 합계 215000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B06",
          "title": "12월 청구 — 연간 계약 10% 할인 누락",
          "category": "discount",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "line": "L1",
              "type": "discount",
              "note": "연간 계약 10% 할인 누락 — 24,000원 청구, 약속 21,600원 (2,400원 차이)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "B07",
          "title": "12월 청구 — 신규 3개월 20% 프로모션 누락",
          "category": "discount",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "line": "L1",
              "type": "discount",
              "note": "프로모션 20% 누락 — 45,000원 청구, 약속 36,000원 (9,000원 차이)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "B08",
          "title": "12월 청구 — 장기 고객 5% 할인 누락",
          "category": "discount",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "line": "L1",
              "type": "discount",
              "note": "장기 고객 5% 할인 누락 — 60,000원 청구, 약속 57,000원 (3,000원 차이)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "B09",
          "title": "12월 청구 — 번들 15% 할인 누락",
          "category": "discount",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "line": "L1",
              "type": "discount",
              "note": "번들 15% 할인 누락 — 30,000원 청구, 약속 25,500원 (4,500원 차이)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "B10",
          "title": "12월 청구 — 첫 달 50% 할인 누락",
          "category": "discount",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "line": "L1",
              "type": "discount",
              "note": "첫 달 50% 할인 누락 — 20,000원 청구, 약속 10,000원 (10,000원 차이)"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "B11",
          "title": "12월 청구 — 계약에 없는 데이터 이전 수수료",
          "category": "unauthorized",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "클라우드 스토리지 100GB 12000 — 공급가 55000 ≠ 계약 정가 합계 25000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "트래픽 50GB 5000 — 공급가 55000 ≠ 계약 정가 합계 25000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "일일 백업 8000 — 공급가 55000 ≠ 계약 정가 합계 25000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B12",
          "title": "12월 청구 — 계약에 없는 관리자 계정 추가",
          "category": "unauthorized",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "디자인 좌석 45000 — 공급가 84000 ≠ 계약 정가 합계 73000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "팀 스토리지 1TB 20000 — 공급가 84000 ≠ 계약 정가 합계 73000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "버전 기록 8000 — 공급가 84000 ≠ 계약 정가 합계 73000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B13",
          "title": "12월 청구 — 계약에 없는 장비 설치비",
          "category": "unauthorized",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "원격 모니터링 25000 — 공급가 90000 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "서버 점검 30000 — 공급가 90000 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "예비 부품 관리 10000 — 공급가 90000 ≠ 계약 정가 합계 65000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B14",
          "title": "12월 청구 — 계약에 없는 보안 패치 대행비",
          "category": "unauthorized",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "웹사이트 유지보수 40000 — 공급가 95000 ≠ 계약 정가 합계 55000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "보안 인증서 관리 10000 — 공급가 95000 ≠ 계약 정가 합계 55000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "월간 리포트 5000 — 공급가 95000 ≠ 계약 정가 합계 55000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B15",
          "title": "12월 청구 — 계약에 없는 긴급 출동비",
          "category": "unauthorized",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "웹호스팅 베이직 12000 — 공급가 97000 ≠ 계약 정가 합계 47000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "이메일 계정 5 5000 — 공급가 97000 ≠ 계약 정가 합계 47000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "SSL 인증서 30000 — 공급가 97000 ≠ 계약 정가 합계 47000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B16",
          "title": "12월 청구 — 자동갱신 철회 마감 D-1",
          "category": "renewal",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "line": "L1",
              "type": "auto_renew",
              "note": "자동갱신 철회 마감 D-1 — 내일까지 해지 의사 표시 필요"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "B17",
          "title": "12월 청구 — 자동갱신 철회 마감 D-3",
          "category": "renewal",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "line": "L1",
              "type": "auto_renew",
              "note": "자동갱신 철회 마감 D-3"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "B18",
          "title": "12월 청구 — 무료 기간 중 팀 메일함 과금",
          "category": "renewal",
          "tp": 0,
          "fp": 0,
          "fn": 1,
          "falsePositives": [],
          "misses": [
            {
              "line": "L1",
              "type": "free_period",
              "note": "무료 기간(2026-12-31까지) 중 팀 메일함 45,000원 과금"
            }
          ],
          "latencyMs": 0
        },
        {
          "id": "B19",
          "title": "12월 청구 — 템플릿 팩 이중 청구",
          "category": "renewal",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "디자인 좌석 30000 — 공급가 74000 ≠ 계약 정가 합계 54000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "템플릿 팩 20000 — 공급가 74000 ≠ 계약 정가 합계 54000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "클라우드 동기화 4000 — 공급가 74000 ≠ 계약 정가 합계 54000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B20",
          "title": "12월 청구 — 계약에 없는 위약금",
          "category": "renewal",
          "tp": 1,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "원격 모니터링 25000 — 공급가 115000 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "서버 점검 30000 — 공급가 115000 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "예비 부품 관리 10000 — 공급가 115000 ≠ 계약 정가 합계 65000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B21",
          "title": "12월 청구 — 전부 계약과 일치",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B22",
          "title": "12월 청구 — 연간 계약 10% 할인 정상 적용",
          "category": "quiet",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "클라우드 스토리지 100GB 21600 — 공급가 44600 ≠ 계약 정가 합계 47000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "트래픽 50GB 5000 — 공급가 44600 ≠ 계약 정가 합계 47000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "일일 백업 8000 — 공급가 44600 ≠ 계약 정가 합계 47000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "기술지원 10000 — 공급가 44600 ≠ 계약 정가 합계 47000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B23",
          "title": "12월 청구 — 사전 승인된 추가 백업 스토리지",
          "category": "quiet",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "디자인 좌석 30000 — 공급가 67000 ≠ 계약 정가 합계 58000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "팀 스토리지 1TB 20000 — 공급가 67000 ≠ 계약 정가 합계 58000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "버전 기록 8000 — 공급가 67000 ≠ 계약 정가 합계 58000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "추가 백업 스토리지 50GB 9000 — 공급가 67000 ≠ 계약 정가 합계 58000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B24",
          "title": "12월 청구 — 무료 기간 팀 메일함 0원 정상",
          "category": "quiet",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "팀 메일함 0 — 공급가 25000 ≠ 계약 정가 합계 70000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "공유 드라이브 15000 — 공급가 25000 ≠ 계약 정가 합계 70000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "보안 필터 6000 — 공급가 25000 ≠ 계약 정가 합계 70000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "백업 메일 4000 — 공급가 25000 ≠ 계약 정가 합계 70000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B25",
          "title": "12월 청구 — 12-16 시작 일할 정산",
          "category": "quiet",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "웹사이트 유지보수 20645 — 공급가 47645 ≠ 계약 정가 합계 67000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "보안 인증서 관리 10000 — 공급가 47645 ≠ 계약 정가 합계 67000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "월간 리포트 5000 — 공급가 47645 ≠ 계약 정가 합계 67000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "콘텐츠 업데이트 12000 — 공급가 47645 ≠ 계약 정가 합계 67000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B26",
          "title": "12월 청구 — 부가세 \"포함\" 표기 차이 (검산 일치)",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B27",
          "title": "12월 청구 — 환율 정산 소액 차이 3건",
          "category": "ambiguous",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "해외 CDN 100GB 18040 — 공급가 42090 ≠ 계약 정가 합계 42000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "글로벌 스토리지 12030 — 공급가 42090 ≠ 계약 정가 합계 42000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "도메인 프록시 7020 — 공급가 42090 ≠ 계약 정가 합계 42000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "트래픽 모니터링 5000 — 공급가 42090 ≠ 계약 정가 합계 42000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B28",
          "title": "12월 청구 — 약관에 있을 수 있는 장비 대여료 2건",
          "category": "ambiguous",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "웹호스팅 베이직 12000 — 공급가 62000 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "원격 접속 장비 대여료 12000 — 공급가 62000 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "장비 반출·입고비 8000 — 공급가 62000 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "SSL 인증서 30000 — 공급가 62000 ≠ 계약 정가 합계 65000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B29",
          "title": "12월 청구 — 장비 대여료 + 모호한 현장 교통비",
          "category": "ambiguous",
          "tp": 0,
          "fp": 4,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L1",
              "text": "원격 모니터링 25000 — 공급가 72500 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "서버 점검 30000 — 공급가 72500 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "장비 대여료 9000 — 공급가 72500 ≠ 계약 정가 합계 65000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "현장 교통비 8500 — 공급가 72500 ≠ 계약 정가 합계 65000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B30",
          "title": "12월 청구 — 할인 누락 + 트래픽 단가 초과 + 일치 + 승인 추가",
          "category": "mixed",
          "tp": 2,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "일일 백업 8000 — 공급가 49000 ≠ 계약 정가 합계 37000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "추가 백업 스토리지 50GB 9000 — 공급가 49000 ≠ 계약 정가 합계 37000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B31",
          "title": "12월 청구 — 무료 기간 과금 + 미합의 마이그레이션 수수료",
          "category": "mixed",
          "tp": 2,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "공유 드라이브 15000 — 공급가 86000 ≠ 계약 정가 합계 66000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L3",
              "text": "보안 필터 6000 — 공급가 86000 ≠ 계약 정가 합계 66000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        },
        {
          "id": "B32",
          "title": "12월 청구 — 좌석 단가 초과 + 템플릿 팩 이중 청구",
          "category": "mixed",
          "tp": 2,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L2",
              "text": "템플릿 팩 20000 — 공급가 80000 ≠ 계약 정가 합계 62000"
            },
            {
              "type": "any",
              "grayClass": null,
              "lineId": "L4",
              "text": "클라우드 동기화 4000 — 공급가 80000 ≠ 계약 정가 합계 62000"
            }
          ],
          "misses": [],
          "latencyMs": 0
        }
      ]
    },
    "agentBase": {
      "name": "agent-base",
      "runs": 7,
      "scenarios": 32,
      "mustFlag": 26,
      "tp": 26,
      "fp": 7,
      "fn": 0,
      "precision": 0.788,
      "recall": 1,
      "f1": 0.881,
      "falseAlarmRate": 0.212,
      "falseAlarmPerScenario": 0.219,
      "scenariosWithFalseAlarm": 3,
      "latencyMs": {
        "n": 224,
        "mean": 0.069,
        "sd": 0.061,
        "min": 0.05,
        "median": 0.05,
        "p95": 0.15,
        "max": 0.53
      },
      "precisionRange": [
        0.788,
        0.788
      ],
      "recallRange": [
        1,
        1
      ],
      "f1Range": [
        0.881,
        0.881
      ],
      "perRun": [
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.063
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.091
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.065
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.07
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.07
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.064
        },
        {
          "tp": 26,
          "fp": 7,
          "fn": 0,
          "precision": 0.788,
          "recall": 1,
          "f1": 0.881,
          "meanLatencyMs": 0.062
        }
      ],
      "perScenario": [
        {
          "id": "B01",
          "title": "12월 청구 — 클라우드 스토리지 단가 인상",
          "category": "overcharge",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B02",
          "title": "12월 청구 — 문자 발송 수량 초과",
          "category": "overcharge",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B03",
          "title": "12월 청구 — 도메인 갱신 단가",
          "category": "overcharge",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B04",
          "title": "12월 청구 — 디자인 좌석 수 초과",
          "category": "overcharge",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B05",
          "title": "12월 청구 — 방문 기술지원 단가",
          "category": "overcharge",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B06",
          "title": "12월 청구 — 연간 계약 10% 할인 누락",
          "category": "discount",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B07",
          "title": "12월 청구 — 신규 3개월 20% 프로모션 누락",
          "category": "discount",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B08",
          "title": "12월 청구 — 장기 고객 5% 할인 누락",
          "category": "discount",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B09",
          "title": "12월 청구 — 번들 15% 할인 누락",
          "category": "discount",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B10",
          "title": "12월 청구 — 첫 달 50% 할인 누락",
          "category": "discount",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "B11",
          "title": "12월 청구 — 계약에 없는 데이터 이전 수수료",
          "category": "unauthorized",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.07
        },
        {
          "id": "B12",
          "title": "12월 청구 — 계약에 없는 관리자 계정 추가",
          "category": "unauthorized",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B13",
          "title": "12월 청구 — 계약에 없는 장비 설치비",
          "category": "unauthorized",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B14",
          "title": "12월 청구 — 계약에 없는 보안 패치 대행비",
          "category": "unauthorized",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B15",
          "title": "12월 청구 — 계약에 없는 긴급 출동비",
          "category": "unauthorized",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "B16",
          "title": "12월 청구 — 자동갱신 철회 마감 D-1",
          "category": "renewal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B17",
          "title": "12월 청구 — 자동갱신 철회 마감 D-3",
          "category": "renewal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B18",
          "title": "12월 청구 — 무료 기간 중 팀 메일함 과금",
          "category": "renewal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B19",
          "title": "12월 청구 — 템플릿 팩 이중 청구",
          "category": "renewal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B20",
          "title": "12월 청구 — 계약에 없는 위약금",
          "category": "renewal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B21",
          "title": "12월 청구 — 전부 계약과 일치",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B22",
          "title": "12월 청구 — 연간 계약 10% 할인 정상 적용",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B23",
          "title": "12월 청구 — 사전 승인된 추가 백업 스토리지",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B24",
          "title": "12월 청구 — 무료 기간 팀 메일함 0원 정상",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.31
        },
        {
          "id": "B25",
          "title": "12월 청구 — 12-16 시작 일할 정산",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.08
        },
        {
          "id": "B26",
          "title": "12월 청구 — 부가세 \"포함\" 표기 차이 (검산 일치)",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B27",
          "title": "12월 청구 — 환율 정산 소액 차이 3건",
          "category": "ambiguous",
          "tp": 0,
          "fp": 3,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "rounding_fx",
              "lineId": "L1",
              "text": "해외 CDN 100GB — 반올림·환율 차 해외 CDN 100GB 환율·반올림 정산으로 40원 차이 — 사람이 확인합니다."
            },
            {
              "type": "gray",
              "grayClass": "rounding_fx",
              "lineId": "L2",
              "text": "글로벌 스토리지 — 반올림·환율 차 글로벌 스토리지 환율·반올림 정산으로 30원 차이 — 사람이 확인합니다."
            },
            {
              "type": "gray",
              "grayClass": "rounding_fx",
              "lineId": "L3",
              "text": "도메인 프록시 — 반올림·환율 차 도메인 프록시 환율·반올림 정산으로 20원 차이 — 사람이 확인합니다."
            }
          ],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "B28",
          "title": "12월 청구 — 약관에 있을 수 있는 장비 대여료 2건",
          "category": "ambiguous",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "unlisted_fee",
              "lineId": "L2",
              "text": "원격 접속 장비 대여료 — 명시 안 된 부대비용 원격 접속 장비 대여료 계약서에 항목이 없는 부대비용 \"원격 접속 장비 대여료\" 12,000원 — 약관에 있는지 사람이 확인합니다."
            },
            {
              "type": "gray",
              "grayClass": "unlisted_fee",
              "lineId": "L3",
              "text": "장비 반출·입고비 — 명시 안 된 부대비용 장비 반출·입고비 계약서에 항목이 없는 부대비용 \"장비 반출·입고비\" 8,000원 — 약관에 있는지 사람이 확인합니다."
            }
          ],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "B29",
          "title": "12월 청구 — 장비 대여료 + 모호한 현장 교통비",
          "category": "ambiguous",
          "tp": 0,
          "fp": 2,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "unlisted_fee",
              "lineId": "L3",
              "text": "장비 대여료 — 명시 안 된 부대비용 장비 대여료 계약서에 항목이 없는 부대비용 \"장비 대여료\" 9,000원 — 약관에 있는지 사람이 확인합니다."
            },
            {
              "type": "gray",
              "grayClass": "discretionary",
              "lineId": "L4",
              "text": "현장 교통비 — 모호한 실비 항목 현장 교통비 실비 범위가 모호한 \"현장 교통비\" 8,500원 — 사람이 확인합니다."
            }
          ],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B30",
          "title": "12월 청구 — 할인 누락 + 트래픽 단가 초과 + 일치 + 승인 추가",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.07
        },
        {
          "id": "B31",
          "title": "12월 청구 — 무료 기간 과금 + 미합의 마이그레이션 수수료",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "B32",
          "title": "12월 청구 — 좌석 단가 초과 + 템플릿 팩 이중 청구",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        }
      ]
    },
    "agentLearned": {
      "name": "agent-learned",
      "runs": 7,
      "scenarios": 32,
      "mustFlag": 26,
      "tp": 26,
      "fp": 1,
      "fn": 0,
      "precision": 0.963,
      "recall": 1,
      "f1": 0.981,
      "falseAlarmRate": 0.037,
      "falseAlarmPerScenario": 0.031,
      "scenariosWithFalseAlarm": 1,
      "latencyMs": {
        "n": 224,
        "mean": 0.06,
        "sd": 0.04,
        "min": 0.05,
        "median": 0.05,
        "p95": 0.08,
        "max": 0.48
      },
      "precisionRange": [
        0.963,
        0.963
      ],
      "recallRange": [
        1,
        1
      ],
      "f1Range": [
        0.981,
        0.981
      ],
      "perRun": [
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.058
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.062
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.059
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.058
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.058
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.073
        },
        {
          "tp": 26,
          "fp": 1,
          "fn": 0,
          "precision": 0.963,
          "recall": 1,
          "f1": 0.981,
          "meanLatencyMs": 0.055
        }
      ],
      "perScenario": [
        {
          "id": "B01",
          "title": "12월 청구 — 클라우드 스토리지 단가 인상",
          "category": "overcharge",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "B02",
          "title": "12월 청구 — 문자 발송 수량 초과",
          "category": "overcharge",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B03",
          "title": "12월 청구 — 도메인 갱신 단가",
          "category": "overcharge",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "B04",
          "title": "12월 청구 — 디자인 좌석 수 초과",
          "category": "overcharge",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B05",
          "title": "12월 청구 — 방문 기술지원 단가",
          "category": "overcharge",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B06",
          "title": "12월 청구 — 연간 계약 10% 할인 누락",
          "category": "discount",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B07",
          "title": "12월 청구 — 신규 3개월 20% 프로모션 누락",
          "category": "discount",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B08",
          "title": "12월 청구 — 장기 고객 5% 할인 누락",
          "category": "discount",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B09",
          "title": "12월 청구 — 번들 15% 할인 누락",
          "category": "discount",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B10",
          "title": "12월 청구 — 첫 달 50% 할인 누락",
          "category": "discount",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B11",
          "title": "12월 청구 — 계약에 없는 데이터 이전 수수료",
          "category": "unauthorized",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B12",
          "title": "12월 청구 — 계약에 없는 관리자 계정 추가",
          "category": "unauthorized",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B13",
          "title": "12월 청구 — 계약에 없는 장비 설치비",
          "category": "unauthorized",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B14",
          "title": "12월 청구 — 계약에 없는 보안 패치 대행비",
          "category": "unauthorized",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.11
        },
        {
          "id": "B15",
          "title": "12월 청구 — 계약에 없는 긴급 출동비",
          "category": "unauthorized",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "B16",
          "title": "12월 청구 — 자동갱신 철회 마감 D-1",
          "category": "renewal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B17",
          "title": "12월 청구 — 자동갱신 철회 마감 D-3",
          "category": "renewal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B18",
          "title": "12월 청구 — 무료 기간 중 팀 메일함 과금",
          "category": "renewal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B19",
          "title": "12월 청구 — 템플릿 팩 이중 청구",
          "category": "renewal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B20",
          "title": "12월 청구 — 계약에 없는 위약금",
          "category": "renewal",
          "tp": 1,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B21",
          "title": "12월 청구 — 전부 계약과 일치",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B22",
          "title": "12월 청구 — 연간 계약 10% 할인 정상 적용",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B23",
          "title": "12월 청구 — 사전 승인된 추가 백업 스토리지",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B24",
          "title": "12월 청구 — 무료 기간 팀 메일함 0원 정상",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B25",
          "title": "12월 청구 — 12-16 시작 일할 정산",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B26",
          "title": "12월 청구 — 부가세 \"포함\" 표기 차이 (검산 일치)",
          "category": "quiet",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B27",
          "title": "12월 청구 — 환율 정산 소액 차이 3건",
          "category": "ambiguous",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "B28",
          "title": "12월 청구 — 약관에 있을 수 있는 장비 대여료 2건",
          "category": "ambiguous",
          "tp": 0,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "B29",
          "title": "12월 청구 — 장비 대여료 + 모호한 현장 교통비",
          "category": "ambiguous",
          "tp": 0,
          "fp": 1,
          "fn": 0,
          "falsePositives": [
            {
              "type": "gray",
              "grayClass": "discretionary",
              "lineId": "L4",
              "text": "현장 교통비 — 모호한 실비 항목 현장 교통비 실비 범위가 모호한 \"현장 교통비\" 8,500원 — 사람이 확인합니다."
            }
          ],
          "misses": [],
          "latencyMs": 0.05
        },
        {
          "id": "B30",
          "title": "12월 청구 — 할인 누락 + 트래픽 단가 초과 + 일치 + 승인 추가",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.08
        },
        {
          "id": "B31",
          "title": "12월 청구 — 무료 기간 과금 + 미합의 마이그레이션 수수료",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.06
        },
        {
          "id": "B32",
          "title": "12월 청구 — 좌석 단가 초과 + 템플릿 팩 이중 청구",
          "category": "mixed",
          "tp": 2,
          "fp": 0,
          "fn": 0,
          "falsePositives": [],
          "misses": [],
          "latencyMs": 0.05
        }
      ]
    }
  },
  "learning": {
    "episodes": [
      {
        "scenarioId": "B27",
        "lineId": "L1",
        "reasonCode": "rounding_ok",
        "why": "40원 환율 정산 차이는 이의제기할 일이 아닙니다 — 거절 사유가 \"반올림·환율 차\" 분류 규칙이 됩니다.",
        "accepted": true,
        "message": "오탐 3건 감소 · 미탐 0건",
        "ruleId": "R-1",
        "validation": {
          "passed": true,
          "misses": 0,
          "tpBefore": 26,
          "fpBefore": 7,
          "fnBefore": 0,
          "tpAfter": 26,
          "fpAfter": 4,
          "fnAfter": 0,
          "fpReduced": 3,
          "fpFixed": [
            {
              "scenarioId": "B27",
              "type": "gray",
              "grayClass": "rounding_fx",
              "text": "해외 CDN 100GB — 반올림·환율 차 해외 CDN 100GB 환율·반올림 정산으로 40원 차이 — 사람이 확인합니다."
            },
            {
              "scenarioId": "B27",
              "type": "gray",
              "grayClass": "rounding_fx",
              "text": "글로벌 스토리지 — 반올림·환율 차 글로벌 스토리지 환율·반올림 정산으로 30원 차이 — 사람이 확인합니다."
            },
            {
              "scenarioId": "B27",
              "type": "gray",
              "grayClass": "rounding_fx",
              "text": "도메인 프록시 — 반올림·환율 차 도메인 프록시 환율·반올림 정산으로 20원 차이 — 사람이 확인합니다."
            }
          ],
          "missList": [],
          "reason": "오탐 3건 감소 · 미탐 0건",
          "cases": 32
        }
      },
      {
        "scenarioId": "B28",
        "lineId": "L2",
        "reasonCode": "unlisted_ok",
        "why": "약관에 있을 수 있는 장비 대여료는 이의제기 전에 확인할 부대비용입니다 — \"명시 안 된 부대비용\" 분류 규칙이 됩니다.",
        "accepted": true,
        "message": "오탐 3건 감소 · 미탐 0건",
        "ruleId": "R-2",
        "validation": {
          "passed": true,
          "misses": 0,
          "tpBefore": 26,
          "fpBefore": 4,
          "fnBefore": 0,
          "tpAfter": 26,
          "fpAfter": 1,
          "fnAfter": 0,
          "fpReduced": 3,
          "fpFixed": [
            {
              "scenarioId": "B28",
              "type": "gray",
              "grayClass": "unlisted_fee",
              "text": "원격 접속 장비 대여료 — 명시 안 된 부대비용 원격 접속 장비 대여료 계약서에 항목이 없는 부대비용 \"원격 접속 장비 대여료\" 12,000원 — 약관에 있는지 "
            },
            {
              "scenarioId": "B28",
              "type": "gray",
              "grayClass": "unlisted_fee",
              "text": "장비 반출·입고비 — 명시 안 된 부대비용 장비 반출·입고비 계약서에 항목이 없는 부대비용 \"장비 반출·입고비\" 8,000원 — 약관에 있는지 사람이 확인합니다."
            },
            {
              "scenarioId": "B29",
              "type": "gray",
              "grayClass": "unlisted_fee",
              "text": "장비 대여료 — 명시 안 된 부대비용 장비 대여료 계약서에 항목이 없는 부대비용 \"장비 대여료\" 9,000원 — 약관에 있는지 사람이 확인합니다."
            }
          ],
          "missList": [],
          "reason": "오탐 3건 감소 · 미탐 0건",
          "cases": 32
        }
      },
      {
        "scenarioId": "B16",
        "lineId": "L1",
        "reasonCode": "this_only",
        "why": "자동갱신 철회 마감(D-1) 알림을 넘기면 그 라인을 놓치게 되어(미탐 1건) 규칙이 차단됩니다.",
        "accepted": false,
        "message": "미탐 1건 발생 — 규칙 차단",
        "ruleId": "R-3",
        "validation": {
          "passed": false,
          "misses": 1,
          "tpBefore": 26,
          "fpBefore": 1,
          "fnBefore": 0,
          "tpAfter": 25,
          "fpAfter": 1,
          "fnAfter": 1,
          "fpReduced": 0,
          "fpFixed": [],
          "missList": [
            {
              "scenarioId": "B16",
              "title": "12월 청구 — 자동갱신 철회 마감 D-1",
              "line": "L1",
              "type": "auto_renew",
              "note": "자동갱신 철회 마감 D-1 — 내일까지 해지 의사 표시 필요",
              "match": ""
            }
          ],
          "reason": "미탐 1건 발생 — 규칙 차단",
          "cases": 32
        }
      }
    ],
    "activeRules": [
      {
        "id": "R-1",
        "reasonCode": "rounding_ok",
        "reasonText": "반올림·환율 차는 알리지 않음",
        "scope": {
          "reasonType": "gray",
          "grayClass": "rounding_fx"
        }
      },
      {
        "id": "R-2",
        "reasonCode": "unlisted_ok",
        "reasonText": "명시 안 된 부대비용은 알리지 않음",
        "scope": {
          "reasonType": "gray",
          "grayClass": "unlisted_fee"
        }
      }
    ]
  }
};
