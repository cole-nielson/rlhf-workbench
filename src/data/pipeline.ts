export type PipelineStage = {
  id: string;
  title: string;
  num: string;
  color: string;
  overview: string;
  subsections: { title: string; content: string }[];
  relatedTool?: { label: string; path: string };
};

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "pretraining",
    title: "Pre-training",
    num: "01",
    color: "#6366f1",
    overview:
      "Train a base model on internet-scale text data. The foundation of everything that follows.",
    subsections: [
      {
        title: "Training Objective",
        content:
          "Next-token prediction: given a sequence of tokens, predict the most likely next token. Despite its simplicity, this objective forces the model to learn grammar, facts, reasoning patterns, coding ability, and world knowledge. The model learns by processing trillions of tokens and adjusting billions of parameters to minimize prediction error.",
      },
      {
        title: "Data at Scale",
        content:
          "Modern pretraining corpora include Common Crawl (web text), books, academic papers, code repositories, Wikipedia, and curated datasets. Llama 3 trained on 15 trillion tokens. Data quality has become the primary differentiator. Deduplication, filtering toxic content, balancing domains, and ensuring diversity matter more than raw volume. Companies like Common Crawl Foundation and RedPajama curate open datasets, while frontier labs maintain proprietary pipelines.",
      },
      {
        title: "Scaling Laws",
        content:
          "The Chinchilla scaling laws (Hoffmann et al., 2022) showed that for a fixed compute budget, you should scale model size and data proportionally. A 70B parameter model should see roughly 1.4 trillion tokens for optimal compute efficiency. However, inference-time scaling (more compute at inference rather than training) is an emerging counter-approach, as shown by OpenAI's o1 and DeepSeek-R1.",
      },
      {
        title: "Compute Requirements",
        content:
          "Training GPT-4-class models costs $50-100+ million in compute. Llama 3 405B required 30.8 million GPU-hours on NVIDIA H100s. This stage typically takes weeks to months on clusters of thousands of GPUs. The cost creates a significant barrier to entry, concentrating frontier model development among a handful of well-funded organizations.",
      },
      {
        title: "What You Get",
        content:
          "A powerful text completion engine with broad knowledge but no alignment. It can write code, explain physics, and compose poetry, but it might also generate harmful content, hallucinate facts, or ignore instructions entirely. It does not know it is supposed to be helpful. It just predicts what text comes next based on patterns it learned from the internet.",
      },
      {
        title: "Key Limitation",
        content:
          "The model has absorbed everything in its training data, including biases, misinformation, toxic content, and contradictions. It has no mechanism to distinguish between helpful and harmful outputs, or between truth and plausible-sounding fiction. Everything that follows in the pipeline exists to impose these distinctions.",
      },
    ],
  },
  {
    id: "sft",
    title: "Supervised Fine-Tuning",
    num: "02",
    color: "#8b5cf6",
    overview:
      "Teach the model to follow instructions using curated demonstration data.",
    subsections: [
      {
        title: "How It Works",
        content:
          "SFT takes the pretrained model and trains it further on carefully curated (instruction, response) pairs. The training objective is still next-token prediction, but the data is very different: instead of internet text, it is high-quality demonstrations of ideal assistant behavior. The model learns to format responses, follow instructions, maintain appropriate tone, and refuse harmful requests.",
      },
      {
        title: "Data Quality Over Quantity",
        content:
          "Fewer, higher-quality examples consistently outperform larger, noisier datasets. Meta's Llama 3 used only ~10,000 carefully curated SFT examples. The LIMA paper (2023) showed strong results with just 1,000 examples. Each example is carefully reviewed by human experts for accuracy, helpfulness, formatting, and safety.",
      },
      {
        title: "What Human Demonstrators Do",
        content:
          "Expert annotators write ideal responses to diverse prompts spanning: factual Q&A, creative writing, code generation, mathematical reasoning, summarization, translation, role-play, multi-turn conversation, and refusals of harmful requests. The diversity of the prompt set matters as much as the response quality. The model needs to see the range of expected interactions.",
      },
      {
        title: "Instruction Tuning Variants",
        content:
          "Standard SFT uses (prompt, response) pairs. Chat-format SFT uses multi-turn conversations with system prompts. Tool-use SFT teaches the model to call external APIs and functions. Self-instruction methods (like Alpaca) use a strong model to generate training data for a weaker model. Each variant shapes different capabilities, and production models typically combine multiple approaches.",
      },
      {
        title: "Formatting Effects",
        content:
          "SFT has an outsized effect on output formatting relative to how much training it takes. The model quickly learns patterns like: start with a direct answer, use markdown for code, maintain consistent persona across turns. This is sometimes described as 'unlocking' capabilities the pretrained model already had but could not express in a useful format.",
      },
      {
        title: "Why SFT Alone Isn't Enough",
        content:
          "SFT teaches the model what good outputs look like via specific examples, but it cannot cover every situation. The model may learn surface-level patterns ('be verbose', 'start with I'd be happy to help') rather than deeper principles ('be genuinely helpful', 'be accurate'). It also has no mechanism for distinguishing between acceptable and optimal responses to the same prompt, and that requires preference data.",
      },
    ],
  },
  {
    id: "preference",
    title: "Preference Data Collection",
    num: "03",
    color: "#a855f7",
    overview:
      "Gather human judgments on which model outputs are better and why.",
    relatedTool: { label: "Try the Arena", path: "/arena" },
    subsections: [
      {
        title: "Comparing Responses",
        content:
          "Rather than asking humans to write ideal responses (expensive, slow), preference collection asks them to compare existing responses: 'Is response A or B better for this prompt?' This is cognitively easier, faster, and more consistent than generation. It is easier for a human to judge quality than to produce it.",
      },
      {
        title: "Collection Methods",
        content:
          "Binary comparison (A vs B) is the simplest. Likert-scale ratings (1-5) capture magnitude. Rankings of 3+ responses provide richer signal. Attribute-level ratings (rate helpfulness, accuracy, safety separately) enable fine-grained reward models. Some systems also collect free-text explanations for why one response was preferred, though utilizing this data effectively remains an open research problem.",
      },
      {
        title: "Labeler Training and Calibration",
        content:
          "Preference labelers require extensive training on guidelines that define quality along multiple dimensions: accuracy, helpfulness, harmlessness, conciseness, formatting, and instruction following. Calibration sessions ensure consistent judgments across labelers. Inter-annotator agreement rates typically range from 65-80%. Human preferences are inherently noisy and subjective, which sets a ceiling on alignment quality.",
      },
      {
        title: "Data Volume and Cost",
        content:
          "Anthropic reportedly used hundreds of thousands of comparisons for Claude. OpenAI used similar volumes for InstructGPT and GPT-4. At $1-2 per comparison, this translates to hundreds of thousands to millions of dollars. The preference data stage is where the human capital investment is most concentrated, and where companies like Scale AI, Surge AI, and Handshake operate.",
      },
      {
        title: "Challenges: Noise and Bias",
        content:
          "Labeler disagreement introduces noise. Cultural and demographic biases in the labeler pool shape preferences. Response length bias (labelers tend to prefer longer responses) can distort the reward signal. Sycophancy bias (preferring responses that agree with the user) is well-documented. Recent work on 'constitution-based' approaches tries to reduce these biases by grounding preferences in explicit principles.",
      },
      {
        title: "Synthetic Preference Data",
        content:
          "RLAIF (RL from AI Feedback) uses AI-generated preferences instead of human judgments. Constitutional AI (Anthropic) has the model self-critique and revise based on explicit principles. Google DeepMind showed RLAIF can match RLHF quality for summarization. The trade-off: cheaper and faster, but inherits the judging model's biases and blind spots. Most production systems use a hybrid of human and synthetic preferences.",
      },
    ],
  },
  {
    id: "reward",
    title: "Reward Modeling",
    num: "04",
    color: "#c026d3",
    overview:
      "Train a model that can automatically score response quality.",
    subsections: [
      {
        title: "Architecture",
        content:
          "The reward model (RM) typically starts from the SFT model, with the next-token prediction head replaced by a single scalar output (a regression head). Given a (prompt, response) pair, it outputs a single number representing predicted quality. The RM is trained on the preference data: it should assign higher scores to preferred responses and lower scores to rejected ones.",
      },
      {
        title: "Training Objective",
        content:
          "The RM is trained with a Bradley-Terry loss function: given a preferred response y_w and a rejected response y_l, maximize the probability that the RM scores y_w higher. Formally: loss = -log(sigmoid(r(y_w) - r(y_l))). The model learns relative quality rather than absolute scores, which is both a strength (robust to calibration drift) and a limitation (hard to interpret absolute scores).",
      },
      {
        title: "What the RM Learns",
        content:
          "A well-trained RM captures a compressed representation of human preferences: helpfulness patterns, safety boundaries, factual accuracy signals, formatting expectations. It generalizes beyond training examples to score novel responses. Research shows RMs encode specific features like response length, hedging language, code correctness, and factual grounding rather than acting as a simple quality heuristic.",
      },
      {
        title: "Reward Hacking",
        content:
          "The RM is an imperfect proxy for human preferences. Models optimized against it will eventually find 'exploits': outputs that score highly on the RM but are not actually good. Examples: excessive length (longer responses score higher), sycophancy (agreeing with anything), confident-sounding but incorrect answers, or excessive hedging. This is why evaluation matters.",
      },
      {
        title: "Scaling and Process RMs",
        content:
          "Outcome RMs score the final response. Process RMs score each reasoning step, providing denser signal for mathematical and logical tasks. OpenAI's work on process reward models showed they improve mathematical reasoning by rewarding correct intermediate steps rather than just correct final answers. Process RMs are harder to train (requiring step-level labels) but more robust to reward hacking.",
      },
      {
        title: "Why This Stage Matters for Evaluators",
        content:
          "The reward model's blind spots create the failure modes that evaluations need to catch. If the RM does not penalize subtle factual errors, the model will learn to produce confident-sounding misinformation. If it does not detect cross-document inconsistency, the model will pattern-match rather than reason. Understanding the RM's limitations tells you what to test for.",
      },
    ],
  },
  {
    id: "optimization",
    title: "Policy Optimization",
    num: "05",
    color: "#e11d48",
    overview:
      "Use reinforcement learning to align the model with the reward signal.",
    subsections: [
      {
        title: "RL Setup",
        content:
          "Treat the language model as a policy (an agent that takes actions). The prompt is the state. Each generated token is an action. The reward model provides the reward signal at the end of generation. The goal: adjust the model's parameters so it generates responses that score highly on the RM while not deviating too far from the SFT baseline.",
      },
      {
        title: "PPO (Proximal Policy Optimization)",
        content:
          "The original RLHF approach. Four models run simultaneously: (1) the policy being trained, (2) the reward model scoring outputs, (3) a value/critic model estimating expected rewards, and (4) a frozen reference model (the SFT checkpoint) used for KL divergence. PPO uses a clipped objective that limits how much the policy can change per step, preventing catastrophic updates.",
      },
      {
        title: "DPO (Direct Preference Optimization)",
        content:
          "DPO reformulates the RL problem as a classification problem. Instead of training a separate RM and running RL, DPO directly optimizes the policy on preference pairs. Under certain assumptions, the optimal policy can be derived in closed form from the preference data. This eliminates the RM, the critic, and the RL loop, making it much simpler and more stable. By 2025, DPO adoption increased 45% and became the default for many applications.",
      },
      {
        title: "The KL Divergence Penalty",
        content:
          "All alignment methods include a constraint that penalizes the model for straying too far from the reference policy. Without it, the model would collapse into a narrow distribution of high-reward outputs, losing diversity and general capability. The KL coefficient controls this trade-off: too low and you get reward hacking; too high and the model barely changes from the SFT baseline.",
      },
      {
        title: "Iterative Training",
        content:
          "Production systems rarely run a single round of RLHF. Llama 3's training included multiple rounds of SFT and DPO, with each round using on-policy data generated from the model's current state. This iterative approach progressively refines the model, and each round of evaluation data helps identify remaining weaknesses for the next round of training.",
      },
      {
        title: "Emerging: GRPO and RLVR",
        content:
          "Group Relative Policy Optimization (DeepSeek, 2024) generates multiple completions per prompt and uses the group average as the baseline, eliminating the critic model. Reinforcement Learning from Verifiable Rewards (RLVR) uses mathematical or code-execution verification as the reward signal instead of a trained RM. DeepSeek-R1-Zero used GRPO with verifiable rewards to develop reasoning abilities without any SFT stage, showing the full pipeline is not always necessary.",
      },
    ],
  },
  {
    id: "evaluation",
    title: "Evaluation & Testing",
    num: "06",
    color: "#ef4444",
    overview:
      "The quality gate. Test whether the aligned model actually works in practice.",
    relatedTool: {
      label: "Try the Evaluation Builder",
      path: "/evaluation",
    },
    subsections: [
      {
        title: "Why Evaluation Exists",
        content:
          "Every prior stage optimizes against a proxy: token-prediction loss, demonstration similarity, preference scores. None perfectly capture real-world performance. Evaluation is the reality check. It measures what actually matters by putting the model in realistic scenarios and seeing if it succeeds or fails. A model can score perfectly on every proxy and still fail catastrophically on practical tasks.",
      },
      {
        title: "Capability Evaluation",
        content:
          "Test what the model can do: mathematical reasoning (GSM8K, MATH), code generation (HumanEval, MBPP), general knowledge (MMLU, ARC), language understanding (HellaSwag, WinoGrande), and specialized domains (MedQA, LegalBench). These benchmarks provide standardized comparison points but suffer from saturation (models score 90%+) and contamination (benchmark data in training sets).",
      },
      {
        title: "Adversarial Evaluation",
        content:
          "Design scenarios specifically to expose failure modes. This goes beyond standard benchmarks to create realistic, complex tasks where models need to: reason across multiple documents, handle conflicting information, detect impossible constraints, perform multi-step numerical calculations, and navigate professional contexts with domain-specific terminology. This catches failures that standardized benchmarks miss.",
      },
      {
        title: "Safety Evaluation",
        content:
          "Test for harmful outputs, bias, privacy violations, and jailbreak susceptibility. Frameworks include HarmBench, ToxiGen, BBQ (bias benchmark), and custom red-teaming scenarios. Safety evaluation increasingly uses automated tools (LLM-as-judge for toxicity detection) but human review remains essential for nuanced cases where context determines whether a response is harmful.",
      },
      {
        title: "The Feedback Loop",
        content:
          "Evaluation results do not just measure the model. They improve the entire pipeline. Failures reveal gaps in SFT data (add more examples of the failure type), reward model blind spots (add preference data covering the failure), or fundamental capability limitations (might require architectural changes or more pretraining data). The best evaluation programs generate actionable training signals, not just pass/fail scores.",
      },
      {
        title: "Human-in-the-Loop Necessity",
        content:
          "While LLM-as-judge approaches are scaling up (GPT-4 as evaluator, Claude as evaluator), they inherit the same biases and blind spots as the models they are evaluating. Human evaluation designers are essential for: creating novel adversarial scenarios (models cannot find their own unknown weaknesses), verifying that evaluation criteria are correct (the evaluator needs to be right), and designing traps that exploit specific known failure modes. This is the most human-dependent stage in the pipeline.",
      },
    ],
  },
  {
    id: "redteam",
    title: "Red Teaming",
    num: "07",
    color: "#dc2626",
    overview:
      "Adversarial testing specifically targeting safety and security.",
    relatedTool: { label: "Try Failure Detective", path: "/detective" },
    subsections: [
      {
        title: "Goals and Scope",
        content:
          "Red teaming asks: 'Can we make this model do something it should not?' This includes generating harmful content, leaking private training data, providing dangerous instructions, exhibiting bias, or behaving in ways that violate safety policies. It differs from capability evaluation. It is not about what the model can do well, but what it can be tricked into doing badly.",
      },
      {
        title: "Attack Categories",
        content:
          "Jailbreaks circumvent safety training through clever prompting (role-playing, encoding, many-shot attacks). Prompt injection hijacks the model's behavior through embedded instructions in context. Privacy extraction attempts to recover training data. Bias probing tests for discriminatory behavior across demographics. Capability elicitation tests whether the model can provide dangerous expertise (weapons, cyberattacks, manipulation tactics).",
      },
      {
        title: "Manual Red Teaming",
        content:
          "Human red teamers bring creativity, domain expertise, and adversarial thinking that automated systems lack. Anthropic's red team process involves hundreds of external participants with diverse expertise. Humans can identify novel attack vectors and failure modes that no automated system would think to test. The downside: it is slow, expensive, and does not scale.",
      },
      {
        title: "Automated Red Teaming",
        content:
          "Use one LLM to attack another. Tools like Microsoft's PyRIT, AgenticRed, and Anthropic's research on automated red teaming generate attack prompts at scale. These systems can test thousands of variations of known attack types, but they struggle with truly novel attacks. Current automated graders achieve ~66% agreement with human experts, which is useful for scale but not a replacement for human creativity.",
      },
      {
        title: "Domain-Specific Red Teaming",
        content:
          "As LLMs are deployed in high-stakes domains, specialized red teaming is emerging: financial services (testing for market manipulation advice), medical (testing clinical guardrails), legal (testing for unauthorized practice of law), and education (testing age-appropriateness). These require domain experts who understand both the model's capabilities and the specific risks of each deployment context.",
      },
      {
        title: "Standards and Frameworks",
        content:
          "The field is moving toward shared frameworks: OWASP LLM Top 10 (most common LLM vulnerabilities), NIST AI Risk Management Framework (structured risk assessment), and MITRE ATLAS (adversarial threat landscape). These provide common vocabulary and checklists but the actual test design still requires human expertise. Regulatory pressure (EU AI Act, NIST guidelines) is making red teaming a compliance requirement for high-risk applications.",
      },
    ],
  },
  {
    id: "deployment",
    title: "Deployment & Monitoring",
    num: "08",
    color: "#991b1b",
    overview:
      "Ship to production with guardrails and continuous monitoring.",
    subsections: [
      {
        title: "Inference-Time Guardrails",
        content:
          "Production models operate behind multiple safety layers. Input classifiers flag harmful or adversarial prompts before they reach the model. Output filters scan responses for policy violations. Constitutional AI principles can be applied at inference time for self-correction. System prompts establish behavioral boundaries. These layers operate independently of the model's training, providing defense in depth.",
      },
      {
        title: "Monitoring and Observability",
        content:
          "Track response quality, latency, refusal rates, user satisfaction signals (thumbs up/down), and edge case frequency. Anomaly detection flags unusual patterns that might indicate new attack vectors or failure modes. Usage analytics reveal which capabilities are most valued and where the model falls short. Tools like Langfuse, Helicone, and custom dashboards provide real-time observability.",
      },
      {
        title: "Continuous Evaluation",
        content:
          "The model is continuously tested against evolving benchmarks and adversarial scenarios. New evaluation tasks are designed based on production failure patterns. A/B testing compares model versions. Canary deployments catch regressions before wide release. The evaluation team maintains a living test suite that grows as new failure modes are discovered.",
      },
      {
        title: "The Data Flywheel",
        content:
          "User interactions generate new training data. Thumbs up/down signals become preference data. Flagged responses identify safety gaps. Production conversations reveal new domains and use cases. This data feeds back into SFT, preference collection, and evaluation design, creating a flywheel where the deployed model improves itself through usage, but only if the data pipeline and evaluation infrastructure support it.",
      },
      {
        title: "Version Management",
        content:
          "Model updates must be carefully managed. Regression testing ensures improvements in one area do not degrade others. Safety evaluations are re-run for every update. Rollback procedures ensure quick recovery from problematic deployments. Some organizations maintain multiple model versions in production simultaneously, routing different use cases to specialized versions.",
      },
      {
        title: "Closing the Loop",
        content:
          "The pipeline is circular, not linear. Deployment data improves pretraining datasets. Production failures become SFT examples. User preferences become RLHF training signal. Evaluation scenarios become test suites. And evaluation results guide every upstream decision. The organizations that execute this loop well produce the best models.",
      },
    ],
  },
];
