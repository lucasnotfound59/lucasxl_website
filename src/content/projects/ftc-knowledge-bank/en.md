---
title: "FTC Knowledge Bank"
summary: "An FTC learning resource and deterministic rule CLI for AI-assisted development, with diff checks, a local dashboard, and review history."
coverAlt: "Geometric placeholder cover for the FTC Knowledge Bank"
---

## Problem and Constraints

New teammates need a place to learn, while AI coding agents need explicit guidance on the team's coding standards and tool usage. I built this knowledge bank for my FTC team to serve both audiences.

## My Responsibilities

I created and iterated on the team's knowledge bank, bringing together student learning resources, Kotlin and tool-use rules for AI agents, a deterministic command-line rule engine, and a local management dashboard.

## System Overview

### 1. A learning resource for new teammates

The knowledge bank gives new team members a shared reference for learning and finding answers as they become familiar with the team's work.

### 2. Kotlin standards and tool-use guidance for AI agents

Agents use explicit team, season, and architecture contexts. The CLI validates the knowledge base, resolves applicable rules and conflicts, and checks code changes. Machine-checkable violations and reminders that require semantic review remain separate.

### 3. A local dashboard and review history

The dashboard supports rule editing, candidate review, resolution, and audit inspection. Rule writes require a preview, whole-library validation, and a version check. Recorded review statements refer to a specific historical check; they do not automatically validate later code.

## Implementation Process

The project grew from reference material into a workflow: resolve the rules before editing, check the diff, and review reminders against the actual code. Dashboard iteration focused on stale previews, preserving drafts after external edits, and preventing delayed responses from overwriting newer state. Changing the team, season, architecture profile, or patch marks old results stale until the check is rerun.

## Testing and Iterations

The October 29 dashboard validation recorded 19 frontend state tests and 44 focused backend tests passing. A real browser journey used an isolated knowledge base to change rule content and scope, preview it, save it, and verify persistence. Another journey confirmed that changing the team invalidated the previous result. These are historical software checks, not robot tests.

## Results

The result combines learning material with deterministic rule selection, selected automated diff checks, and a dashboard for inspecting calls and recording review. Semantic reminders still need actual review. Coverage is limited to integrated entry points and supported versions; the tool does not monitor every external agent action.

## Failures and Lessons

A rule catalog alone cannot tell whether an agent used the right context or checked the code it finally wrote. Versioned inputs and explicit check stages make that distinction visible. Passing static checks still cannot establish Robot Controller, Driver Station, or physical robot safety.
