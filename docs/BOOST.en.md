# Boost (perfectionist mode)

Boost is an independent track. It does not enter `docs/process/**`, does not create Gate0/1/2/4, and does not take part in `process_status`. It starts only when the human explicitly asks for Boost, perfectionist work, or full-throttle delivery.

## What it solves

The normal process answers "what do we ship this round". Boost answers "what should this feature or this design look like".

Boost owns functionality and design. Every FEATURES slice needs a sentence saying what the user can do or see. Code review, security review and logic review are not part of Boost; the release regression three-piece handles them. Boost does not stop at "it runs", and it does not skip research or functional tests to save tokens. It still has a standards checklist, hard boundaries and stop conditions, so it does not expand forever.

## Independence

```text
normal process: docs/process/** + Gate0/1/2/4
Boost:          docs/boost/<ID>/ + no Gates
```

Boost does not write a PRD, journal or status bit, and does not change the process scaffold. To bring it into the formal process later, import the delivery as Gate0 input.

## Standards priority

From high to low:

1. Feature and interaction
2. User experience: feedback, empty/error/loading states, keyboard/mobile
3. Design and visual quality
4. Industry and domain standards
5. Project architecture, contracts and existing conventions
6. General engineering common sense: runnable, testable, docs in sync

Higher priority wins. Record deviations instead of pretending a standard is met.

## Lifecycle

1. Intake: original request, success definition, hard boundaries; split the work into FEATURES.md slices.
2. Standards: applicable standards, mandatory items, acceptable omissions.
3. Research: industry practice, competitors, failures, constraints.
4. UX: user journey, feedback, empty/error/loading states, keyboard and mobile.
5. Design: at least two options and the tradeoff.
6. Build: implementation, tests, docs.
7. Verify: main path, empty/error/permission states, state transitions, key viewports and task completion.
8. Deliver: the delivery packet goes to the human for merge or release; code/security/logic reviews happen in release regression.

There are no human Gates. Internal checks are automatic, but they are not approvals. Start by persisting the objective with `create_goal`, with no round cap. A turn ending is not a checkpoint: keep going across rounds and never ask "shall I continue".

## Layout

```text
docs/boost/<ID>/
├── BRIEF.md       # original request + success definition + hard boundaries
├── FEATURES.md    # user-visible slices and end-to-end status
├── STANDARDS.md   # standards checklist and deviations
├── RESEARCH.md    # industry / competitors / failures
├── DESIGN.md      # options and tradeoffs
├── EVIDENCE.md    # functional tests / design acceptance / docs
└── DELIVERY.md    # delivery, risks, rollback, what the human must do
```

## Tools

```text
boost_init({ id, requirement, title? })  # create the seven files; never touches docs/process
boost_status({ id })                     # read-only progress
```

## Hard boundaries

Boost may research and implement on its own, but these remain human actions:

- deploy, release, launch;
- delete or modify production data;
- payment, procurement, external commitments;
- legal or compliance sign-off;
- modifying `docs/process/**`, or pretending a Gate was approved.

## Stop conditions

- the standards checklist is green;
- feature slices, UX and design standards are green, and functional + UX checks pass;
- the highest goal is met and there is no new high-value improvement;
- the human stops it;
- a hard boundary is hit, so stop and ask.

There is no token or round cap by default. A round count is not completion; the goal is. Do not pause at internal checkpoints. Only a hard boundary or the human stops the loop.

## When not to use it

- the human says "only change this line";
- an emergency hotfix;
- a formal approval chain requires the normal process;
- production access is needed but nobody is on call.
