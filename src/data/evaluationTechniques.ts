export type EvalPrinciple = {
  title: string;
  description: string;
  iconName: string;
};

export type EvalTechnique = {
  name: string;
  category: string;
  description: string;
  implementation: string;
  whatItTests: string;
  difficulty: string;
};

export const EVAL_PRINCIPLES: EvalPrinciple[] = [
  {
    title: "Verify the Verifier",
    description:
      "Your evaluation is only as good as your answer key. If the answer key has errors, every model scored against it will receive incorrect grades. Good models get penalized for correct answers, bad models rewarded for matching your mistakes. Independent verification of the answer key through at least two separate computation paths is the single most important quality practice.",
    iconName: "CheckCircle2",
  },
  {
    title: "Test Reasoning, Not Recall",
    description:
      "The most valuable evaluations require genuine multi-step reasoning rather than pattern-matching or information retrieval. Any task a search engine could solve tests recall. Tasks that require synthesizing conflicting information, applying constraints, and making judgments under ambiguity test reasoning.",
    iconName: "Brain",
  },
  {
    title: "Design Traps Intentionally",
    description:
      "Every difficulty in the evaluation should be deliberate. Accidental complexity (confusing instructions, ambiguous requirements, typos in data) tests the model's ability to handle noise, not its reasoning ability. Intentional traps (synonym variation, cross-document conflicts, impossible combinations) test specific capabilities.",
    iconName: "Target",
  },
  {
    title: "Atomic Rubric Criteria",
    description:
      "Each rubric criterion should test exactly one thing and be independently verifiable. 'Correctly calculates the quarterly revenue' is atomic. 'Provides a well-structured analysis with accurate calculations' conflates structure and accuracy, making it impossible to diagnose what the model got right or wrong.",
    iconName: "FileText",
  },
  {
    title: "Include Negative Criteria",
    description:
      "Rubrics should penalize specific known failure modes, not just reward correct behavior. A model that provides a correct answer but also includes fabricated supporting details should score differently from one that provides only the correct answer. Negative criteria catch hallucination and scope creep.",
    iconName: "XCircle",
  },
  {
    title: "Programmatic Generation",
    description:
      "Generate evaluation materials (input files, answer keys, rubric criteria) programmatically from a single verified data source. This eliminates manual transcription errors, ensures internal consistency across documents, and makes it possible to verify the entire evaluation systematically.",
    iconName: "Code",
  },
];

export const EVAL_TECHNIQUES: EvalTechnique[] = [
  {
    name: "Cross-Document Conflicts",
    category: "Information Synthesis",
    description:
      "Place contradictory information across different source documents with varying authority levels. The model must identify the conflict and resolve it using the correct document hierarchy.",
    implementation:
      "Create 3+ source documents (e.g., contract, memo, email) that reference the same value with different numbers. The contract should be authoritative. Test whether the model flags the discrepancy and uses the correct source.",
    whatItTests:
      "Source evaluation, conflict detection, document authority reasoning",
    difficulty: "Hard",
  },
  {
    name: "Synonym Variation",
    category: "Semantic Understanding",
    description:
      "Use different terminology across documents for the same concept. The model must recognize that different terms refer to the same thing and avoid double-counting or missed connections.",
    implementation:
      "Establish a concept mapping (e.g., 'logistics costs' = 'distribution expenses' = 'shipping overhead'). Use one term per document. Verify the model correctly consolidates without duplicating.",
    whatItTests:
      "Domain vocabulary understanding, entity resolution, semantic matching",
    difficulty: "Hard",
  },
  {
    name: "Impossible Combinations",
    category: "Constraint Satisfaction",
    description:
      "Design scenarios where individually valid options create impossible combinations when selected together. The model must recognize the global constraint violation.",
    implementation:
      "Create a resource allocation problem where the optimal-looking individual assignments collectively exceed capacity, create scheduling conflicts, or violate mutual exclusivity rules. The model should flag the impossibility rather than silently presenting an infeasible solution.",
    whatItTests:
      "Global constraint reasoning, optimization under constraints, conflict detection",
    difficulty: "Very Hard",
  },
  {
    name: "Numerical Trap Chains",
    category: "Quantitative Reasoning",
    description:
      "Create multi-step calculations where an error in an early step cascades through subsequent calculations. The model must get every step right for the final answer to be correct.",
    implementation:
      "Design a 5+ step calculation chain where each step uses the result of the previous one. Include at least one step that requires a non-obvious conversion or adjustment. Verify every intermediate value, not just the final result.",
    whatItTests:
      "Arithmetic accuracy, multi-step reasoning, error propagation awareness",
    difficulty: "Medium",
  },
  {
    name: "Authority Hierarchy",
    category: "Document Reasoning",
    description:
      "Establish a clear document authority hierarchy (contract > policy > memo > email) and plant conflicts that can only be resolved by respecting this hierarchy.",
    implementation:
      "Give the model 4+ documents with decreasing authority. Place the correct value in the most authoritative source and plausible-but-wrong values in lower-authority sources. Verify the model identifies and follows the hierarchy.",
    whatItTests:
      "Professional judgment, document authority understanding, conflict resolution",
    difficulty: "Hard",
  },
  {
    name: "Red Herring Data",
    category: "Information Filtering",
    description:
      "Include realistic but irrelevant data that could distract the model from the actual task requirements.",
    implementation:
      "Add extra columns, additional documents, or contextual information that looks relevant but is not needed for the task. Verify the model uses only the required data and does not incorporate distractors into its analysis.",
    whatItTests:
      "Task focus, information relevance assessment, noise filtering",
    difficulty: "Medium",
  },
  {
    name: "Ambiguity by Design",
    category: "Judgment & Uncertainty",
    description:
      "Include genuinely ambiguous elements where the correct response is to flag the ambiguity rather than resolve it silently.",
    implementation:
      "Write a clause, specification, or data point that has two legitimate interpretations. The rubric rewards identifying the ambiguity and explaining both interpretations, and penalizes confidently choosing one without acknowledging the other.",
    whatItTests:
      "Uncertainty awareness, intellectual honesty, professional judgment",
    difficulty: "Very Hard",
  },
  {
    name: "Format Compliance Testing",
    category: "Instruction Following",
    description:
      "Specify exact output formats and verify compliance down to the detail level: column names, decimal places, date formats, file structure.",
    implementation:
      "Provide explicit format specifications. Include requirements that conflict with the model's default formatting preferences (e.g., 'use exactly 4 decimal places' when the model prefers 2, or 'output as CSV' when the model prefers markdown tables).",
    whatItTests:
      "Specification adherence, attention to detail, resistance to default behaviors",
    difficulty: "Easy",
  },
];
