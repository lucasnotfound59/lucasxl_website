---
title: "Project SOCRATES"
summary: "A revised study of human and model confidence, separating probability-mapping sensitivity from confidence-based error discrimination."
coverAlt: "Illustration for Project SOCRATES"
---

## Abstract

How useful is expressed confidence for identifying errors? SOCRATES compares 46 Chinese-speaking high-school students (1,647 valid responses), 19 English-prompted model configurations, and six Chinese-prompted configurations using a 400-item true/false bank and five verbal confidence categories. The November revision separates calibration, which depends on assigning probabilities to those categories, from ordinal error discrimination. Across a specified grid of 320 probability mappings, all 25 human–model calibration comparisons changed direction. Shared-item, exposure-weighted analysis retained five configurations with enough errors for M-ratio estimation; all five pooled human-minus-model simultaneous intervals were positive on the original bank. A broader content-exclusion analysis retained four positive intervals, with one including zero. These results apply to this instrument and pooled comparison, not an average individual advantage, a general model ranking, or internal metacognition.

*Updated for the November 2026 manuscript revision. The timeline covers the research and revision period, rather than an extended data-collection period. This page does not claim publication or acceptance.*

## Research Question

Does confidence distinguish correct answers from errors in the same way for humans and language models? A highly accurate system can still give almost identical confidence to correct and incorrect answers. I wanted to examine accuracy, aggregate calibration, and error discrimination separately.

## Why It Matters

The meaning of a verbal label such as “fairly sure” is not a measured probability. Converting it into a number is an analysis choice. A result that changes when that choice changes cannot support a general claim that one group is better calibrated. Reported confidence is also behavioral evidence; it cannot directly establish introspection, understanding, or consciousness.

## My Role and Research Process

This is my independent research project. I developed the question-bank, questionnaire and model-evaluation workflow, aggregate analysis, and research communication. Later revisions focused on measurement assumptions, shared-item comparisons, item-content sensitivity, and the distinction between pooled and individual estimates. Only aggregate findings appear here; participant records and private research materials remain excluded.

## Study Design

The bank contains four categories: ordinary knowledge, disciplinary knowledge, traps, and constructed versus real-obscure claims. Human responses cover 201 observed items; models generally sampled every item four times. The six Chinese-prompted configurations yielded 9,597 valid responses from 9,600 attempts. Model configurations and repeated outputs are not independent human-like participants.

The revised analysis examines 320 mappings of verbal labels to probabilities, matches human and model items, weights model responses to human item exposure, and uses crossed participant/item resampling. Substantive M-ratio comparisons require at least 30 raw matched model errors. Separate item-exclusion screens test sensitivity to content concerns.

## Findings and Evidence

**Calibration rankings depend on the mapping.** All 25 human–model ECE comparisons reversed direction somewhere within the specified grid. The grid does not establish how respondents actually understood the labels. The earlier single-mapping ECE ranking is therefore not the current conclusion.

**Pooled error discrimination differs under the matched analysis.** Five model configurations met the error threshold. All five original-bank pooled human-minus-model M-ratio simultaneous intervals were above zero. Removing 16 ambiguous items retained that result; a broader 40-item exclusion retained four positive intervals, while Chinese Gemma E2B included zero. The intervals cover separate analysis families.

**Pooled and individual estimates answer different questions.** Participant hierarchies estimated geometric-mean human M-ratio at 1.280 [1.071, 1.499] after merging the lower three confidence categories, and 1.315 [1.115, 1.539] on the original scale. Pooled predictions did not capture all confidence-use variation, and a constrained crossed Bayesian fit failed diagnostics. No fully adjusted average individual human–model contrast is established.

### Historical figures

The four figures below are retained from the original English-cohort analysis. They show the project's earlier accuracy, unmatched M-ratio, constructed-item performance, and error-count diagnostics. They are historical illustrations, not the November matched estimates; the conclusions above take precedence.

<figure class="research-figure">
  <a href="/images/socrates/c_accuracy_by_type.png"><img src="/images/socrates/c_accuracy_by_type.png" width="958" height="633" alt="Accuracy comparison for humans and language models across ordinary, disciplinary, trap, and hallucination question types" loading="lazy" decoding="async" /></a>
  <figcaption>Historical original English-cohort analysis: accuracy by item category. Human and model task languages differed. This is not a shared-item adjusted comparison.</figcaption>
</figure>

<figure class="research-figure">
  <a href="/images/socrates/c_mratio.png"><img src="/images/socrates/c_mratio.png" width="1022" height="581" alt="M-ratio estimates and clustered-bootstrap intervals for humans and four error-rich model groups" loading="lazy" decoding="async" /></a>
  <figcaption>Historical unmatched M-ratio estimates. Error eligibility and estimates changed after shared-item matching; this figure does not establish the revised comparison.</figcaption>
</figure>

<figure class="research-figure">
  <a href="/images/socrates/c_hallucination_acc.png"><img src="/images/socrates/c_hallucination_acc.png" width="1153" height="633" alt="Historical accuracy on the constructed-claim subset for humans and model configurations" loading="lazy" decoding="async" /></a>
  <figcaption>Historical performance on the constructed-only subset, not the full hallucination category. Constructed claims can include genuine concepts; the category is not proof that every named entity is nonexistent.</figcaption>
</figure>

<figure class="research-figure">
  <a href="/images/socrates/c_errors_ceiling.png"><img src="/images/socrates/c_errors_ceiling.png" width="2661" height="1761" alt="Model error counts showing the measurement ceiling for reliable M-ratio estimation" loading="lazy" decoding="async" /></a>
  <figcaption>Historical full-bank error counts. The revised analysis recalculates eligibility on shared items and after each exclusion; full-bank counts alone are insufficient.</figcaption>
</figure>

## Limitations and Reflection

This is a small student cohort and a fixed instrument. Record-independence concerns and unknown questionnaire allocation remain limitations. Numerical confidence meanings were not elicited, and item-content checks were conducted during revision. Language, serving stack, model realization, and sampling differ across model cohorts, preventing a causal language interpretation. Near-ceiling accuracy also leaves too few errors for reliable M-ratio estimation in many configurations.

The main lesson was to revise the claim when a measurement assumption failed. High accuracy, low calibration error under one mapping, useful error discrimination, and internal understanding are distinct properties.

## What I Can Do Next

I want to design a stronger confidence-elicitation protocol, improve item validation and collection documentation, and examine how uncertainty affects later decisions. An answer-first, explanation-second experiment remains a future direction; fluent explanations alone will not count as understanding. Separately, I built [Visit Smoothie](/projects/visit-smoothie/) with teammates during Stanford Venture Trip. That engineering experience is not evidence for this study's research conclusions.

*Source note: current findings follow the November revised manuscript and its shared-item and sensitivity analyses. The four retained images belong to the original aggregate analysis and must not be read as updated matched results.*
