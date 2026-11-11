---
title: "GOTC AI Hackathon Platform"
summary: "Collaborative development and event support: traceable submissions, team identity, Gitee workflows, and organizer tools for the GOTC youth AI hackathon."
coverAlt: "Geometric illustration for the GOTC hackathon platform"
---

## Problem and Constraints

A hackathon platform has to answer practical questions: which team is submitting, which code version will be reviewed, and whether a submission actually succeeded. I worked on the GOTC youth AI hackathon platform before and during the November 7–8, 2026 event, extending an existing team project while its requirements continued to change.

## My Responsibilities

I contributed requirements, implementation, testing, pull-request integration, deployment troubleshooting, and participant guides, using AI coding tools alongside browser checks and code review. My main work covered submission reliability, team applications and identity, Gitee repository access and version sealing, organizer tools, and team score lookup.

This was collaborative work. The original platform, core gateway, and parts of the scoring and later file-upload workflows were developed by collaborators.

## System Overview

The platform combines an HTML/CSS/JavaScript frontend with a Python and SQLite service. A static public site links to dynamic team and organizer workflows.

- Team applications, approval, and credential issuance connect a team to its workspace.
- Submission drafts, formal submissions, and frozen review snapshots have separate states. A full Git commit hash identifies the code version; a receipt records the accepted submission.
- Gitee integration manages repository access and seals a specific code version.
- Organizer tools manage records and access; teams can view their own released scores and authorized anonymous feedback.

## Implementation Process

I added preflight checks, submission previews, receipts, immutable history, and draft recovery. A request identifier is bound to its payload so that an interrupted request can be queried or replayed without silently creating a second submission.

I also worked on team registration and recovery, repository authorization, and version checks for shared forms. Stale score or settings pages reject conflicting writes and preserve the user's input for comparison. Late responses from an old login are prevented from clearing a newer session's draft.

When live patches diverged from the repository, I helped reconcile the running code with the main branch and check the actual release package. Participant guides and demonstrations translated the technical workflow into steps teams could follow.

## Testing and Iterations

Validation combined synthetic API tests, real browser journeys, delayed-response and multi-tab checks, and a dedicated Gitee test team. The submission journey covered preflight, exact-version sealing, formal receipt, and idempotent replay.

A local synthetic login comparison reduced arrival-to-completion p95 from approximately 1.88–2.04 seconds to 0.53–0.54 seconds after moving password derivation outside the SQLite write lock. Service memory increased from about 56 to 105 MiB. These are local test results, not event-wide capacity measurements.

## Results

I contributed working submission and identity workflows, repository integration, organizer tools, and guides used in event preparation and support. The clearest outcome was making “saved a draft,” “submitted this version,” and “received confirmation” distinct, inspectable steps.

The project was closed out in November. Some follow-up changes remained outside merged mainline work at closeout, and upload performance was still unresolved. I do not count an open proposal or a deployed experiment as a completed, proven improvement.

## Failures and Lessons

The hardest failures involved valid actions arriving in an unexpected order: a late logout clearing a new draft, an old settings page reopening a window, or repository checks disagreeing about the same state. Explicit identity, request, and version boundaries made these cases easier to reproduce and fix.

I learned to test complete user journeys and release packages, preserve existing scoring behavior when adding new flows, and bring operational fixes back into version control. Passing tests alone did not establish production capacity or eliminate every event-time issue.
