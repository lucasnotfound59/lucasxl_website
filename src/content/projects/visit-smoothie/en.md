---
title: "Visit Smoothie"
summary: "A team-built prototype connecting pre-visit preparation, clinician instructions, and follow-up records; Grand Prize at the Stanford Hackathon."
coverAlt: "Visit Smoothie welcome screen in Chinese, with a language switch, login and Start My Health Journey button"
---

## Problem and Constraints

Patients need to describe their symptoms before a visit and remember clinician instructions afterward. Visit Smoothie collects and organizes patient-confirmed information without making diagnoses or setting medication doses. The result is a local prototype, not a service deployed for real patients.

## My Responsibilities

I developed Visit Smoothie together with friends at a hackathon during Stanford Venture Trip and was involved across all modules. We collaborated on the patient workflow, interface, AI-assisted collection and organization, and integration. No module is attributed exclusively to me.

## System Overview

Before a visit, onboarding and body-map intake help patients record symptoms, confirm their wording, and prepare a report for a clinician. After a visit, Clinical Plan organizes clinician instructions and follow-up reminders. Pre-visit and post-visit information can be saved as one record, and follow-up visits link to earlier plans. Patients can resume unfinished drafts and select instructions for explanations adapted to their age and education. Account, provider-selection, transcription, report, and settings flows support the workflow. Risky situations direct patients toward medical care.

The screenshot above shows the prototype's Chinese welcome screen, with a Chinese/English switch, registration entry and login. It is an interface example, not evidence of clinical effectiveness.

## Implementation Process

The prototype uses Next.js on Node 24, encrypted server-side SQLite storage, and server-side AI-provider calls with rule fallback. Photo and transcription features require configured credentials. The interface, generated responses, rule-based intake, and summaries follow the selected English or Chinese language. English safety filtering remains an initial implementation; this does not establish reliable translation of arbitrary medical records. Later iterations added account-specific API-key setup and replacement, and separated the fictional demo from real sessions. Patient confirmation keeps summaries grounded in patient input and clinician instructions rather than independently choosing treatment.

## Testing and Iterations

Project records describe engineering checks and synthetic-patient scenarios. They support prototype integration, not clinical effectiveness. Real long recordings, real photo inputs, and notification permission have not undergone human trials. Reminders depend on app or browser availability.

## Results

Our team won the **Grand Prize at the Stanford Hackathon** with Visit Smoothie.

The team completed a demonstrable local prototype spanning symptom intake, patient-confirmed reports, post-visit plans, and linked follow-up records, then prepared a pitch and a sharing presentation. I closed out the project in November 2026. Public clinical deployment, medical review, and measured clinical benefit have not been established.

## Failures and Lessons

Feature availability and reminder delivery depend on configuration and runtime conditions. A visible control alone cannot establish that a workflow works in practice. Repeated questions and invented details required context tracking, output filtering, rule fallback, and patient confirmation. The project reinforced the need to distinguish patient wording, clinician instructions, and generated organization, and to test real input and delivery conditions before making reliability claims. Team discussions also taught me to test disagreements against a concrete patient workflow and keep the prototype focused.

*Updated November 2026 from the team integration records and project closeout. [Source repository (private; authorized collaborators only)](https://github.com/lucasnotfound59/TriMedManagement). No patient records or private operational details are published.*
