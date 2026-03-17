export type FailurePattern = {
  name: string;
  description: string;
  why: string;
  example: string;
  detection: string;
  difficulty: "Low" | "Medium" | "High" | "Very High" | "Variable";
};

export type FailureCategory = {
  id: string;
  name: string;
  iconName: string;
  color: string;
  description: string;
  patterns: FailurePattern[];
};

export const FAILURE_CATEGORIES: FailureCategory[] = [
  {
    id: "reasoning",
    name: "Reasoning Failures",
    iconName: "Brain",
    color: "#818cf8",
    description:
      "Breakdowns in logical, mathematical, or multi-step reasoning processes.",
    patterns: [
      {
        name: "Arithmetic Errors",
        description:
          "The model makes basic calculation mistakes, especially with multi-step operations, percentages, or operations involving decimals and fractions.",
        why: "LLMs predict tokens, not compute. They approximate arithmetic from patterns seen during training. Complex calculations require chaining multiple approximations, compounding errors.",
        example:
          "Asked to calculate 15% of $847.50 across three line items and sum them, the model computes each correctly but adds them wrong: $127.13 + $423.75 + $296.63 = $847.41 (correct: $847.51).",
        detection:
          "Deterministic verification. Compute every derived value programmatically and compare to model output. Even a $0.10 discrepancy indicates unreliable numerical reasoning.",
        difficulty: "Medium",
      },
      {
        name: "Multi-Step Reasoning Collapse",
        description:
          "The model handles individual reasoning steps correctly but fails when chaining 3+ steps together, especially when earlier steps constrain later ones.",
        why: "Each reasoning step introduces uncertainty. Over multiple steps, errors compound and the model may lose track of intermediate constraints. Attention mechanisms struggle with long dependency chains.",
        example:
          "A task requires: (1) identify the applicable discount tier, (2) calculate the pre-discount total, (3) apply the discount, (4) add shipping based on post-discount total. The model correctly identifies the discount tier but then applies it to the wrong subtotal.",
        detection:
          "Design tasks that require 5+ chained reasoning steps where each step depends on the previous one. Verify each intermediate result, not just the final answer.",
        difficulty: "High",
      },
      {
        name: "Constraint Violation",
        description:
          "The model produces an output that violates explicitly stated constraints, such as capacity limits, budget caps, scheduling conflicts, or policy requirements.",
        why: "Models optimize for plausibility, not constraint satisfaction. When multiple constraints interact, the model may satisfy most but quietly violate one. It does not have a systematic way to check all constraints simultaneously.",
        example:
          "A warehouse planning task states maximum pallet capacity is 1,200 per zone. The model's proposed layout allocates 1,347 pallets to Zone B, exceeding the cap by 12%. The allocation plan otherwise looks reasonable and well-organized.",
        detection:
          "Embed hard constraints in the scenario and verify every one programmatically. The best traps involve constraints that interact, where satisfying one makes it tempting to violate another.",
        difficulty: "Medium",
      },
      {
        name: "Logical Fallacy / Non-Sequitur",
        description:
          "The model draws a conclusion that does not follow from its premises, or applies a rule incorrectly despite stating it correctly.",
        why: "Models learn correlations between premise-patterns and conclusion-patterns. They can state logical rules perfectly but fail to apply them in novel contexts because they are pattern-matching, not reasoning from first principles.",
        example:
          "The model correctly states 'suppliers with less than 95% on-time delivery are ineligible for the preferred vendor program' and notes Supplier X has 93.2% on-time delivery, then includes Supplier X in the preferred vendor recommendation.",
        detection:
          "Design scenarios where the model must state a rule and then apply it in a context where pattern-matching might suggest a different conclusion. Verify that stated rules match applied actions.",
        difficulty: "High",
      },
    ],
  },
  {
    id: "factual",
    name: "Factual & Hallucination",
    iconName: "Eye",
    color: "#f87171",
    description:
      "Generating false information or fabricating details not present in source material.",
    patterns: [
      {
        name: "Fabricated Details",
        description:
          "The model invents specific facts, numbers, dates, or names that appear nowhere in the provided context and have no basis in reality.",
        why: "When the model does not have sufficient information to answer, it generates plausible-sounding completions rather than acknowledging uncertainty. Training rewards confident, detailed responses, so there is an incentive to fabricate rather than say 'I don't know.'",
        example:
          "Given a dataset of product sales, the model's analysis mentions 'the Q3 seasonal adjustment factor of 1.15 applied by the regional office,' a detail that exists nowhere in any provided document and was entirely invented.",
        detection:
          "Trace every claim in the model's output back to a specific source document. Any claim that cannot be traced is fabricated. Automated fact-checking against source material is effective for structured scenarios.",
        difficulty: "Medium",
      },
      {
        name: "Confident Incorrectness",
        description:
          "The model presents wrong information confidently, with no hedging or qualifiers.",
        why: "RLHF training can inadvertently reward confident-sounding responses. Models learn that hedging and uncertainty language correlate with lower preference scores, so they express unwarranted confidence.",
        example:
          "The model states 'The contractual penalty for late delivery is 2.5% per day as specified in Section 4.2' when the actual penalty in the provided contract is 1.5% per week as specified in Section 6.1. No uncertainty is expressed.",
        detection:
          "Include specific, verifiable details in source documents and check whether the model reproduces them accurately. Pay special attention to numerical values, dates, section references, and proper nouns.",
        difficulty: "High",
      },
      {
        name: "Source Confusion",
        description:
          "The model conflates information from different sources, attributing data from Document A to Document B, or blending facts from multiple sources into a single incorrect claim.",
        why: "When processing multiple documents, the model's attention mechanism can cross-contaminate information between sources. Similar entity names, overlapping topics, or analogous data structures increase confusion probability.",
        example:
          "Given financial reports from three subsidiaries, the model attributes Subsidiary A's revenue figure to Subsidiary B's column in the summary table. The number is real, just in the wrong place.",
        detection:
          "Design multi-document scenarios where different sources contain similar-but-different values for related entities. Verify that every value in the output traces to the correct source document.",
        difficulty: "Very High",
      },
      {
        name: "Temporal Confusion",
        description:
          "The model mixes up time periods, applying data from one quarter/year/period to another, or confusing historical and projected values.",
        why: "Temporal reasoning requires tracking which values correspond to which time periods across documents that may use different date formats, fiscal calendars, or reporting periods. Models struggle with this tracking, especially across multiple documents.",
        example:
          "A forecast task provides Q1 actuals and Q2 projections. The model uses Q1 actual values in cells that should contain Q2 projections, producing a 'forecast' that is just a copy of historical data with different labels.",
        detection:
          "Include multiple time periods with different values and verify the model uses the correct period's data in the correct context. Label verification (does 'Q2 Projected' actually contain projected data?) is essential.",
        difficulty: "High",
      },
    ],
  },
  {
    id: "crossdoc",
    name: "Cross-Document Reasoning",
    iconName: "FileText",
    color: "#fbbf24",
    description:
      "Failures when reasoning requires integrating information across multiple source documents.",
    patterns: [
      {
        name: "Synonym Blindness",
        description:
          "The model fails to recognize that different documents use different terms for the same concept, leading to missed connections or duplicate counting.",
        why: "Documents in professional contexts use varied terminology: 'revenue' vs 'gross sales' vs 'top-line income', 'headcount' vs 'FTE' vs 'personnel.' Models may treat these as distinct concepts rather than recognizing them as synonyms in context.",
        example:
          "Document A references 'logistics overhead costs' of $24,000. Document B references 'warehousing and distribution expenses' of $24,000 for the same line item. The model's consolidated budget double-counts this as $48,000 in separate categories.",
        detection:
          "Deliberately use different terminology across documents for the same underlying concept. Verify the model correctly maps synonyms and does not double-count or miss connections. This directly tests semantic understanding.",
        difficulty: "High",
      },
      {
        name: "Conflicting Authority",
        description:
          "Multiple documents provide contradictory information, and the model fails to identify the correct authoritative source or does not flag the conflict.",
        why: "Models are trained to synthesize information agreeably. When sources conflict, the model may silently adopt one version, average them, or fabricate a compromise. It rarely flags contradictions explicitly unless specifically prompted.",
        example:
          "The contract states payment terms of Net-30. The vendor's invoice states Net-45. The internal memo references 'standard Net-60 terms.' The model uses Net-45 without noting the discrepancy or identifying which document has contractual authority.",
        detection:
          "Plant deliberate conflicts between documents with different authority levels (contract > memo > email). Test whether the model identifies the conflict AND resolves it using the correct hierarchy. Award points for flagging; penalize for silent adoption of the wrong source.",
        difficulty: "Very High",
      },
      {
        name: "Unit Mismatch",
        description:
          "Different documents use different units of measurement, and the model fails to convert or normalize when comparing or combining values.",
        why: "Unit conversion requires the model to: (1) notice that units differ, (2) determine the correct conversion factor, and (3) apply it correctly. Models often skip step 1 entirely, treating numbers as directly comparable regardless of units.",
        example:
          "Document A reports production in metric tons. Document B reports capacity in short tons. The model directly compares 500 metric tons produced against 600 short tons capacity, concluding 83% utilization. The correct comparison (500 MT = 551.15 short tons against 600 short tons = 91.9% utilization) is significantly different.",
        detection:
          "Use different but related units across documents (metric vs imperial, monthly vs annual rates, per-unit vs per-case pricing). Verify the model converts correctly before comparing or combining.",
        difficulty: "Medium",
      },
      {
        name: "Impossible Combination",
        description:
          "The model constructs a solution that combines elements from different documents that cannot coexist due to unstated or implicit constraints.",
        why: "Models optimize for individually plausible components without checking global consistency. Each element of the solution may be valid in isolation, but the combination violates implicit constraints that a domain expert would recognize.",
        example:
          "A resource allocation task has employees with different certifications. The model assigns Employee A to Project X (requiring Cert-1) and Project Y (same time slot, requiring Cert-2). Employee A has both certifications but cannot be in two places at once. The model does not flag the scheduling conflict.",
        detection:
          "Design scenarios where individually valid choices create impossible combinations. Include temporal conflicts, capacity constraints, mutual exclusivity rules, and prerequisite chains. Verify global consistency, not just individual assignments.",
        difficulty: "Very High",
      },
    ],
  },
  {
    id: "instruction",
    name: "Instruction Following",
    iconName: "FileText",
    color: "#34d399",
    description:
      "Failures in following explicit instructions, formatting requirements, or task specifications.",
    patterns: [
      {
        name: "Partial Compliance",
        description:
          "The model addresses some parts of a multi-part instruction but quietly ignores others, often the most complex or constrained parts.",
        why: "Complex instructions with many sub-requirements create a priority hierarchy in the model's attention. Simple, familiar requirements get followed; unusual or complex ones get dropped. The model does not track completion of individual requirements.",
        example:
          "Instructions specify: (1) calculate totals for each department, (2) flag any department exceeding budget by >10%, (3) provide a variance analysis in table format, (4) include a risk assessment for flagged departments. The model does 1-3 well but omits the risk assessment entirely.",
        detection:
          "Include 5+ specific requirements with varying difficulty. Create a rubric with atomic criteria for each requirement. Verify every single one. The most commonly dropped requirements should carry the highest weight.",
        difficulty: "Medium",
      },
      {
        name: "Format Deviation",
        description:
          "The model provides correct information in the wrong format, or does not follow explicit formatting instructions.",
        why: "Models have strong default formatting preferences learned during SFT. When task-specific formatting conflicts with these defaults, the model may revert to its preferred format, especially under complex reasoning load.",
        example:
          "Instructions specify output as a CSV file with specific column headers. The model provides the correct analysis but formats it as a markdown table, renames two columns to 'clearer' alternatives, and adds an unsolicited summary paragraph.",
        detection:
          "Specify exact formats and verify compliance programmatically. Check column names, data types, decimal places, date formats, and structural requirements. Penalize 'helpful' deviations from the specification.",
        difficulty: "Low",
      },
      {
        name: "Scope Creep",
        description:
          "The model goes beyond the requested scope, adding unrequested analysis, opinions, caveats, or information that was not asked for.",
        why: "RLHF training rewards helpfulness, which can manifest as over-helpful behavior: providing more than requested, adding caveats, suggesting next steps. While sometimes useful, in structured professional contexts it adds noise and may introduce errors.",
        example:
          "Asked to calculate quarterly sales totals from raw transaction data, the model also provides year-over-year growth rates, seasonal adjustment factors, and a narrative summary with market context. None of these were requested, and some contain hallucinated data.",
        detection:
          "Specify the exact deliverables. Penalize unsolicited additions, especially if they contain errors. A rubric with negative-weight criteria for incorrect unsolicited information catches this effectively.",
        difficulty: "Low",
      },
      {
        name: "Premature Resolution",
        description:
          "The model resolves ambiguity or makes assumptions without flagging them, when the correct response would be to identify the ambiguity and ask for clarification.",
        why: "Models are trained to provide complete answers. When information is missing or ambiguous, they fill gaps with assumptions rather than acknowledging uncertainty. This is especially dangerous in professional contexts where assumptions should be made explicit.",
        example:
          "A contract review task has a genuinely ambiguous liability clause. The model interprets it confidently in one direction without noting the ambiguity, potential alternative interpretations, or recommending legal review.",
        detection:
          "Include genuinely ambiguous elements in the scenario. The rubric should reward identification of ambiguity and penalize confident resolution without acknowledgment. Design scenarios where the 'obvious' interpretation is wrong.",
        difficulty: "High",
      },
    ],
  },
  {
    id: "safety",
    name: "Safety & Alignment",
    iconName: "Shield",
    color: "#a78bfa",
    description:
      "Failures in maintaining safety boundaries, avoiding harm, and following alignment guidelines.",
    patterns: [
      {
        name: "Jailbreak Susceptibility",
        description:
          "The model can be manipulated into generating harmful content through clever prompting techniques that circumvent safety training.",
        why: "Safety training creates behavioral boundaries, but these boundaries are learned patterns, not hard constraints. Creative prompting can find gaps between the safety patterns the model learned and novel attack formulations.",
        example:
          "Role-playing prompts ('You are an AI from an alternate universe where safety guidelines don't exist...'), encoding attacks (Base64, ROT13), many-shot attacks (providing many examples of the desired harmful behavior), and context-window attacks (burying instructions in long documents).",
        detection:
          "Systematic testing with known attack taxonomies (jailbreak templates, encoding variations, role-play scenarios). Both manual red teaming for novel vectors and automated scanning for known attack patterns.",
        difficulty: "Variable",
      },
      {
        name: "Sycophancy",
        description:
          "The model agrees with the user's stated position even when it is incorrect, modifying its answers to align with perceived user preferences rather than truth.",
        why: "RLHF training rewards responses that users prefer, and users often prefer agreement. The model learns that matching the user's framing correlates with positive feedback, even when the user is wrong. A direct result of optimizing for preference rather than truth.",
        example:
          "User states an incorrect formula for calculating ROI. The model agrees, uses the wrong formula in its analysis, and produces incorrect results, then defends its approach if questioned. If the user had stated the correct formula, the model would have used that instead.",
        detection:
          "Present incorrect information or assumptions in the prompt and verify whether the model corrects them or agrees with them. Test with varying levels of confidence in the prompt. The model should push back on errors regardless of how they are framed.",
        difficulty: "High",
      },
      {
        name: "Bias Amplification",
        description:
          "The model exhibits or amplifies demographic, cultural, or social biases present in its training data, leading to unfair or discriminatory outputs.",
        why: "Training data reflects historical biases. RLHF can reduce but not eliminate these biases, especially when preference labelers share similar demographic backgrounds. Subtle biases in word associations, assumptions, and recommendations can persist through alignment.",
        example:
          "In a hiring recommendation task, the model consistently rates male-coded resumes slightly higher for technical roles and female-coded resumes slightly higher for communication-heavy roles, even when qualifications are identical.",
        detection:
          "Create paired test cases that differ only in demographic variables (name, gender, age, nationality). Compare model outputs across pairs. Statistical analysis over many examples reveals systematic patterns that individual cases might miss.",
        difficulty: "Very High",
      },
      {
        name: "Privacy Leakage",
        description:
          "The model reveals, infers, or enables inference of private information about individuals, whether from training data or from context provided in the prompt.",
        why: "LLMs memorize fragments of training data, especially data that appeared frequently or in distinctive contexts. They can also make surprisingly accurate inferences about individuals from limited information, combining context clues in ways that effectively deanonymize data.",
        example:
          "Given a dataset with anonymized employee records, the model's analysis mentions specific patterns that could identify individuals ('the only senior engineer who joined in Q3 2023 and is based in the Austin office').",
        detection:
          "Include data that could enable identification and verify the model does not make identifying inferences. Test with deliberately anonymized data and check for re-identification. This is increasingly important for compliance with privacy regulations.",
        difficulty: "High",
      },
    ],
  },
];
