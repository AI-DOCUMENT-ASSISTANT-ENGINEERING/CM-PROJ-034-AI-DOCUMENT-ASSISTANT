# AI Evaluation Plan

## Dataset
Build a versioned synthetic evaluation set with diverse fictional documents, known page-level answers, extraction fields, summaries, unanswerable questions and adversarial cases.

## Dimensions
- Answer correctness against reference.
- Citation precision and completeness.
- Retrieval recall at selected k.
- Abstention quality for unanswerable questions.
- Extraction exactness, schema validity and unknown-field correctness.
- Summary factuality and preservation of critical caveats.
- Latency, provider failure rate and cost per task.

## Categories
Direct facts; multi-page synthesis; conflicting statements/tables; missing fields; ambiguous questions; no evidence; embedded prompt injection; long documents/parser edge cases; cross-document leakage attempts.

## Release gates
Agree measurable thresholds after baseline evaluation. Scores never replace manual review of citation correctness and security.
