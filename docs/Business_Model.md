# Business Model Hypothesis

**Phase:** 0 — Project Discovery and Feasibility
**Date:** 2026-12-28
**Status:** Hypothesis (requires customer discovery validation)

---

## 1. Problem We Are Solving

We are solving three distinct but related problems:

### Problem A — For candidates and families
> "We need to find a compatible partner from our community but existing platforms are impersonal, expose too much private information, and don't offer a trusted human layer."

### Problem B — For independent matchmakers
> "We spend all our time managing candidate information on WhatsApp and notebooks. We have no professional tools, no discoverability, and no structured workflow. We cannot scale our practice."

### Problem C — For community organisations
> "We run matrimonial events and maintain community directories but have no digital platform. We lose institutional knowledge, and our members cannot discover matches between events."

---

## 2. Customer Segments

### Segment 1: Matrimonially Active Individuals (Primary)
- Age 22–40, male and female.
- Himachali community (at launch), other Indian communities (later).
- Urban, semi-urban, diaspora.
- May be self-managing or family-managed.

### Segment 2: Families Managing Profiles
- Parents or close relatives managing a matrimonial profile on behalf of a candidate.
- May be on behalf of a reluctant or less digitally active candidate.

### Segment 3: Independent Matrimonial Matchmakers (Strategic Focus)
- Professional or semi-professional matchmakers who charge fees for their services.
- Currently operating informally via word-of-mouth, WhatsApp, community networks.
- Likely women (HYPOTHESIS — traditional matchmaking is predominantly female-led in many Indian communities).
- Manage 10–100+ candidate relationships simultaneously.

### Segment 4: Community Organisations
- Registered sabhas, samitis, associations, and diaspora groups.
- Run periodic matrimonial events, maintain directories.
- Governed by elected office bearers with limited technical capability.

### Segment 5: Platform Administrators (Internal)
- Internal team managing platform trust, verification, compliance, and operations.
- Not a revenue segment but a critical operational role.

---

## 3. Value Propositions

### For candidates and families
- A trusted, community-verified platform.
- Control over who sees your profile and what they see.
- Access to verified professional matchmakers.
- Private, structured introductions through a traceable process.
- Family collaboration without losing individual control.

### For matchmakers
- A professional digital workspace — replace notebooks and WhatsApp.
- Manage multiple candidate profiles with proper consent and audit trails.
- Discover compatible candidates across the platform.
- Collaborate with other verified matchmakers.
- Build a professional reputation with verified credentials.
- Scale your matchmaking practice.

### For community organisations
- Run your own matrimonial programme on a managed platform.
- Member-only discovery.
- Community verification workflows.
- Event and announcement tools.
- Moderation and trust controls.

---

## 4. Revenue Streams

### Revenue Stream 1: Matchmaker Professional Subscription (PRIMARY BET)

**Hypothesis:** Independent matchmakers will pay for professional platform access.

**Proposed Tiers (illustrative — to be validated):**

| Tier | Monthly Price (INR) | Included |
|---|---|---|
| Starter | Free | 10 candidate profiles, basic discovery, standard support |
| Professional | 999–1,499/month | Unlimited profiles, priority discovery, notes, analytics, collaboration |
| Premium | 2,499–3,499/month | All Professional + verification badge, featured listing, custom branding |

**Annual billing discount:** 20–25% typical.

**Why this is the primary bet:** Matchmakers are professional buyers making a business decision. Their willingness to pay is higher than individual candidates, and they bring multiple candidates with them (reducing per-candidate CAC dramatically).

---

### Revenue Stream 2: Individual / Family Subscription (SECONDARY)

**Hypothesis:** Candidates or families will pay for enhanced access, contact visibility, and priority features.

**Proposed Tiers (illustrative):**

| Tier | Price (INR) | Included |
|---|---|---|
| Free | 0 | Profile creation, limited discovery, cannot view contacts |
| Basic | 299–499/month | Contact viewing, unlimited browsing |
| Premium | 999–1,499/month | Priority listing, verification badge, matchmaker access |

**Risk:** This is the most competitive revenue stream. Himachali Rishta, Shaadi.com, and others already offer paid plans. We should not rely on this as the primary revenue model in the MVP.

---

### Revenue Stream 3: Community Organisation Subscription (LONG-TERM)

**Proposed Tiers (illustrative):**

| Tier | Annual Price (INR) | Included |
|---|---|---|
| Community Basic | 9,999–14,999/year | Up to 500 member profiles, basic matching |
| Community Pro | 24,999–34,999/year | Unlimited members, advanced matching, event tools |

