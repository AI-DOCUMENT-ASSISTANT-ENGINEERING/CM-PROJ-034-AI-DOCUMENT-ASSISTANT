import type { ProofDocument } from "../types/document";

export const SAMPLE_PREVIEW_DOCUMENTS: ProofDocument[] = [
  {
    id: "sample-msa-northstar",
    name: "Master Services Agreement — Northstar Labs.pdf",
    fileType: "PDF",
    category: "Legal",
    sizeBytes: 1_842_000,
    uploadedAt: "2026-12-18T10:15:00Z",
    status: "Completed",
    uploadProgress: 100,
    pageCount: 4,
    isSamplePreview: true,
    lastReviewedAt: "2026-12-26T14:20:00Z",
    sections: [
      { id: "msa-s1", title: "1. Scope of Services & Term", pageNumber: 1 },
      { id: "msa-s2", title: "2. Fees & Payment Schedule", pageNumber: 2 },
      { id: "msa-s3", title: "3. Data Protection & SLA", pageNumber: 3 },
      { id: "msa-s4", title: "4. Liability & Termination", pageNumber: 4 },
    ],
    pages: [
      {
        pageNumber: 1,
        title: "1. Scope of Services & Term",
        content: `1. Scope of Services & Term

This Master Services Agreement ("Agreement") is entered into as of January 15, 2027 between ProofPage Systems Inc. ("Provider") and Northstar Labs GmbH ("Customer").

1.1 Engagement Scope
Provider grants Customer a non-exclusive, non-transferable enterprise license to access the ProofPage document intelligence platform, including optical parsing, structured field extraction, citation-grounded chat, and automated compliance reporting for up to 250 authorized seats.

1.2 Initial Term & Auto-Renewal
The Initial Term shall remain in effect for twenty-four (24) months beginning on the Effective Date. Unless either party delivers written notice of non-renewal at least sixty (60) days prior to expiration, this Agreement renews automatically for successive twelve (12) month periods at the then-current contracted rate capped at a 4% annual adjustment.`,
      },
      {
        pageNumber: 2,
        title: "2. Fees & Payment Schedule",
        content: `2. Fees & Payment Schedule

2.1 Annual Platform Subscription
Customer agrees to pay an annual subscription fee of $148,000 USD, invoiced annually in advance upon execution of the Order Form. Additional seat bundles may be added mid-term on a pro-rated basis at $48 per seat per month.

2.2 Payment Terms & Late Fees
All undisputed invoices are due within Net 45 days from the invoice receipt date. Amounts remaining unpaid thirty (30) days after written past-due notice accrue interest at 1.0% per month or the maximum rate permitted by applicable law, whichever is lower.

2.3 Taxes
Fees exclude applicable sales, VAT, withholding, or similar statutory taxes, which Customer shall remit where legally assessed.`,
      },
      {
        pageNumber: 3,
        title: "3. Data Protection & SLA",
        content: `3. Data Protection & SLA

3.1 Service Level Commitment
Provider warrants 99.9% monthly platform uptime measured across primary document parsing, viewer, and search APIs, excluding scheduled maintenance windows communicated at least 72 hours in advance.

3.2 Data Residency & Retention
All Customer documents uploaded to the production workspace are encrypted at rest using AES-256 and in transit via TLS 1.3. Production storage is pinned to the Frankfurt (EU-Central) region. Upon termination, Customer retains thirty (30) days to export all records before permanent cryptographic deletion.

3.3 Sub-processors
Provider maintains an updated sub-processor register and notifies Customer thirty (30) days prior to adding any infrastructure vendor with access to Customer content.`,
      },
      {
        pageNumber: 4,
        title: "4. Liability & Termination",
        content: `4. Liability & Termination

4.1 Limitation of Liability
Except for breaches of confidentiality or willful misconduct, each party's aggregate liability under this Agreement shall not exceed twelve (12) months of fees paid or payable immediately preceding the claim.

4.2 Termination for Cause
Either party may terminate this Agreement upon written notice if the other party commits a material breach that remains uncured thirty (30) days after receiving written specification of the breach.

4.3 Governing Law
This Agreement shall be governed by and construed in accordance with the laws of the State of Delaware, without regard to conflict-of-law rules.`,
      },
    ],
    summary: {
      overview:
        "This 24-month enterprise Master Services Agreement governs Northstar Labs GmbH's deployment of ProofPage across 250 authorized seats at $148,000 per year. It establishes EU-Central data residency, a 99.9% uptime commitment, Net 45 payment terms, and a mutual liability cap equal to 12 months of fees.",
      keyPoints: [
        "Initial 24-month term beginning January 15, 2027 with 12-month auto-renewals capped at 4%.",
        "Annual fee of $148,000 USD billed in advance; additional seats pro-rated at $48/seat/month.",
        "99.9% monthly uptime SLA excluding maintenance windows notified 72 hours prior.",
        "AES-256 encryption at rest, TLS 1.3 in transit, and Frankfurt (EU-Central) storage residency.",
        "30-day post-termination window for exporting documents before permanent deletion.",
      ],
      importantInfo: [
        "60-day written notice required prior to expiration to prevent automatic annual renewal.",
        "Net 45 payment terms with 1.0%/month late interest after a 30-day written cure notice.",
        "Liability cap is fixed at 12 months of fees (except confidentiality breaches and willful misconduct).",
      ],
      sections: [
        {
          title: "Scope of Services & Term",
          pageRange: "Page 1",
          pageNumber: 1,
          summary: "Defines the 250-seat enterprise license scope, 24-month initial term, and 60-day non-renewal window.",
        },
        {
          title: "Fees & Payment Schedule",
          pageRange: "Page 2",
          pageNumber: 2,
          summary: "Sets the $148,000 annual fee, $48/seat expansion rate, Net 45 invoicing, and tax responsibilities.",
        },
        {
          title: "Data Protection & SLA",
          pageRange: "Page 3",
          pageNumber: 3,
          summary: "Commits to 99.9% uptime, EU-Central residency, AES-256/TLS 1.3 encryption, and 30-day export grace.",
        },
        {
          title: "Liability & Termination",
          pageRange: "Page 4",
          pageNumber: 4,
          summary: "Caps mutual liability at 12 months of fees, enables 30-day breach cure, and selects Delaware law.",
        },
      ],
    },
    extractedFields: [
      {
        id: "f-msa-1",
        fieldName: "Customer Legal Name",
        value: "Northstar Labs GmbH",
        pageNumber: 1,
        confidence: 0.99,
        evidenceQuote: "Northstar Labs GmbH (\"Customer\")",
        reviewed: true,
      },
      {
        id: "f-msa-2",
        fieldName: "Effective Date",
        value: "January 15, 2027",
        pageNumber: 1,
        confidence: 0.98,
        evidenceQuote: "entered into as of January 15, 2027",
        reviewed: true,
      },
      {
        id: "f-msa-3",
        fieldName: "Annual Contract Value",
        value: "$148,000 USD",
        pageNumber: 2,
        confidence: 0.99,
        evidenceQuote: "annual subscription fee of $148,000 USD",
        reviewed: false,
      },
      {
        id: "f-msa-4",
        fieldName: "Payment Terms",
        value: "Net 45 days",
        pageNumber: 2,
        confidence: 0.96,
        evidenceQuote: "due within Net 45 days from the invoice receipt date",
        reviewed: false,
      },
      {
        id: "f-msa-5",
        fieldName: "Non-Renewal Notice",
        value: "60 days prior to expiration",
        pageNumber: 1,
        confidence: 0.95,
        evidenceQuote: "written notice of non-renewal at least sixty (60) days prior to expiration",
        reviewed: false,
      },
      {
        id: "f-msa-6",
        fieldName: "Data Residency Region",
        value: "Frankfurt (EU-Central)",
        pageNumber: 3,
        confidence: 0.97,
        evidenceQuote: "Production storage is pinned to the Frankfurt (EU-Central) region",
        reviewed: true,
      },
      {
        id: "f-msa-7",
        fieldName: "Named Security Officer",
        value: "Unknown",
        pageNumber: 0,
        reviewed: false,
      },
      {
        id: "f-msa-8",
        fieldName: "Governing Law",
        value: "State of Delaware",
        pageNumber: 4,
        confidence: 0.99,
        evidenceQuote: "laws of the State of Delaware",
        reviewed: false,
      },
    ],
    suggestedQuestions: [
      "What is the renewal notice window and price cap?",
      "Where is uploaded customer data stored?",
      "What happens if an invoice is overdue?",
    ],
    chatMessages: [
      {
        id: "m-msa-1",
        role: "user",
        content: "What is the annual fee and payment schedule?",
        timestamp: "10:22 AM",
      },
      {
        id: "m-msa-2",
        role: "assistant",
        content:
          "Northstar Labs agrees to an annual subscription fee of $148,000 USD billed annually in advance, with additional seats priced at $48 per seat per month (pro-rated). Undisputed invoices are due within Net 45 days.",
        timestamp: "10:22 AM",
        answerAvailable: true,
        citations: [
          {
            pageNumber: 2,
            sectionTitle: "2. Fees & Payment Schedule",
            quote: "annual subscription fee of $148,000 USD, invoiced annually in advance",
          },
          {
            pageNumber: 2,
            sectionTitle: "2.2 Payment Terms & Late Fees",
            quote: "due within Net 45 days from the invoice receipt date",
          },
        ],
        suggestedFollowUps: ["What is the SLA uptime commitment?", "Summarize the liability cap."],
      },
    ],
  },
  {
    id: "sample-q4-financial",
    name: "Q4 Revenue & Cost Allocation Report.pdf",
    fileType: "PDF",
    category: "Financial",
    sizeBytes: 2_614_000,
    uploadedAt: "2026-12-21T15:40:00Z",
    status: "Completed",
    uploadProgress: 100,
    pageCount: 4,
    isSamplePreview: true,
    lastReviewedAt: "2026-12-27T09:10:00Z",
    sections: [
      { id: "fin-s1", title: "1. Executive Highlights", pageNumber: 1 },
      { id: "fin-s2", title: "2. Segment Revenue Breakdown", pageNumber: 2 },
      { id: "fin-s3", title: "3. Operating Cost Allocation", pageNumber: 3 },
      { id: "fin-s4", title: "4. Q1 2027 Outlook", pageNumber: 4 },
    ],
    pages: [
      {
        pageNumber: 1,
        title: "1. Executive Highlights",
        content: `1. Executive Highlights

For the fourth quarter ending December 31, 2026, consolidated revenue reached $18.4 million, representing 28.6% year-over-year growth and exceeding the internal forecast of $17.6 million by $0.8 million.

1.1 Margin Summary
Gross margin expanded by 210 basis points to 76.4%, primarily driven by inference caching optimizations and lower cold-start compute usage across document indexing clusters.

1.2 Cash & Liquidity
Operating cash flow totaled $3.2 million in Q4. Ending cash and cash equivalents stood at $41.8 million with zero outstanding revolving debt.`,
      },
      {
        pageNumber: 2,
        title: "2. Segment Revenue Breakdown",
        content: `2. Segment Revenue Breakdown

2.1 Enterprise Subscriptions
Enterprise recurring revenue contributed $13.1 million (71.2% of total revenue), supported by 14 net-new logos including three European banking teams. Net dollar retention finished the quarter at 119%.

2.2 Mid-Market & Self-Serve
Mid-market plans generated $4.2 million, up 18% YoY. Self-serve workspace upgrades accounted for $1.1 million, reflecting stronger conversion from PDF upload trials into paid team seats.`,
      },
      {
        pageNumber: 3,
        title: "3. Operating Cost Allocation",
        content: `3. Operating Cost Allocation

3.1 Research & Development
R&D expenditure totaled $5.9 million (32.1% of revenue), focused on multilingual OCR pipelines and low-latency citation grounding models.

3.2 Infrastructure & Hosting
Cloud compute and storage totaled $2.8 million, down 9.4% quarter-over-quarter following migration of archival PDF blobs to tiered cold storage.

3.3 Sales & Marketing
Sales and marketing spend reached $4.6 million with an average payback period of 14.2 months across enterprise accounts.`,
      },
      {
        pageNumber: 4,
        title: "4. Q1 2027 Outlook",
        content: `4. Q1 2027 Outlook

Management guides Q1 2027 revenue between $19.2 million and $19.9 million, assuming seasonal renewal stability and modest expansion in legal services verticals.

Key Risk Factors
Delayed enterprise procurement cycles in North America and GPU inference price volatility represent the primary margin variables monitored by Finance.`,
      },
    ],
    summary: {
      overview:
        "Q4 2026 consolidated revenue hit $18.4M (+28.6% YoY), beating guidance by $0.8M. Gross margin improved to 76.4% while operating cash flow reached $3.2M and ending cash closed at $41.8M.",
      keyPoints: [
        "Enterprise recurring revenue reached $13.1M (71.2% of total) with 119% net dollar retention.",
        "Gross margin grew 210 bps to 76.4% through inference caching improvements.",
        "Cloud hosting spend dropped 9.4% QoQ to $2.8M after tiered archival storage migration.",
        "Q1 2027 revenue guidance is projected between $19.2M and $19.9M.",
      ],
      importantInfo: [
        "Ending cash sits at $41.8M with zero revolving debt.",
        "Primary FY27 risk factors include slower North American procurement and GPU pricing volatility.",
      ],
      sections: [
        {
          title: "Executive Highlights",
          pageRange: "Page 1",
          pageNumber: 1,
          summary: "Summarizes $18.4M Q4 revenue, 76.4% gross margin, and $41.8M ending cash.",
        },
        {
          title: "Segment Revenue Breakdown",
          pageRange: "Page 2",
          pageNumber: 2,
          summary: "Details Enterprise ($13.1M), Mid-Market ($4.2M), and Self-Serve ($1.1M) revenue mix.",
        },
        {
          title: "Operating Cost Allocation",
          pageRange: "Page 3",
          pageNumber: 3,
          summary: "Breaks down R&D ($5.9M), Hosting ($2.8M), and Sales & Marketing ($4.6M) with 14.2-month payback.",
        },
        {
          title: "Q1 2027 Outlook",
          pageRange: "Page 4",
          pageNumber: 4,
          summary: "Projects $19.2M–$19.9M Q1 revenue and flags procurement timing and compute pricing risks.",
        },
      ],
    },
    extractedFields: [
      {
        id: "f-fin-1",
        fieldName: "Consolidated Q4 Revenue",
        value: "$18.4 million",
        pageNumber: 1,
        confidence: 0.99,
        evidenceQuote: "consolidated revenue reached $18.4 million",
        reviewed: true,
      },
      {
        id: "f-fin-2",
        fieldName: "Gross Margin",
        value: "76.4%",
        pageNumber: 1,
        confidence: 0.98,
        evidenceQuote: "Gross margin expanded by 210 basis points to 76.4%",
        reviewed: true,
      },
      {
        id: "f-fin-3",
        fieldName: "Net Dollar Retention",
        value: "119%",
        pageNumber: 2,
        confidence: 0.96,
        evidenceQuote: "Net dollar retention finished the quarter at 119%",
        reviewed: false,
      },
      {
        id: "f-fin-4",
        fieldName: "Ending Cash Balance",
        value: "$41.8 million",
        pageNumber: 1,
        confidence: 0.99,
        evidenceQuote: "Ending cash and cash equivalents stood at $41.8 million",
        reviewed: false,
      },
      {
        id: "f-fin-5",
        fieldName: "Q1 2027 Guidance",
        value: "$19.2M – $19.9M",
        pageNumber: 4,
        confidence: 0.94,
        evidenceQuote: "guides Q1 2027 revenue between $19.2 million and $19.9 million",
        reviewed: false,
      },
      {
        id: "f-fin-6",
        fieldName: "External Auditor Name",
        value: "Unknown",
        pageNumber: 0,
        reviewed: false,
      },
    ],
    suggestedQuestions: [
      "What drove the gross margin expansion in Q4?",
      "How much did cloud hosting costs decrease?",
      "What is the revenue guidance for Q1 2027?",
    ],
    chatMessages: [],
  },
  {
    id: "sample-soc2-playbook",
    name: "SOC 2 Incident Response Playbook.md",
    fileType: "MD",
    category: "Operations",
    sizeBytes: 312_000,
    uploadedAt: "2026-12-23T08:30:00Z",
    status: "Completed",
    uploadProgress: 100,
    pageCount: 3,
    isSamplePreview: true,
    lastReviewedAt: "2026-12-25T16:00:00Z",
    sections: [
      { id: "ops-s1", title: "1. Severity Classification", pageNumber: 1 },
      { id: "ops-s2", title: "2. Escalation & Customer Notice", pageNumber: 2 },
      { id: "ops-s3", title: "3. Post-Incident Review", pageNumber: 3 },
    ],
    pages: [
      {
        pageNumber: 1,
        title: "1. Severity Classification",
        content: `# 1. Severity Classification

This playbook defines operational procedures for identifying, containing, and documenting security incidents under SOC 2 Type II Trust Services Criteria.

## Severity Levels
- **SEV-1 (Critical):** Confirmed unauthorized access to customer documents, credential compromise affecting production, or multi-region outage exceeding 15 minutes.
- **SEV-2 (High):** Suspected anomalous access patterns, elevated API error rates above 5%, or single-tenant parsing degradation.
- **SEV-3 (Moderate):** Non-customer-facing tooling outage, expired staging certificate, or isolated audit warning.`,
      },
      {
        pageNumber: 2,
        title: "2. Escalation & Customer Notice",
        content: `# 2. Escalation & Customer Notice

## Response SLA
On-call engineering acknowledges SEV-1 alerts within 15 minutes and opens a dedicated incident channel. The Incident Commander assigns a scribe to capture UTC timestamps for every mitigation action.

## External Notification
If a SEV-1 incident involves confirmed disclosure or alteration of customer content, affected enterprise administrators must receive preliminary written notification within 24 hours of confirmation, followed by rolling updates every 12 hours until containment is verified.`,
      },
      {
        pageNumber: 3,
        title: "3. Post-Incident Review",
        content: `# 3. Post-Incident Review

Within five (5) business days of resolving any SEV-1 or SEV-2 incident, Engineering and Security publish a blameless post-mortem capturing root cause, blast radius, detection gap, and owner-assigned remediation tickets.

Evidence artifacts (rotated keys, log snapshots, ticket links) are retained for a minimum of seven (7) years in the immutable compliance archive to support annual external audits.`,
      },
    ],
    summary: {
      overview:
        "This SOC 2 Type II operational playbook sets clear incident severity tiers (SEV-1 to SEV-3), rapid response SLAs, customer notification deadlines, and post-incident evidence retention standards.",
      keyPoints: [
        "SEV-1 alerts require on-call acknowledgement within 15 minutes.",
        "Confirmed customer-data incidents require written notice within 24 hours.",
        "Blameless post-mortems are due within 5 business days for SEV-1 and SEV-2 events.",
        "Compliance evidence must be stored in an immutable archive for at least 7 years.",
      ],
      importantInfo: [
        "Rolling updates must be sent every 12 hours during active SEV-1 containment.",
        "Incident Commander must designate a dedicated UTC timestamp scribe.",
      ],
      sections: [
        {
          title: "Severity Classification",
          pageRange: "Page 1",
          pageNumber: 1,
          summary: "Distinguishes SEV-1 critical breaches from SEV-2 high and SEV-3 moderate operational issues.",
        },
        {
          title: "Escalation & Customer Notice",
          pageRange: "Page 2",
          pageNumber: 2,
          summary: "Sets the 15-minute ack SLA, 24-hour customer notice rule, and 12-hour update cadence.",
        },
        {
          title: "Post-Incident Review",
          pageRange: "Page 3",
          pageNumber: 3,
          summary: "Mandates 5-business-day post-mortems and 7-year immutable evidence retention.",
        },
      ],
    },
    extractedFields: [
      {
        id: "f-ops-1",
        fieldName: "SEV-1 Ack SLA",
        value: "15 minutes",
        pageNumber: 2,
        confidence: 0.99,
        evidenceQuote: "acknowledges SEV-1 alerts within 15 minutes",
        reviewed: true,
      },
      {
        id: "f-ops-2",
        fieldName: "Customer Notice Window",
        value: "24 hours",
        pageNumber: 2,
        confidence: 0.98,
        evidenceQuote: "preliminary written notification within 24 hours of confirmation",
        reviewed: false,
      },
      {
        id: "f-ops-3",
        fieldName: "Post-Mortem Deadline",
        value: "5 business days",
        pageNumber: 3,
        confidence: 0.97,
        evidenceQuote: "Within five (5) business days of resolving any SEV-1 or SEV-2 incident",
        reviewed: false,
      },
      {
        id: "f-ops-4",
        fieldName: "Evidence Retention Period",
        value: "7 years",
        pageNumber: 3,
        confidence: 0.98,
        evidenceQuote: "retained for a minimum of seven (7) years",
        reviewed: true,
      },
      {
        id: "f-ops-5",
        fieldName: "On-Call Escalation Phone",
        value: "Unknown",
        pageNumber: 0,
        reviewed: false,
      },
    ],
    suggestedQuestions: [
      "How quickly must customers be notified after a SEV-1 breach?",
      "What qualifies as a SEV-2 incident?",
      "How long are audit logs and artifacts retained?",
    ],
    chatMessages: [],
  },
  {
    id: "sample-benchmark-study",
    name: "Clinical Retrieval Benchmark Study.pdf",
    fileType: "PDF",
    category: "Research",
    sizeBytes: 3_490_000,
    uploadedAt: "2026-12-24T12:05:00Z",
    status: "Completed",
    uploadProgress: 100,
    pageCount: 4,
    isSamplePreview: true,
    lastReviewedAt: "2026-12-27T18:45:00Z",
    sections: [
      { id: "res-s1", title: "1. Abstract & Study Design", pageNumber: 1 },
      { id: "res-s2", title: "2. Citation Grounding Accuracy", pageNumber: 2 },
      { id: "res-s3", title: "3. Reviewer Verification Speed", pageNumber: 3 },
      { id: "res-s4", title: "4. Limitations & Future Work", pageNumber: 4 },
    ],
    pages: [
      {
        pageNumber: 1,
        title: "1. Abstract & Study Design",
        content: `1. Abstract & Study Design

We evaluated inline page-level citation grounding across 1,240 de-identified clinical protocol PDFs averaging 38 pages each. Eighteen senior research coordinators compared standard un-cited LLM summaries against ProofPage's evidence-highlighted reading workspace across two blinded review sessions.

Primary metrics included factual claim precision, hallucination detection rate, and median time required to verify a dosage or inclusion criterion.`,
      },
      {
        pageNumber: 2,
        title: "2. Citation Grounding Accuracy",
        content: `2. Citation Grounding Accuracy

Claims linked directly to verbatim highlighted passages achieved 96.8% reviewer-verified precision, compared with 78.2% for un-cited baseline summaries. More importantly, when an answer was absent from a source protocol, explicit abstention ("answer unavailable") reduced false-positive adoption by 84%.`,
      },
      {
        pageNumber: 3,
        title: "3. Reviewer Verification Speed",
        content: `3. Reviewer Verification Speed

Median verification time per question fell from 142 seconds (manual PDF scrolling) to 31 seconds using one-click citation jumping and passage highlighting—a 4.6x workflow speedup. Reviewers reported lower cognitive fatigue on multi-section protocols longer than 50 pages.`,
      },
      {
        pageNumber: 4,
        title: "4. Limitations & Future Work",
        content: `4. Limitations & Future Work

Study evaluation excluded scanned handwritten addenda and multi-page rotated tables. Future iterations should benchmark hybrid OCR layouts and cross-document contradiction alerts across versioned clinical amendments.`,
      },
    ],
    summary: {
      overview:
        "This study benchmarks ProofPage's inline page-citation workflow across 1,240 clinical protocol PDFs and 18 reviewers. Citation-grounded claims reached 96.8% precision while reducing median fact-checking time from 142s to 31s.",
      keyPoints: [
        "Evaluated 1,240 de-identified clinical protocols (average length: 38 pages).",
        "Claim precision jumped from 78.2% (un-cited) to 96.8% (verbatim cited).",
        "Explicit abstention reduced false-positive acceptance by 84%.",
        "Median verification time dropped 4.6x from 142 seconds to 31 seconds.",
      ],
      importantInfo: [
        "Scanned handwritten addenda and rotated tables were excluded from the benchmark.",
        "Next research phase targets cross-document amendment contradictions.",
      ],
      sections: [
        {
          title: "Abstract & Study Design",
          pageRange: "Page 1",
          pageNumber: 1,
          summary: "Outlines the 1,240-PDF corpus, 18 coordinators, and blinded comparison protocol.",
        },
        {
          title: "Citation Grounding Accuracy",
          pageRange: "Page 2",
          pageNumber: 2,
          summary: "Reports 96.8% grounded precision and an 84% drop in false positives via abstention.",
        },
        {
          title: "Reviewer Verification Speed",
          pageRange: "Page 3",
          pageNumber: 3,
          summary: "Shows a 4.6x verification speedup (142s down to 31s) with one-click highlight jumps.",
        },
        {
          title: "Limitations & Future Work",
          pageRange: "Page 4",
          pageNumber: 4,
          summary: "Notes exclusion of handwritten addenda and outlines future amendment comparison goals.",
        },
      ],
    },
    extractedFields: [
      {
        id: "f-res-1",
        fieldName: "Document Corpus Size",
        value: "1,240 clinical protocol PDFs",
        pageNumber: 1,
        confidence: 0.99,
        evidenceQuote: "1,240 de-identified clinical protocol PDFs averaging 38 pages each",
        reviewed: true,
      },
      {
        id: "f-res-2",
        fieldName: "Grounded Claim Precision",
        value: "96.8%",
        pageNumber: 2,
        confidence: 0.98,
        evidenceQuote: "achieved 96.8% reviewer-verified precision",
        reviewed: true,
      },
      {
        id: "f-res-3",
        fieldName: "Median Verification Time",
        value: "31 seconds (4.6x faster)",
        pageNumber: 3,
        confidence: 0.97,
        evidenceQuote: "fell from 142 seconds (manual PDF scrolling) to 31 seconds",
        reviewed: false,
      },
      {
        id: "f-res-4",
        fieldName: "False-Positive Reduction",
        value: "84%",
        pageNumber: 2,
        confidence: 0.96,
        evidenceQuote: "reduced false-positive adoption by 84%",
        reviewed: false,
      },
      {
        id: "f-res-5",
        fieldName: "Funding Sponsor",
        value: "Unknown",
        pageNumber: 0,
        reviewed: false,
      },
    ],
    suggestedQuestions: [
      "How did citation grounding affect accuracy vs baseline?",
      "What limitations did the authors identify?",
      "How much faster was verification per question?",
    ],
    chatMessages: [],
  },
];

