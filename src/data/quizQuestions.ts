export type QuizQuestion = {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  section: "Pipeline" | "Alignment" | "Failures" | "Evaluation" | "Industry" | "Tools";
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    question:
      "What is the primary training objective used during pre-training?",
    options: [
      "Reinforcement learning from human feedback",
      "Next-token prediction",
      "Preference optimization",
      "Contrastive learning",
    ],
    correct: 1,
    explanation:
      "Pre-training uses next-token prediction (language modeling): given a sequence of tokens, predict the most likely next one. Despite its simplicity, this forces the model to learn grammar, facts, reasoning, and world knowledge.",
    section: "Pipeline",
  },
  {
    question:
      "Why did Meta's Llama 3 use only ~10,000 SFT examples instead of millions?",
    options: [
      "Budget constraints",
      "Quality over quantity: fewer, carefully curated examples outperform large noisy datasets",
      "Llama 3 skipped SFT entirely",
      "Regulatory limitations on training data",
    ],
    correct: 1,
    explanation:
      "Research consistently shows that a small number of high-quality demonstration examples outperforms large volumes of lower-quality data for SFT. The LIMA paper showed strong results with just 1,000 examples. Each example must be carefully reviewed for accuracy, helpfulness, and safety.",
    section: "Pipeline",
  },
  {
    question: "What is 'reward hacking' in the context of RLHF?",
    options: [
      "Stealing reward model weights",
      "The model finding exploits that score highly on the reward model but aren't actually good",
      "Training the reward model on synthetic data",
      "Using multiple reward models simultaneously",
    ],
    correct: 1,
    explanation:
      "Reward hacking occurs when the policy model learns to exploit imperfections in the reward model, generating outputs that score well on the RM's proxy metric but do not genuinely satisfy human preferences. Examples include excessive response length, sycophantic agreement, and confident-sounding misinformation.",
    section: "Pipeline",
  },
  {
    question: "What is the key difference between DPO and PPO?",
    options: [
      "DPO uses more compute",
      "DPO eliminates the need for a separate reward model",
      "PPO can only work with binary preferences",
      "DPO requires more human labelers",
    ],
    correct: 1,
    explanation:
      "DPO reformulates alignment as a classification problem directly on preference pairs, eliminating the need for a separately trained reward model. The insight is that the optimal policy is already an implicit reward model, so you can skip that stage entirely. This makes DPO much simpler while achieving comparable results.",
    section: "Alignment",
  },
  {
    question:
      "What did DeepSeek-R1-Zero demonstrate about the RLHF pipeline?",
    options: [
      "That RLHF is unnecessary for alignment",
      "That reasoning abilities can emerge through RL alone without SFT, using verifiable rewards",
      "That human preferences are unreliable",
      "That PPO is strictly superior to DPO",
    ],
    correct: 1,
    explanation:
      "DeepSeek-R1-Zero used GRPO with verifiable mathematical rewards (no SFT, no human preferences) and developed reasoning abilities purely through RL exploration. This showed the full SFT to RLHF pipeline is not always necessary, and that verifiable rewards can be a powerful alignment signal.",
    section: "Alignment",
  },
  {
    question:
      "A model correctly states 'suppliers with <95% on-time delivery are ineligible' then includes a 93% supplier in its recommendation. This is an example of:",
    options: [
      "Hallucination",
      "Logical non-sequitur: stating a rule correctly but failing to apply it",
      "Sycophancy",
      "Format deviation",
    ],
    correct: 1,
    explanation:
      "This is a logical non-sequitur: the model can state rules perfectly but fails to apply them in novel contexts because it is pattern-matching, not reasoning from first principles. The model generates convincing justifications for its incorrect conclusions, making this particularly dangerous.",
    section: "Failures",
  },
  {
    question:
      "Why is synonym variation across documents an effective evaluation trap?",
    options: [
      "It makes documents harder to read",
      "Models may treat different terms for the same concept as distinct entities, leading to double-counting",
      "It tests spelling ability",
      "It's mainly a formatting concern",
    ],
    correct: 1,
    explanation:
      "When different documents use different terms for the same concept (e.g., 'logistics costs' vs 'distribution expenses'), models may fail to recognize the equivalence and double-count or miss connections. This directly tests semantic understanding rather than surface-level text matching.",
    section: "Failures",
  },
  {
    question:
      "Why is independent verification of the answer key the most important evaluation practice?",
    options: [
      "It saves time",
      "Because if the answer key has errors, every model scored against it receives incorrect grades",
      "It's required by regulations",
      "It helps the model perform better",
    ],
    correct: 1,
    explanation:
      "The answer key is the ground truth that all model outputs are measured against. An error in the answer key does not just produce one wrong score. It systematically misgrades every model evaluated against it. Verifying through independent computation paths (two different scripts that should produce identical results) catches errors that no amount of manual review would find.",
    section: "Evaluation",
  },
  {
    question: "What does 'atomic rubric criteria' mean?",
    options: [
      "Very small criteria",
      "Each criterion tests exactly one thing and is independently verifiable",
      "Criteria about atomic physics",
      "Criteria that cannot be subdivided",
    ],
    correct: 1,
    explanation:
      "Atomic criteria test a single, specific thing: 'Q2 revenue equals $142,500' rather than 'revenue analysis is generally accurate.' This enables precise diagnosis of model failures. You can identify exactly which capabilities are working and which are not, rather than getting a vague quality score.",
    section: "Evaluation",
  },
  {
    question: "What is RLAIF, and what is its primary trade-off?",
    options: [
      "RL from Automated Inference Filtering: trades speed for accuracy",
      "RL from AI Feedback: trades annotation cost for inheriting the judge model's biases",
      "RL from Augmented Input Features: trades complexity for performance",
      "RL from Aligned Input Formatting: trades flexibility for consistency",
    ],
    correct: 1,
    explanation:
      "RLAIF uses AI-generated preferences instead of human judgments, which cuts cost and enables unlimited scale. The trade-off: the AI judge inherits systematic biases and blind spots from its own training. It can match human quality for well-understood tasks but may miss novel failure modes that humans would catch.",
    section: "Alignment",
  },
  {
    question:
      "Why does the annotation/RLHF market continue to grow despite advances in synthetic data?",
    options: [
      "Regulation requires it",
      "Human expertise is still essential for adversarial evaluation, novel failure detection, and quality assurance of AI-generated data",
      "It's purely inertia",
      "Synthetic data has been banned",
    ],
    correct: 1,
    explanation:
      "While synthetic data (RLAIF, self-play) reduces the volume of human annotation needed, humans remain essential for: designing adversarial scenarios that expose unknown failure modes, verifying that evaluation criteria are correct, catching biases that AI judges inherit, and providing the creative adversarial thinking that models cannot replicate against themselves.",
    section: "Industry",
  },
  {
    question:
      "What is the main problem with static benchmarks like MMLU?",
    options: [
      "They're too expensive",
      "They saturate (models score 90%+) and may be contaminated by training data, masking true capabilities",
      "They take too long to run",
      "They only work for English",
    ],
    correct: 1,
    explanation:
      "Static benchmarks suffer from two critical issues: saturation (frontier models score so high that they stop discriminating between models) and contamination (benchmark data may appear in training sets, inflating scores). This is why adversarial, dynamically generated evaluations are increasingly important.",
    section: "Evaluation",
  },
  {
    question:
      "A model uses Q1 actual values in cells labeled 'Q2 Projected.' Which failure pattern is this?",
    options: [
      "Fabricated details",
      "Temporal confusion: mixing up time periods",
      "Format deviation",
      "Scope creep",
    ],
    correct: 1,
    explanation:
      "Temporal confusion occurs when the model mixes up time periods, applying data from one quarter/year/period to another. The output looks properly formatted with real numbers, making this hard to catch without systematic verification that checks whether the right values appear in the right temporal context.",
    section: "Failures",
  },
  {
    question:
      "What is the KL divergence penalty in RLHF, and why is it necessary?",
    options: [
      "A financial penalty for using too much compute",
      "A constraint that prevents the model from deviating too far from its SFT baseline, preventing reward hacking",
      "A metric for measuring hallucination rates",
      "A loss function for training the reward model",
    ],
    correct: 1,
    explanation:
      "The KL divergence penalty measures how far the policy has drifted from the reference (SFT) model and penalizes excessive drift. Without it, the model would collapse into a narrow distribution of high-reward outputs (reward hacking), losing general capability and diversity. The KL coefficient controls the trade-off between alignment improvement and capability preservation.",
    section: "Alignment",
  },
  {
    question:
      "Why is 'confident incorrectness' one of the most dangerous failure modes?",
    options: [
      "It crashes the model",
      "It's designed to evade casual review: wrong information presented with no hedging or uncertainty",
      "It uses too much compute",
      "It only affects safety-critical applications",
    ],
    correct: 1,
    explanation:
      "Confident incorrectness is dangerous because RLHF can inadvertently reward confident-sounding responses. The model presents wrong information assertively, with specific details and no hedging. Without systematic verification against source material, these errors look identical to correct answers, making them the hardest failure mode to catch through manual review.",
    section: "Failures",
  },
  // 5 new tool-related questions
  {
    question: "Why does the Model Arena use blind voting?",
    options: [
      "To make the interface simpler and reduce visual clutter",
      "To reduce bias from model reputation, matching how real RLHF preference data collection works",
      "Because model names are proprietary and cannot be displayed",
      "To prevent users from always choosing the same model",
    ],
    correct: 1,
    explanation:
      "Blind voting removes knowledge of which model produced each response, preventing reputation bias from influencing judgments. This mirrors real RLHF preference data collection, where annotators evaluate response quality without knowing the source model. It produces more honest quality assessments based on actual output merit.",
    section: "Tools",
  },
  {
    question:
      "What is the primary purpose of an evaluation rubric in RLHF?",
    options: [
      "To rank models on a public leaderboard",
      "To provide atomic, independently verifiable criteria for scoring model outputs consistently",
      "To generate training data for the reward model automatically",
      "To measure how fast a model generates tokens",
    ],
    correct: 1,
    explanation:
      "An evaluation rubric breaks scoring into atomic criteria, each testing exactly one thing. This enables consistent, reproducible scoring across different evaluators and model versions. Without atomic criteria, evaluation devolves into subjective impressions that cannot diagnose specific strengths and weaknesses.",
    section: "Tools",
  },
  {
    question:
      "In the Failure Detective, why is 'confident incorrectness' particularly dangerous?",
    options: [
      "It causes the model to crash or produce empty outputs",
      "It passes casual review because wrong information is presented with full confidence and no hedging",
      "It is only found in smaller, less capable models",
      "It always involves numerical errors that are easy to spot",
    ],
    correct: 1,
    explanation:
      "Confident incorrectness evades detection because the model presents wrong information assertively with specific details and no uncertainty markers. A reviewer skimming the output sees a fluent, well-structured response that reads as authoritative. Only systematic verification against source material reveals the errors.",
    section: "Tools",
  },
  {
    question:
      "What does the Alignment Explorer demonstrate about comparing different models?",
    options: [
      "That all models from the same provider produce identical outputs",
      "That model differences come from many factors beyond alignment method, including architecture, training data, and scale",
      "That newer models are always better than older ones",
      "That open-source models cannot compete with proprietary ones",
    ],
    correct: 1,
    explanation:
      "Comparing models side by side reveals that output quality depends on architecture decisions, training data composition, scale, fine-tuning approach, and alignment method combined. Isolating the effect of any single factor is difficult because these variables interact. The explorer helps build intuition about these complex interactions.",
    section: "Tools",
  },
  {
    question:
      "Why is blind voting important when collecting preference data?",
    options: [
      "It speeds up the annotation process by hiding unnecessary information",
      "It prevents annotators from being influenced by which model produced each response, yielding more honest quality judgments",
      "It is required by data protection regulations in the EU",
      "It reduces the cost of running inference on multiple models",
    ],
    correct: 1,
    explanation:
      "When annotators know which model produced a response, they may favor outputs from models with stronger reputations regardless of actual quality. Blind voting eliminates this bias, ensuring preference labels reflect genuine quality differences. This produces cleaner training signal for reward models and alignment algorithms.",
    section: "Tools",
  },
];
