# Risk Register (Initial — Phase 0)

**Phase:** 0 — Project Discovery and Feasibility
**Date:** 2026-12-28
**Status:** Initial — to be updated each phase

---

## Risk Rating Framework

| Probability | Description |
|---|---|
| High (H) | Likely to occur without deliberate mitigation |
| Medium (M) | Plausible; requires monitoring |
| Low (L) | Unlikely but worth tracking |

| Impact | Description |
|---|---|
| Critical (C) | Could kill the project or company |
| High (H) | Major setback, significant rework, or revenue loss |
| Medium (M) | Meaningful friction; manageable |
| Low (L) | Minor inconvenience |

**Risk Priority = Probability × Impact (H×C = top priority)**

---

## 1. Strategic and Market Risks

| ID | Risk | Prob | Impact | Priority | Mitigation |
|---|---|---|---|---|---|
| R-S01 | Matchmakers will not adopt a digital platform (core hypothesis fails) | M | C | **1** | Customer discovery first; recruit 3 committed matchmakers before building; design for matchmaker convenience, not just structure |
| R-S02 | Himachali Rishta's user base is loyal and large; too much first-mover disadvantage | M | H | **2** | Differentiate on matchmaker ecosystem, not profile database; acquire matchmakers before attacking direct candidates |
| R-S03 | Himachali market is too small to reach revenue targets | M | H | **2** | Architect for multi-community expansion from day one; treat Himachali as validation, not destination |
| R-S04 | VivahSangini or another competitor already has a functional matchmaker product | M | H | **2** | Evaluate before building; if competitor exists, differentiate or pivot |
| R-S05 | National platforms (Shaadi, BharatMatrimony) copy matchmaker ecosystem concept | L | M | 4 | First-mover trust in community + network effects; speed to market matters |
| R-S06 | Community organisations are too slow to adopt; channel does not deliver traction | H | M | 3 | Treat community organisations as Phase 2+; do not plan MVP around them |
| R-S07 | The matchmaker-to-matchmaker collaboration feature has no real demand | M | M | 4 | Validate in customer discovery; defer if not confirmed |

---

## 2. Business and Commercial Risks

| ID | Risk | Prob | Impact | Priority | Mitigation |
|---|---|---|---|---|---|
| R-B01 | Matchmakers unwilling to pay even nominal fees | M | C | **1** | Test willingness to pay in discovery; offer free tier with meaningful upgrade incentives |
| R-B02 | Individual candidate conversion from free to paid is very low | H | M | 3 | Matchmaker subscriptions are the primary revenue model; individual subscriptions are secondary |
| R-B03 | Customer acquisition cost (CAC) exceeds lifetime value (LTV) | M | H | **2** | Matchmaker-led acquisition dramatically reduces per-candidate CAC; focus on organic and community channels |
| R-B04 | Competition drives a race to free/zero-cost plans | L | M | 4 | Matchmaker tools and trust infrastructure are not easily commoditised |
| R-B05 | Runway exhausted before revenue | H (early stage) | C | **1** | Minimal infrastructure costs in MVP; founder-led development reduces burn; validate before scaling |

---

## 3. Product and Technical Risks

| ID | Risk | Prob | Impact | Priority | Mitigation |
|---|---|---|---|---|---|
| R-T01 | Consent and permission architecture is too complex to build correctly in MVP | M | H | **2** | Design carefully in Phase 2; consent is the core product, not an afterthought |
| R-T02 | Fake profiles and misrepresentation undermine trust | H | H | **2** | Manual verification at MVP scale; clear verification status badges; reporting system |
| R-T03 | Privacy breach or data leak destroys trust permanently | L | C | **1** | Security by design from Phase 2; never store sensitive data unencrypted; audit log everything |
| R-T04 | Scaling to tens of thousands of profiles causes performance issues | L | M | 5 | Premature scaling is not the concern at MVP; design for correctness first |
| R-T05 | Photo/document storage costs scale faster than revenue | L | M | 5 | Use cost-effective object storage (S3/Cloudflare R2); implement file size limits |
| R-T06 | Architecture becomes too complex for a small team to maintain | M | H | **2** | Modular monolith, not microservices; resist premature abstraction |
| R-T07 | Third-party payment gateway failure or disputes | L | M | 5 | Use Razorpay (established Indian provider); implement webhook-based reconciliation |
| R-T08 | Background verification third party has poor reliability or high cost | M | M | 4 | Use manual verification at MVP scale; automate later |

