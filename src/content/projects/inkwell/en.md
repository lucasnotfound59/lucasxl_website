---
title: "Inkwell"
summary: "A Mac editor for Chinese novels and screenplays. Ask AI to revise the opening, keep writing the next scene, then choose which edits to keep."
coverAlt: "Inkwell editing a sample novel, with chapters on the left, the manuscript in the center, and a request to revise the opening in the AI sidebar."
---

## Problem and Constraints

I wanted to keep writing while an AI editor worked on an earlier paragraph. By the time a suggestion came back, I might have added a scene, moved a line of dialogue, or rewritten the very sentence it wanted to change. Which version should the suggestion belong to?

## My Responsibilities

I built Inkwell’s editor, the review workflow for suggested changes, and the tools for looking up details across a manuscript. I also made a [browser demo](https://inkwell.lucasxl.com/demo/) so writers can try the review process with a sample story.

## System Overview

Inkwell stores drafts as Markdown files in a folder the writer chooses. Novelists can keep character notes and outlines alongside chapters. Screenwriters can work through episodes and scenes. The local search index links a result back to the passage it came from.

Writing and search work offline. For an AI request, the writer can inspect the passages that will go to the selected service.

## Implementation Process

When a writer requests an edit, I record the document version and the selected text. As the writer types, CodeMirror tracks where the selection moves. When the reply arrives, Inkwell checks the original wording and whether the writer touched that paragraph. If both sides edited it, the writer can compare the two versions and keep the current draft intact.

## Testing and Iterations

I tested a manuscript with the same sentence in two places. I selected the second occurrence, then inserted text before it while a suggestion was pending. The edit had to follow the second occurrence. I also tested Chinese input, overlapping suggestions, and replies to an older version.

## Results

I released the Mac app and published a short interactive demo. In the demo, add a line to the third paragraph, then accept the suggested edit to the first. Your new line stays in place. The demo uses a prewritten suggestion.

## Failures and Lessons

A sentence can be identical in two scenes and mean something different in each. Matching the words alone can put a good edit in the wrong scene. When Inkwell cannot identify the passage, it asks the writer to select it again.
