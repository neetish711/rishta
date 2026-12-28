# Decisions Log

**Project:** Rishta — Matrimonial Matchmaking Ecosystem
**Last Updated:** 2026-12-28

> This log records significant product and technical decisions, their reasoning, alternatives considered, and consequences. It is a permanent record and should not be deleted or rewritten.

---

## Decision Format

```
### DEC-XXX: [Decision Title]
**Date:** YYYY-MM-DD
**Phase:** Phase N
**Decision Made By:** [Person or Team]
**Status:** Decided / Pending / Superseded

**Decision:**
What was decided.

**Context and Reasoning:**
Why this decision was made.

**Alternatives Considered:**
Other options that were evaluated.

**Consequences:**
What this decision means for the project.

**Review Trigger:**
What would cause us to revisit this decision.
```

---

## Phase 0 Decisions

---

### DEC-001: Himachali Community as Launch Market

**Date:** 2026-12-28
**Phase:** Phase 0
**Decision Made By:** Product Architect (Phase 0 analysis)
**Status:** Decided (pending founder confirmation)

**Decision:**
Launch with Himachali communities as the primary target market, while designing the architecture for multi-community expansion from day one.

**Context and Reasoning:**
- An existing competitor (Himachali Rishta) proves there is a paying market for a Himachali-specific matrimonial platform.
- A focused launch reduces initial marketing and operational complexity.
- The Himachali community has strong shared identity and diaspora engagement.
- A smaller, defined community allows faster feedback cycles.

**Alternatives Considered:**
1. Launch pan-India immediately — rejected. Too broad, too expensive, competing directly with established national platforms without differentiation.
2. Launch with multiple niche communities simultaneously — rejected. Increases complexity, dilutes focus, harder to build community trust in multiple places at once.
3. No specific community focus (generic platform) — rejected. Removes the community trust differentiation; becomes a weaker version of Shaadi.com.

**Consequences:**
- Initial revenue ceiling is limited by Himachali market size (~7–8 million population, matrimonially active segment much smaller).
- Architecture must be multi-community from the start — no Himachali-specific hardcoding.
- Requires specific Himachali community knowledge for product and go-to-market.

**Review Trigger:**
If customer discovery reveals that the Himachali market is too small to validate the business model even at pilot scale.

---

### DEC-002: Matchmaker-First Go-to-Market Strategy

**Date:** 2026-12-28
**Phase:** Phase 0
**Decision Made By:** Product Architect (Phase 0 analysis)
**Status:** Decided (pending customer discovery validation)

**Decision:**
The primary go-to-market strategy is to recruit independent matchmakers before launching to the general public. Matchmakers bring their candidate clients onto the platform, solving the cold-start problem.

**Context and Reasoning:**
- Matrimonial marketplace cold-start problem: candidates won't join without profiles, profiles won't attract matchmakers, matchmakers won't join without profiles.
- Matchmakers break this cycle: each matchmaker brings 10–50 existing candidate relationships.
- Matchmaker recruitment reduces per-candidate CAC significantly.
- If matchmakers will not adopt the platform, the entire matchmaker ecosystem differentiation is invalidated.

**Alternatives Considered:**
1. Consumer-led acquisition (direct to candidates) — high CAC, competes directly with Himachali Rishta on profiles alone.
2. Community organisation-led acquisition — too slow; organisations take months to adopt new platforms.
3. Paid advertising — expensive, not differentiated, requires existing profile base to convert.

**Consequences:**
- The platform must be genuinely useful to matchmakers, not just candidates.
- If matchmakers do not adopt, the go-to-market strategy requires a full pivot.
- Customer discovery must prioritise matchmakers before candidates.

**Review Trigger:**
Customer discovery failing to find 3+ committed matchmakers willing to participate in a beta.

---

### DEC-003: Modular Monolith Architecture (Preference for MVP)

**Date:** 2026-12-28
**Phase:** Phase 0
**Decision Made By:** Product Architect (Phase 0 analysis)
**Status:** Provisional — to be confirmed in Phase 2

**Decision:**
Prefer a modular monolith architecture for the MVP rather than microservices or a distributed system.

**Context and Reasoning:**
- MVP team is small (1–2 engineers).
- Microservices introduce distributed systems complexity without providing meaningful benefits at startup scale.
- A modular monolith can be split into services later when scaling requirements are understood.
- Faster development and simpler operations for MVP.

**Alternatives Considered:**
1. Microservices from the start — rejected. Over-engineering for a pre-revenue product; significantly increases operational complexity and cost.
2. Fully coupled monolith (no module boundaries) — rejected. Creates long-term maintainability problems as the platform grows.

**Consequences:**
- Each domain (profiles, matchmakers, communities, matching) is a separate module with defined interfaces, even within a single deployment.
- Shared infrastructure (database, auth, logging) is explicitly designed rather than organically accreted.
- Initial deployment is simpler and cheaper.

**Review Trigger:**
When any single module becomes a performance bottleneck, or when team size exceeds 5 engineers and coordination costs rise.

---

### DEC-004: Consent Before Publication — Non-Negotiable Core Principle

**Date:** 2026-12-28
**Phase:** Phase 0
**Decision Made By:** Product Architect (Phase 0 analysis)
**Status:** Decided — not negotiable

**Decision:**
No matrimonial profile may be published or made discoverable on the platform without the explicit, recorded consent of the person represented by that profile.

**Context and Reasoning:**
- DPDP Act 2023 (India) requires explicit consent for processing sensitive personal data.
- Privacy and trust are core differentiators of this platform.
- A family member or matchmaker may create a profile; the candidate must still approve it.
- Failure to enforce this exposes the platform to legal risk and reputational damage.

**Alternatives Considered:**
1. Allow family-managed profiles to be published without candidate consent — rejected. Legal risk (DPDP Act), trust risk, and contrary to the platform's core principles.
2. Opt-out model (published by default, candidate can opt out) — rejected. Incompatible with explicit consent requirements.

**Consequences:**
- The consent workflow must be designed carefully in Phase 1 and Phase 2.
- The platform must provide a mechanism for candidates with limited digital access to give consent (e.g., phone verification, in-person matchmaker-witnessed consent process).
- Every consent grant, modification, and revocation must be recorded in the audit log.

**Review Trigger:**
Legal advice that contradicts this interpretation of DPDP Act 2023 requirements.

---

### DEC-005: CONDITIONAL GO — Customer Discovery Required Before Development

**Date:** 2026-12-28
**Phase:** Phase 0
**Decision Made By:** Product Architect (Phase 0 analysis)
**Status:** Recommendation — awaiting founder approval

**Decision:**
Do not begin application development until a customer discovery sprint has been completed, at minimum:
- 10 matchmaker interviews.
- 8 candidate interviews.
- 3 committed beta matchmakers secured.
- Competitor platforms directly evaluated.
- DPDP Act compliance research completed.

**Context and Reasoning:**
- The core strategic hypothesis (matchmakers will adopt a digital platform) is unvalidated.
- Building before validation risks a technically complete product with no market fit.
- Customer discovery is estimated at 3–6 weeks and requires minimal financial investment.
- The cost of discovering market fit problems after building is vastly higher than before.

**Consequences:**
- Phase 1 begins after discovery sprint, not immediately.
- The sprint requires sustained founder effort over 3–6 weeks.
- MVP scope will be refined based on discovery findings.

**Review Trigger:**
Founder determines there are strong existing matchmaker relationships that negate the discovery requirement (pre-validated market access).

---

*Last updated: 2026-12-28 | Phase 0 Complete*