---

## 4. Legal and Regulatory Risks

| ID | Risk | Prob | Impact | Priority | Mitigation |
|---|---|---|---|---|---|
| R-L01 | DPDP Act 2023 compliance requirements are more onerous than anticipated | M | H | **2** | Research DPDP requirements before Phase 1; build consent infrastructure into core architecture |
| R-L02 | A user claims discriminatory filtering (caste, religion) violates law | L | H | 3 | Understand legal position on community/caste filters in matrimonial context; take legal advice before launch |
| R-L03 | Matchmaker is accused of fraud or harassment using the platform | M | H | **2** | Verification requirements; code of conduct; reporting system; audit logs; insurance considerations |
| R-L04 | A candidate claims their profile was published without consent | M | C | **1** | Explicit consent before any profile publication; consent is recorded and auditable |
| R-L05 | Minor (under 18) creates or is added to a matrimonial profile | L | C | **1** | Age verification; flag profiles under 18 for manual review |
| R-L06 | Jurisdictional complexity for diaspora users (UK, USA, Gulf) | L | M | 5 | Focus on India operations initially; diaspora users operate under Indian platform terms initially |

---

## 5. Operational and Trust Risks

| ID | Risk | Prob | Impact | Priority | Mitigation |
|---|---|---|---|---|---|
| R-O01 | Platform used for scams, fraud, or romance scams | M | H | **2** | Verification requirements; reporting system; moderation queue; rate limiting on contact requests |
| R-O02 | Matchmaker uses platform to harvest and sell user data | L | C | **1** | Matchmakers can only access profiles they are specifically authorised for; audit logs; terms of service |
| R-O03 | A community administrator abuses access to member data | L | H | **2** | Community admins have scoped access only; all actions audited; candidates can see who has access |
| R-O04 | Moderation backlog overwhelms the team | M | M | 4 | Start with a small closed beta; add moderation tools incrementally |
| R-O05 | Reputational damage from a high-profile failed or abusive introduction | L | H | 3 | Clear platform role (facilitator, not guarantor); documented terms; proactive trust and safety programme |

---

## 6. Top Priority Risks (Must Address Before Launch)

The following risks are Priority 1 — they can kill the project if not mitigated:

| ID | Risk | Mitigation Owner |
|---|---|---|
| R-S01 | Matchmakers will not adopt | Customer discovery sprint |
| R-B01 | Matchmakers unwilling to pay | Pricing validation in discovery |
| R-B05 | Runway exhaustion | Financial planning; minimal burn |
| R-T03 | Privacy breach | Security by design from Phase 2 |
| R-L04 | Profile published without consent | Consent architecture in Phase 2 |
| R-L05 | Minor on platform | Age verification in Phase 2 |
| R-O02 | Matchmaker harvests data | Access controls and audit in Phase 2 |

---

## Risk Monitoring Schedule

This register must be reviewed and updated at the end of every phase.

| Phase | Review Action |
|---|---|
| Phase 0 | Establish register (complete) |
| Phase 1 | Update after customer discovery findings |
| Phase 2 | Add technical risks after architecture design |
| Phase 4 | Update after first deployment |
| Phase 7 | Review after matching engine built |
| Phase 13 | Complete security and risk audit |
| Phase 14 | Add operational risks from pilot experience |

---

*Last updated: 2026-12-28 | Phase 0*