**Risk:** Community organisations have limited budgets and slow procurement. Treat as a Phase 2+ revenue stream.

---

### Revenue Stream 4: Verification Services (ADD-ON)

Candidates and matchmakers can pay for identity or document verification services, initially performed manually or via third-party background check providers.

**Pricing (illustrative):** INR 299–999 per verification.

---

### Revenue Stream 5: Referral Fees (DEFERRED)

A success fee or introduction fee for completed matches that lead to engagements. Legally complex, ethically sensitive, and difficult to enforce. Deferred to post-pilot exploration.

---

## 5. Cost Structure

### Fixed Costs (MVP Phase)
- Cloud infrastructure (server, database, storage) — estimated INR 3,000–10,000/month on AWS/GCP free tiers and low-cost instances in MVP.
- Communication tools (email, SMS, notifications) — estimated INR 1,000–5,000/month using SendGrid/Twilio at low volume.
- Domain and SSL — INR 1,000–2,000/year.
- Payment gateway fees (Razorpay/Stripe India) — 2–3% of transaction value, no fixed monthly cost.

### Variable Costs (MVP Phase)
- Document and photo storage — per GB on S3 or equivalent.
- SMS/email notification volume.
- Background verification (if integrated with a third party) — per check.

### Human Costs (Pre-Revenue Phase)
- Core development team (1–2 engineers).
- Founder time for customer discovery, matchmaker recruitment, and operations.

**MVP infrastructure cost estimate:** INR 5,000–15,000/month at zero to minimal scale.

---

## 6. Key Metrics

### North Star Metric
> **Weekly Active Matchmakers** — the number of matchmakers actively using the platform in a given week.

Rationale: Matchmakers are the platform's supply-side. Their activity drives candidate acquisition, introduction requests, and ultimately paid conversion. This is the metric that tells us whether the matchmaker ecosystem hypothesis is working.

### Supporting Metrics

| Metric | Why it matters |
|---|---|
| Consent-complete profiles | Tells us if the privacy model is usable, not just designed |
| Introduction requests initiated | Core product usage |
| Introduction response rate | Quality of matching and engagement |
| Matchmaker paid conversion rate | Commercial viability of the professional tier |
| Candidate paid conversion rate | Secondary commercial signal |
| Profile completion rate | Quality signal — incomplete profiles indicate UX friction |
| Matchmaker retention (90-day) | Platform stickiness |
| CAC (by channel) | Efficiency of acquisition |

### Vanity Metrics to Avoid
- Total registered users (without activity filter).
- Total profiles (without consent-complete filter).
- App downloads (if a mobile app is built).

---

## 7. Go-to-Market Strategy Hypothesis

### Phase 1 — Matchmaker-Led Acquisition

**Strategy:** Recruit 10–20 verified matchmakers before launching to the public. These matchmakers bring their existing clients onto the platform.

**Why:** Cold-start problem in marketplace products is solved by anchoring supply. Each matchmaker brings 10–50 candidates. 20 matchmakers = 200–1,000 candidate profiles at launch. This is a viable launch base.

**Channel:** Direct outreach to known matchmakers in Himachali communities. Referrals from community leaders and sabhas.

---

### Phase 2 — Community-Endorsed Launch

**Strategy:** Partner with 2–3 Himachali community sabhas or samitis to endorse the platform. Use community events (Dussehra, Deepawali gatherings, annual sabha meetings) as launch venues.

**Why:** Community endorsement is a trust signal in community-endogamous marriage markets. It reduces the trust barrier for both matchmakers and candidates.

---

### Phase 3 — Organic Growth via Match Success Stories

**Strategy:** Document and publicise successful introductions (with consent). Use these as social proof.

**Why:** In the matrimonial market, successful outcomes are the strongest marketing. One genuine success story shared within a community network can drive more organic signups than any paid campaign.

---

## 8. Business Model Assumptions Requiring Validation

| Assumption | How to Validate |
|---|---|
| Matchmakers will pay INR 999–3,499/month | Direct interviews + offer a beta paid plan to test willingness |
| Matchmakers have 10–50 active clients | Direct interviews |
| Community organisations have budget for a subscription | Conversations with 3–5 sabha organisers |
| Individual candidates will pay INR 299–1,499/month | A/B test pricing on the platform |
| Match success stories drive organic acquisition | Measure referral sources post-launch |
| Community endorsement reduces CAC | Track conversion by acquisition channel |

---

*Last updated: 2026-12-28 | Phase 0*
