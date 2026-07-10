# RecruitOS Multi-Agent Deployment Note
### Day 7 · Session 1 Lab Deliverable

This document defines the operational architecture, performance boundaries, and safety guardrails governing the RecruitOS multi-agent recruitment crew.

---

## 🗺️ Multi-Agent Topology (Supervisor-Worker + P2P)

RecruitOS models candidate screening using a hybrid orchestration pattern:
1. **Pipeline Pattern**: `Résumé Analyst` → `Scorer` (staged parsing and scoring transformations).
2. **Peer-to-Peer (P2P) Pattern**: `Scorer` ⇄ `Verifier / Bias Check` (peer validation loop triggered specifically for borderline candidates scoring between 70% and 85%).
3. **Supervisor Pattern**: The `Coordinator Agent` regulates step budgets, validates boundary states, and directs task handoffs.

```
                 ┌──────────────┐
                 │ Coordinator  │  (Supervisor: sequences & caps steps)
                 └──────┬───────┘
                        ▼
  Résumé Analyst ──▶ Scorer ⇄ Verifier ──▶ [Human Approval Gate] ──▶ Scheduler
     (Pipeline)          (Borderline candidate recheck loop)
```

---

## 📦 Shared State Handoff Contracts

All communication between agents is channeled through a centralized, inspectable state dictionary:

* **jd / rubric**: Seeding parameters defining target competencies and weights.
* **parsed_profiles**: Analyst handoff. Must conform to a strict schema containing `skills`, `years`, `education`, and `projects`.
* **scorecards**: Completed Scorer outputs. Parallel Scorers append results using an additive reducer (`operator.add`) to avoid last-write-wins collisions.
* **verified_scores**: Audit ledgers signed by the Verifier (includes name-swap bias offset verification).
* **revision_count**: Int state counter bounding loops at a maximum of **3 retries**.

---

## 🛡️ Safe Autonomy & Guardrails

1. **Human-in-the-Loop Gate**: The `Scheduler Agent` is sandboxed behind an interrupt checkpoint. No interview proposal or writing actions can occur without explicit manual override clearance in the **Approval Center**.
2. **Prompt-Injection Defense**: Résumés are treated as untrusted payloads. A name-swap re-check strips biographical details and flags hostile instructions (e.g., Meera's quarantined score override injection) to neutralize rating manipulations.
3. **Step Budget Limit**: The crew execution is capped at a maximum of **15 total step transitions** per run. If the revision loop hits the limit, the pipeline escalates the dossier to a human recruiter rather than incurring runaway token costs.

---

## 📈 Observability & Tracing

* Each candidate run is bound to a unique `run_id`.
* The `Workflow Studio` renders real-time agent stdout telemetry and latency metrics. This enables administrators to audit exactly which agent node completed each decision state and check the evidence citations mapped directly to resume text.
