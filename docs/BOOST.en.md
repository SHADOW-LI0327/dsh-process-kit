# Boost (perfectionist mode)

Boost is an **independent track**: it does not enter `docs/process/**`, does not create Gate0/1/2/4, and does not participate in `process_status`.
It starts only when the human explicitly asks for Boost / perfectionist / full-throttle work.

## What it solves

The normal process answers "what do we ship this round"; Boost asks "what does this look like at industry standard".

- It does not stop at a minimum viable result;
- It does not treat "it runs" as "it is done";
- It does not skip research, tests, reviews or hardening to save tokens;
- It still does not expand forever: it has a standards checklist, hard boundaries and stop conditions.

## Independence

```text
normal process: docs/process/** + Gate0/1/2/4
Boost:          docs/boost/<ID>/ + no Gates
```

Boost does not write a PRD, journal or status bit, and does not change the process scaffold. To bring it into the formal process later, import the Boost delivery as Gate0 input.

## Standards priority

From high to low:

1. Law / compliance / security / privacy
2. Industry / domain standards
3. Project architecture / contracts / existing conventions
4. General engineering common sense (tests, observability, rollback, maintainability)
5. User preference / taste

Higher priority wins; record deviations instead of pretending a standard is met.

## Lifecycle

1. **Intake**: original request, success definition, hard boundaries;
2. **Standards**: applicable standards, mandatory items, allowed omissions;
3. **Research**: industry practice, competitors, failures, constraints;
4. **Design**: at least two options and the tradeoff;
5. **Build**: implementation + tests + docs;
6. **Harden**: security, performance, accessibility, observability, rollback;
7. **Review**: code / security / logic / UAT rounds until no P0/P1;
8. **Deliver**: delivery packet; the human merges / ships.

There are no human Gates; internal checks are automatic but are not approvals.

## Layout

```text
docs/boost/<ID>/
├── BRIEF.md       # original request + success definition + hard boundaries
├── STANDARDS.md   # standards checklist and deviations
├── RESEARCH.md    # industry / competitors / failures
├── DESIGN.md      # options and tradeoffs
├── EVIDENCE.md    # tests / reviews / hardening evidence
└── DELIVERY.md    # delivery, risks, rollback, what the human must do
```

## Tools

```text
boost_init({ id, requirement, title? })  # create the six files; never touches docs/process
boost_status({ id })                     # read-only progress
```

## Hard boundaries

Boost may research and implement autonomously, but these remain human actions:

- deploy / release / launch;
- delete or modify production data;
- payment, procurement, external commitments;
- legal / compliance sign-off;
- modifying `docs/process/**` or pretending a Gate was approved.

## Stop conditions

- the standards checklist is green;
- two consecutive review rounds add no P0/P1;
- no new high-value improvement;
- the time / iteration cap is reached;
- a hard boundary is hit — stop and ask.

## When not to use it

- the human explicitly says "only change this line";
- an emergency hotfix;
- a formal approval chain requires the normal process;
- production access is needed but nobody is on call.