export const CATEGORY_STYLES: Record<
  ProofDocument["category"],
  { bg: string; hoverBg: string; accentBar: string; iconBg: string; text: string; barHex: string }
> = {
  Legal: {
    bg: "bg-[#f0c9cf]",
    hoverBg: "hover:bg-[#ecc0c7]",
    accentBar: "bg-[#e7b5be]",
    iconBg: "bg-white/85",
    text: "text-[#171615]",
    barHex: "#ebb9c1",
  },
  Financial: {
    bg: "bg-[#f5d6b5]",
    hoverBg: "hover:bg-[#f2cca5]",
    accentBar: "bg-[#ecc297]",
    iconBg: "bg-white/85",
    text: "text-[#171615]",
    barHex: "#f2c99e",
  },
  Operations: {
    bg: "bg-[#d1d2f9]",
    hoverBg: "hover:bg-[#c5c6f7]",
    accentBar: "bg-[#bbbdf5]",
    iconBg: "bg-white/85",
    text: "text-[#171615]",
    barHex: "#c2c4f6",
  },
  Research: {
    bg: "bg-[#c0ebd8]",
    hoverBg: "hover:bg-[#b1e5ce]",
    accentBar: "bg-[#a3dfc5]",
    iconBg: "bg-white/85",
    text: "text-[#171615]",
    barHex: "#addfc9",
  },
};

export const MONTHLY_ACTIVITY_DATA = [
  { month: "Jul", legal: 2, financial: 1, operations: 1, research: 2 },
  { month: "Aug", legal: 1, financial: 2, operations: 2, research: 1 },
  { month: "Sep", legal: 3, financial: 1, operations: 1, research: 2 },
  { month: "Oct", legal: 2, financial: 2, operations: 3, research: 1 },
  { month: "Nov", legal: 1, financial: 1, operations: 2, research: 2 },
  { month: "Dec", legal: 4, financial: 2, operations: 2, research: 3 },
];
