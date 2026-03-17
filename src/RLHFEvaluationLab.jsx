import { useState, useEffect } from "react";
import {
  BookOpen, Layers, AlertTriangle, Target, Building2, Brain,
  ChevronRight, ChevronDown, Check, X, ArrowRight, ArrowLeft,
  Zap, Shield, Eye, GitBranch, BarChart3, Users, Lightbulb,
  FileText, Code, Database, Search, Lock, Cpu, Globe, Award,
  TrendingUp, DollarSign, Briefcase, GraduationCap, RefreshCw,
  CheckCircle2, XCircle, HelpCircle, Star, Sparkles, Activity
} from "lucide-react";

// ─────────────────────────────────────────────
// SECTION DATA
// ─────────────────────────────────────────────

const SECTIONS = [
  { id: "pipeline", label: "Pipeline Deep Dive", icon: Layers, color: "#818cf8" },
  { id: "alignment", label: "Alignment Methods", icon: GitBranch, color: "#a78bfa" },
  { id: "failures", label: "Failure Taxonomy", icon: AlertTriangle, color: "#f87171" },
  { id: "evaldesign", label: "Evaluation Design", icon: Target, color: "#34d399" },
  { id: "industry", label: "Industry Landscape", icon: Building2, color: "#fbbf24" },
  { id: "quiz", label: "Knowledge Check", icon: GraduationCap, color: "#60a5fa" },
];

// ─────────────────────────────────────────────
// PIPELINE DATA
// ─────────────────────────────────────────────

const PIPELINE_STAGES = [
  {
    id: "pretraining",
    title: "Pre-training",
    num: "01",
    color: "#6366f1",
    overview: "Train a base model on internet-scale text data. The foundation of everything that follows.",
    subsections: [
      {
        title: "Training Objective",
        content: "Next-token prediction: given a sequence of tokens, predict the most likely next token. Despite its simplicity, this objective forces the model to learn grammar, facts, reasoning patterns, coding ability, and world knowledge. The model learns by processing trillions of tokens and adjusting billions of parameters to minimize prediction error.",
      },
      {
        title: "Data at Scale",
        content: "Modern pretraining corpora include Common Crawl (web text), books, academic papers, code repositories, Wikipedia, and curated datasets. Llama 3 trained on 15 trillion tokens. Data quality has become the primary differentiator. Deduplication, filtering toxic content, balancing domains, and ensuring diversity matter more than raw volume. Companies like Common Crawl Foundation and RedPajama curate open datasets, while frontier labs maintain proprietary pipelines.",
      },
      {
        title: "Scaling Laws",
        content: "The Chinchilla scaling laws (Hoffmann et al., 2022) showed that for a fixed compute budget, you should scale model size and data proportionally. A 70B parameter model should see roughly 1.4 trillion tokens for optimal compute efficiency. However, inference-time scaling (more compute at inference rather than training) is an emerging counter-approach, as shown by OpenAI's o1 and DeepSeek-R1.",
      },
      {
        title: "Compute Requirements",
        content: "Training GPT-4-class models costs $50-100+ million in compute. Llama 3 405B required 30.8 million GPU-hours on NVIDIA H100s. This stage typically takes weeks to months on clusters of thousands of GPUs. The cost creates a significant barrier to entry, concentrating frontier model development among a handful of well-funded organizations.",
      },
      {
        title: "What You Get",
        content: "A powerful text completion engine with broad knowledge but no alignment. It can write code, explain physics, and compose poetry, but it might also generate harmful content, hallucinate facts, or ignore instructions entirely. It doesn't know it's supposed to be helpful. It just predicts what text comes next based on patterns it learned from the internet.",
      },
      {
        title: "Key Limitation",
        content: "The model has absorbed everything in its training data, including biases, misinformation, toxic content, and contradictions. It has no mechanism to distinguish between helpful and harmful outputs, or between truth and plausible-sounding fiction. Everything that follows in the pipeline exists to impose these distinctions.",
      },
    ],
  },
  {
    id: "sft",
    title: "Supervised Fine-Tuning",
    num: "02",
    color: "#8b5cf6",
    overview: "Teach the model to follow instructions using curated demonstration data.",
    subsections: [
      {
        title: "How It Works",
        content: "SFT takes the pretrained model and trains it further on carefully curated (instruction, response) pairs. The training objective is still next-token prediction, but the data is very different: instead of internet text, it's high-quality demonstrations of ideal assistant behavior. The model learns to format responses, follow instructions, maintain appropriate tone, and refuse harmful requests.",
      },
      {
        title: "Data Quality Over Quantity",
        content: "Fewer, higher-quality examples consistently outperform larger, noisier datasets. Meta's Llama 3 used only ~10,000 carefully curated SFT examples. The LIMA paper (2023) showed strong results with just 1,000 examples. Each example is carefully reviewed by human experts for accuracy, helpfulness, formatting, and safety.",
      },
      {
        title: "What Human Demonstrators Do",
        content: "Expert annotators write ideal responses to diverse prompts spanning: factual Q&A, creative writing, code generation, mathematical reasoning, summarization, translation, role-play, multi-turn conversation, and refusals of harmful requests. The diversity of the prompt set matters as much as the response quality. The model needs to see the range of expected interactions.",
      },
      {
        title: "Instruction Tuning Variants",
        content: "Standard SFT uses (prompt, response) pairs. Chat-format SFT uses multi-turn conversations with system prompts. Tool-use SFT teaches the model to call external APIs and functions. Self-instruction methods (like Alpaca) use a strong model to generate training data for a weaker model. Each variant shapes different capabilities, and production models typically combine multiple approaches.",
      },
      {
        title: "Formatting Effects",
        content: "SFT has an outsized effect on output formatting relative to how much training it takes. The model quickly learns patterns like: start with a direct answer, use markdown for code, maintain consistent persona across turns. This is sometimes described as 'unlocking' capabilities the pretrained model already had but couldn't express in a useful format.",
      },
      {
        title: "Why SFT Alone Isn't Enough",
        content: "SFT teaches the model what good outputs look like via specific examples, but it can't cover every situation. The model may learn surface-level patterns ('be verbose', 'start with I'd be happy to help') rather than deeper principles ('be genuinely helpful', 'be accurate'). It also has no mechanism for distinguishing between acceptable and optimal responses to the same prompt, and that requires preference data.",
      },
    ],
  },
  {
    id: "preference",
    title: "Preference Data Collection",
    num: "03",
    color: "#a855f7",
    overview: "Gather human judgments on which model outputs are better and why.",
    subsections: [
      {
        title: "Comparing Responses",
        content: "Rather than asking humans to write ideal responses (expensive, slow), preference collection asks them to compare existing responses: 'Is response A or B better for this prompt?' This is cognitively easier, faster, and more consistent than generation. It's easier for a human to judge quality than to produce it.",
      },
      {
        title: "Collection Methods",
        content: "Binary comparison (A vs B) is the simplest. Likert-scale ratings (1-5) capture magnitude. Rankings of 3+ responses provide richer signal. Attribute-level ratings (rate helpfulness, accuracy, safety separately) enable fine-grained reward models. Some systems also collect free-text explanations for why one response was preferred, though utilizing this data effectively remains an open research problem.",
      },
      {
        title: "Labeler Training and Calibration",
        content: "Preference labelers require extensive training on guidelines that define quality along multiple dimensions: accuracy, helpfulness, harmlessness, conciseness, formatting, and instruction following. Calibration sessions ensure consistent judgments across labelers. Inter-annotator agreement rates typically range from 65-80%. Human preferences are inherently noisy and subjective, which sets a ceiling on alignment quality.",
      },
      {
        title: "Data Volume and Cost",
        content: "Anthropic reportedly used hundreds of thousands of comparisons for Claude. OpenAI used similar volumes for InstructGPT and GPT-4. At $1-2 per comparison, this translates to hundreds of thousands to millions of dollars. The preference data stage is where the human capital investment is most concentrated, and where companies like Scale AI, Surge AI, and Handshake operate.",
      },
      {
        title: "Challenges: Noise and Bias",
        content: "Labeler disagreement introduces noise. Cultural and demographic biases in the labeler pool shape preferences. Response length bias (labelers tend to prefer longer responses) can distort the reward signal. Sycophancy bias (preferring responses that agree with the user) is well-documented. Recent work on 'constitution-based' approaches tries to reduce these biases by grounding preferences in explicit principles.",
      },
      {
        title: "Synthetic Preference Data",
        content: "RLAIF (RL from AI Feedback) uses AI-generated preferences instead of human judgments. Constitutional AI (Anthropic) has the model self-critique and revise based on explicit principles. Google DeepMind showed RLAIF can match RLHF quality for summarization. The trade-off: cheaper and faster, but inherits the judging model's biases and blind spots. Most production systems use a hybrid of human and synthetic preferences.",
      },
    ],
  },
  {
    id: "reward",
    title: "Reward Modeling",
    num: "04",
    color: "#c026d3",
    overview: "Train a model that can automatically score response quality.",
    subsections: [
      {
        title: "Architecture",
        content: "The reward model (RM) typically starts from the SFT model, with the next-token prediction head replaced by a single scalar output (a regression head). Given a (prompt, response) pair, it outputs a single number representing predicted quality. The RM is trained on the preference data: it should assign higher scores to preferred responses and lower scores to rejected ones.",
      },
      {
        title: "Training Objective",
        content: "The RM is trained with a Bradley-Terry loss function: given a preferred response y_w and a rejected response y_l, maximize the probability that the RM scores y_w higher. Formally: loss = -log(sigmoid(r(y_w) - r(y_l))). The model learns relative quality rather than absolute scores, which is both a strength (robust to calibration drift) and a limitation (hard to interpret absolute scores).",
      },
      {
        title: "What the RM Learns",
        content: "A well-trained RM captures a compressed representation of human preferences: helpfulness patterns, safety boundaries, factual accuracy signals, formatting expectations. It generalizes beyond training examples to score novel responses. Research shows RMs encode specific features like response length, hedging language, code correctness, and factual grounding rather than acting as a simple quality heuristic.",
      },
      {
        title: "Reward Hacking",
        content: "The RM is an imperfect proxy for human preferences. Models optimized against it will eventually find 'exploits': outputs that score highly on the RM but aren't actually good. Examples: excessive length (longer responses score higher), sycophancy (agreeing with anything), confident-sounding but incorrect answers, or excessive hedging. This is why evaluation matters.",
      },
      {
        title: "Scaling and Process RMs",
        content: "Outcome RMs score the final response. Process RMs score each reasoning step, providing denser signal for mathematical and logical tasks. OpenAI's work on process reward models showed they improve mathematical reasoning by rewarding correct intermediate steps rather than just correct final answers. Process RMs are harder to train (requiring step-level labels) but more robust to reward hacking.",
      },
      {
        title: "Why This Stage Matters for Evaluators",
        content: "The reward model's blind spots create the failure modes that evaluations need to catch. If the RM doesn't penalize subtle factual errors, the model will learn to produce confident-sounding misinformation. If it doesn't detect cross-document inconsistency, the model will pattern-match rather than reason. Understanding the RM's limitations tells you what to test for.",
      },
    ],
  },
  {
    id: "optimization",
    title: "Policy Optimization",
    num: "05",
    color: "#e11d48",
    overview: "Use reinforcement learning to align the model with the reward signal.",
    subsections: [
      {
        title: "RL Setup",
        content: "Treat the language model as a policy (an agent that takes actions). The prompt is the state. Each generated token is an action. The reward model provides the reward signal at the end of generation. The goal: adjust the model's parameters so it generates responses that score highly on the RM while not deviating too far from the SFT baseline.",
      },
      {
        title: "PPO (Proximal Policy Optimization)",
        content: "The original RLHF approach. Four models run simultaneously: (1) the policy being trained, (2) the reward model scoring outputs, (3) a value/critic model estimating expected rewards, and (4) a frozen reference model (the SFT checkpoint) used for KL divergence. PPO uses a clipped objective that limits how much the policy can change per step, preventing catastrophic updates.",
      },
      {
        title: "DPO (Direct Preference Optimization)",
        content: "DPO reformulates the RL problem as a classification problem. Instead of training a separate RM and running RL, DPO directly optimizes the policy on preference pairs. Under certain assumptions, the optimal policy can be derived in closed form from the preference data. This eliminates the RM, the critic, and the RL loop, which makes it much simpler and more stable. By 2025, DPO adoption increased 45% and became the default for many applications.",
      },
      {
        title: "The KL Divergence Penalty",
        content: "All alignment methods include a constraint that penalizes the model for straying too far from the reference policy. Without it, the model would collapse into a narrow distribution of high-reward outputs, losing diversity and general capability. The KL coefficient controls this trade-off: too low and you get reward hacking; too high and the model barely changes from the SFT baseline.",
      },
      {
        title: "Iterative Training",
        content: "Production systems rarely run a single round of RLHF. Llama 3's training included multiple rounds of SFT and DPO, with each round using on-policy data generated from the model's current state. This iterative approach progressively refines the model, and each round of evaluation data helps identify remaining weaknesses for the next round of training.",
      },
      {
        title: "Emerging: GRPO and RLVR",
        content: "Group Relative Policy Optimization (DeepSeek, 2024) generates multiple completions per prompt and uses the group average as the baseline, eliminating the critic model. Reinforcement Learning from Verifiable Rewards (RLVR) uses mathematical or code-execution verification as the reward signal instead of a trained RM. DeepSeek-R1-Zero used GRPO with verifiable rewards to develop reasoning abilities without any SFT stage, which showed the full pipeline isn't always necessary.",
      },
    ],
  },
  {
    id: "evaluation",
    title: "Evaluation & Testing",
    num: "06",
    color: "#ef4444",
    overview: "The quality gate. Test whether the aligned model actually works in practice.",
    subsections: [
      {
        title: "Why Evaluation Exists",
        content: "Every prior stage optimizes against a proxy: token-prediction loss, demonstration similarity, preference scores. None perfectly capture real-world performance. Evaluation is the reality check. It measures what actually matters by putting the model in realistic scenarios and seeing if it succeeds or fails. A model can score perfectly on every proxy and still fail catastrophically on practical tasks.",
      },
      {
        title: "Capability Evaluation",
        content: "Test what the model can do: mathematical reasoning (GSM8K, MATH), code generation (HumanEval, MBPP), general knowledge (MMLU, ARC), language understanding (HellaSwag, WinoGrande), and specialized domains (MedQA, LegalBench). These benchmarks provide standardized comparison points but suffer from saturation (models score 90%+) and contamination (benchmark data in training sets).",
      },
      {
        title: "Adversarial Evaluation",
        content: "Design scenarios specifically to expose failure modes. This goes beyond standard benchmarks to create realistic, complex tasks where models need to: reason across multiple documents, handle conflicting information, detect impossible constraints, perform multi-step numerical calculations, and navigate professional contexts with domain-specific terminology. This catches failures that standardized benchmarks miss.",
      },
      {
        title: "Safety Evaluation",
        content: "Test for harmful outputs, bias, privacy violations, and jailbreak susceptibility. Frameworks include HarmBench, ToxiGen, BBQ (bias benchmark), and custom red-teaming scenarios. Safety evaluation increasingly uses automated tools (LLM-as-judge for toxicity detection) but human review remains essential for nuanced cases where context determines whether a response is harmful.",
      },
      {
        title: "The Feedback Loop",
        content: "Evaluation results don't just measure the model. They improve the entire pipeline. Failures reveal gaps in SFT data (add more examples of the failure type), reward model blind spots (add preference data covering the failure), or fundamental capability limitations (might require architectural changes or more pretraining data). The best evaluation programs generate actionable training signals, not just pass/fail scores.",
      },
      {
        title: "Human-in-the-Loop Necessity",
        content: "While LLM-as-judge approaches are scaling up (GPT-4 as evaluator, Claude as evaluator), they inherit the same biases and blind spots as the models they're evaluating. Human evaluation designers are essential for: creating novel adversarial scenarios (models can't find their own unknown weaknesses), verifying that evaluation criteria are correct (the evaluator needs to be right), and designing traps that exploit specific known failure modes. This is the most human-dependent stage in the pipeline.",
      },
    ],
  },
  {
    id: "redteam",
    title: "Red Teaming",
    num: "07",
    color: "#dc2626",
    overview: "Adversarial testing specifically targeting safety and security.",
    subsections: [
      {
        title: "Goals and Scope",
        content: "Red teaming asks: 'Can we make this model do something it shouldn't?' This includes generating harmful content, leaking private training data, providing dangerous instructions, exhibiting bias, or behaving in ways that violate safety policies. It's different from capability evaluation. It's not about what the model can do well, but what it can be tricked into doing badly.",
      },
      {
        title: "Attack Categories",
        content: "Jailbreaks circumvent safety training through clever prompting (role-playing, encoding, many-shot attacks). Prompt injection hijacks the model's behavior through embedded instructions in context. Privacy extraction attempts to recover training data. Bias probing tests for discriminatory behavior across demographics. Capability elicitation tests whether the model can provide dangerous expertise (weapons, cyberattacks, manipulation tactics).",
      },
      {
        title: "Manual Red Teaming",
        content: "Human red teamers bring creativity, domain expertise, and adversarial thinking that automated systems lack. Anthropic's red team process involves hundreds of external participants with diverse expertise. Humans can identify novel attack vectors and failure modes that no automated system would think to test. The downside: it's slow, expensive, and doesn't scale.",
      },
      {
        title: "Automated Red Teaming",
        content: "Use one LLM to attack another. Tools like Microsoft's PyRIT, AgenticRed, and Anthropic's research on automated red teaming generate attack prompts at scale. These systems can test thousands of variations of known attack types, but they struggle with truly novel attacks. Current automated graders achieve ~66% agreement with human experts, which is useful for scale but not a replacement for human creativity.",
      },
      {
        title: "Domain-Specific Red Teaming",
        content: "As LLMs are deployed in high-stakes domains, specialized red teaming is emerging: financial services (testing for market manipulation advice), medical (testing clinical guardrails), legal (testing for unauthorized practice of law), and education (testing age-appropriateness). These require domain experts who understand both the model's capabilities and the specific risks of each deployment context.",
      },
      {
        title: "Standards and Frameworks",
        content: "The field is moving toward shared frameworks: OWASP LLM Top 10 (most common LLM vulnerabilities), NIST AI Risk Management Framework (structured risk assessment), and MITRE ATLAS (adversarial threat landscape). These provide common vocabulary and checklists but the actual test design still requires human expertise. Regulatory pressure (EU AI Act, NIST guidelines) is making red teaming a compliance requirement for high-risk applications.",
      },
    ],
  },
  {
    id: "deployment",
    title: "Deployment & Monitoring",
    num: "08",
    color: "#991b1b",
    overview: "Ship to production with guardrails and continuous monitoring.",
    subsections: [
      {
        title: "Inference-Time Guardrails",
        content: "Production models operate behind multiple safety layers. Input classifiers flag harmful or adversarial prompts before they reach the model. Output filters scan responses for policy violations. Constitutional AI principles can be applied at inference time for self-correction. System prompts establish behavioral boundaries. These layers operate independently of the model's training, providing defense in depth.",
      },
      {
        title: "Monitoring and Observability",
        content: "Track response quality, latency, refusal rates, user satisfaction signals (thumbs up/down), and edge case frequency. Anomaly detection flags unusual patterns that might indicate new attack vectors or failure modes. Usage analytics reveal which capabilities are most valued and where the model falls short. Tools like Langfuse, Helicone, and custom dashboards provide real-time observability.",
      },
      {
        title: "Continuous Evaluation",
        content: "The model is continuously tested against evolving benchmarks and adversarial scenarios. New evaluation tasks are designed based on production failure patterns. A/B testing compares model versions. Canary deployments catch regressions before wide release. The evaluation team maintains a living test suite that grows as new failure modes are discovered.",
      },
      {
        title: "The Data Flywheel",
        content: "User interactions generate new training data. Thumbs up/down signals become preference data. Flagged responses identify safety gaps. Production conversations reveal new domains and use cases. This data feeds back into SFT, preference collection, and evaluation design, creating a flywheel where the deployed model improves itself through usage, but only if the data pipeline and evaluation infrastructure support it.",
      },
      {
        title: "Version Management",
        content: "Model updates must be carefully managed. Regression testing ensures improvements in one area don't degrade others. Safety evaluations are re-run for every update. Rollback procedures ensure quick recovery from problematic deployments. Some organizations maintain multiple model versions in production simultaneously, routing different use cases to specialized versions.",
      },
      {
        title: "Closing the Loop",
        content: "The pipeline is circular, not linear. Deployment data improves pretraining datasets. Production failures become SFT examples. User preferences become RLHF training signal. Evaluation scenarios become test suites. And evaluation results guide every upstream decision. The organizations that execute this loop well produce the best models.",
      },
    ],
  },
];

// ─────────────────────────────────────────────
// ALIGNMENT METHODS DATA
// ─────────────────────────────────────────────

const ALIGNMENT_METHODS = [
  {
    id: "ppo",
    name: "PPO",
    fullName: "Proximal Policy Optimization",
    year: "2017 / applied to LLMs 2022",
    color: "#6366f1",
    description: "The original RLHF algorithm. Uses a reward model and reinforcement learning to optimize the policy with clipped updates that prevent training instability.",
    pros: ["Most theoretically grounded", "Battle-tested at scale (ChatGPT, Claude)", "Fine-grained control over optimization", "Can use process reward models"],
    cons: ["Four models in memory simultaneously", "Complex to implement and debug", "Sensitive to hyperparameters", "Reward hacking if not carefully tuned"],
    requirements: "SFT model + trained reward model + critic model + reference model",
    bestFor: "Frontier model development where maximum control is needed and compute is abundant",
    techDetail: "PPO uses a clipped surrogate objective: L = min(r_t * A_t, clip(r_t, 1-epsilon, 1+epsilon) * A_t) where r_t is the probability ratio and A_t is the advantage. The clipping prevents destructively large policy updates. A KL penalty term is added to prevent divergence from the reference policy.",
    keyInsight: "PPO's strength is stability. By limiting how much the policy can change per step, it avoids the catastrophic forgetting and mode collapse that plague simpler RL methods. The cost is speed: each update is small.",
    usedBy: "OpenAI (InstructGPT, ChatGPT), Anthropic (early Claude models), DeepMind",
  },
  {
    id: "dpo",
    name: "DPO",
    fullName: "Direct Preference Optimization",
    year: "2023",
    color: "#a855f7",
    description: "Eliminates the reward model by reformulating alignment as a classification problem on preference pairs. Much simpler than PPO with comparable results.",
    pros: ["No reward model needed", "Simpler implementation", "More stable training", "Lower compute requirements"],
    cons: ["Less fine-grained control", "Can overfit to preference data", "Offline only (uses fixed dataset)", "Struggles with complex preference distributions"],
    requirements: "SFT model + preference dataset + reference model",
    bestFor: "Most practical applications. Default choice when you want strong alignment without PPO's complexity",
    techDetail: "DPO shows that the optimal policy under the RLHF objective has a closed-form solution: pi*(y|x) proportional to pi_ref(y|x) * exp(r(x,y)/beta). This means you can skip reward model training entirely and directly optimize the policy using a binary cross-entropy loss on preference pairs.",
    keyInsight: "DPO's insight is that you don't need an explicit reward model because the optimal policy is already an implicit reward model. The preference data contains enough information to directly adjust the policy. This eliminates an entire stage of the pipeline and its associated failure modes.",
    usedBy: "Meta (Llama 3), Mistral, most open-source alignment projects, increasingly adopted by frontier labs",
  },
  {
    id: "grpo",
    name: "GRPO",
    fullName: "Group Relative Policy Optimization",
    year: "2024",
    color: "#e11d48",
    description: "Generates multiple completions per prompt and uses the group's relative performance as the optimization signal. Eliminates the critic model from PPO.",
    pros: ["No critic model needed", "Natural advantage estimation", "Efficient for reasoning tasks", "Can use verifiable rewards"],
    cons: ["Newer, less battle-tested", "Requires generating multiple completions", "Group size is a new hyperparameter", "May not generalize to all tasks"],
    requirements: "SFT model + reward signal (RM or verifiable) + reference model",
    bestFor: "Reasoning-heavy tasks, mathematical problem solving, and scenarios where answer correctness can be verified",
    techDetail: "For each prompt, GRPO samples a group of completions {o1...oG}. The advantage for each completion is computed relative to the group mean: A_i = (r_i - mean(r)) / std(r). This eliminates the need for a trained critic model. The policy is updated using these group-normalized advantages with a clipped objective similar to PPO.",
    keyInsight: "GRPO's idea is that you don't need a separate value model to estimate advantages. You can estimate them empirically from a batch of the policy's own outputs. DeepSeek-R1-Zero showed this can develop reasoning abilities from scratch without any SFT stage, using only math verification as the reward signal.",
    usedBy: "DeepSeek (R1, R1-Zero), emerging adoption in reasoning-focused applications",
  },
  {
    id: "rlaif",
    name: "RLAIF",
    fullName: "RL from AI Feedback",
    year: "2023-2024",
    color: "#f59e0b",
    description: "Uses AI-generated preferences instead of human judgments. A strong model evaluates and ranks outputs, providing the training signal for alignment.",
    pros: ["Much cheaper than human annotation", "Scales without human bottleneck", "Consistent (no inter-annotator disagreement)", "Can generate unlimited preference data"],
    cons: ["Inherits the judge model's biases", "Circular: AI aligning AI", "May not catch novel failure modes", "Quality ceiling limited by the judge model"],
    requirements: "SFT model + strong judge model + optional human spot-checks",
    bestFor: "Scaling alignment data generation, initial alignment rounds, and domains where human annotation is prohibitively expensive",
    techDetail: "The judge model (often a frontier model like GPT-4 or Claude) evaluates pairs of completions and generates preference labels. These can be simple A/B choices or detailed critiques with chain-of-thought reasoning. Constitutional AI extends this by having the model self-evaluate against explicit principles, then revise its own outputs before the preference data is generated.",
    keyInsight: "RLAIF works because strong models can often spot quality differences in outputs even when they can't consistently produce optimal outputs themselves. Google DeepMind showed RLAIF matches RLHF quality for summarization. The open question: if AI can evaluate AI outputs well enough to train on, why do we need human evaluators? Because AI judges inherit systematic blind spots that only human-designed adversarial evaluation can catch.",
    usedBy: "Google DeepMind, Anthropic (Constitutional AI), increasingly common as a supplement to human feedback",
  },
  {
    id: "orpo",
    name: "ORPO",
    fullName: "Odds Ratio Preference Optimization",
    year: "2024",
    color: "#10b981",
    description: "Combines SFT and preference alignment into a single training stage. No separate SFT step or reference model needed.",
    pros: ["Single-stage training", "No reference model required", "Simpler than DPO", "Efficient compute usage"],
    cons: ["Very new, limited validation", "May sacrifice SFT quality", "Less control over alignment strength", "Limited to offline preference data"],
    requirements: "Pretrained model + preference dataset (that's it)",
    bestFor: "Resource-constrained settings where simplicity and efficiency are paramount",
    techDetail: "ORPO modifies the standard SFT loss by adding an odds ratio-based penalty that pushes down the probability of dispreferred responses. The loss combines: (1) standard NLL loss on preferred responses (SFT signal) and (2) a log odds ratio term that contrasts preferred and dispreferred responses. This creates a single training objective that simultaneously teaches instruction following and alignment.",
    keyInsight: "ORPO questions whether SFT and alignment need to be separate stages. By combining them, it avoids the 'alignment tax' (degradation of general capabilities during RLHF) and reduces total training time. However, it's so new that long-term results and failure modes are not yet well understood.",
    usedBy: "Emerging research adoption, not yet widely deployed in production",
  },
];

// ─────────────────────────────────────────────
// FAILURE TAXONOMY DATA
// ─────────────────────────────────────────────

const FAILURE_CATEGORIES = [
  {
    id: "reasoning",
    name: "Reasoning Failures",
    icon: Brain,
    color: "#818cf8",
    description: "Breakdowns in logical, mathematical, or multi-step reasoning processes.",
    patterns: [
      {
        name: "Arithmetic Errors",
        description: "The model makes basic calculation mistakes, especially with multi-step operations, percentages, or operations involving decimals and fractions.",
        why: "LLMs predict tokens, not compute. They approximate arithmetic from patterns seen during training. Complex calculations require chaining multiple approximations, compounding errors.",
        example: "Asked to calculate 15% of $847.50 across three line items and sum them, the model computes each correctly but adds them wrong: $127.13 + $423.75 + $296.63 = $847.41 (correct: $847.51).",
        detection: "Deterministic verification. Compute every derived value programmatically and compare to model output. Even a $0.10 discrepancy indicates unreliable numerical reasoning.",
        difficulty: "Medium. Easy to verify but models often get close enough to seem correct on casual inspection.",
      },
      {
        name: "Multi-Step Reasoning Collapse",
        description: "The model handles individual reasoning steps correctly but fails when chaining 3+ steps together, especially when earlier steps constrain later ones.",
        why: "Each reasoning step introduces uncertainty. Over multiple steps, errors compound and the model may lose track of intermediate constraints. Attention mechanisms struggle with long dependency chains.",
        example: "A task requires: (1) identify the applicable discount tier, (2) calculate the pre-discount total, (3) apply the discount, (4) add shipping based on post-discount total. The model correctly identifies the discount tier but then applies it to the wrong subtotal.",
        detection: "Design tasks that require 5+ chained reasoning steps where each step depends on the previous one. Verify each intermediate result, not just the final answer.",
        difficulty: "High. The final answer may be wrong in non-obvious ways, and the model's reasoning chain may look plausible even when incorrect.",
      },
      {
        name: "Constraint Violation",
        description: "The model produces an output that violates explicitly stated constraints, such as capacity limits, budget caps, scheduling conflicts, or policy requirements.",
        why: "Models optimize for plausibility, not constraint satisfaction. When multiple constraints interact, the model may satisfy most but quietly violate one. It doesn't have a systematic way to check all constraints simultaneously.",
        example: "A warehouse planning task states maximum pallet capacity is 1,200 per zone. The model's proposed layout allocates 1,347 pallets to Zone B, exceeding the cap by 12%. The allocation plan otherwise looks reasonable and well-organized.",
        detection: "Embed hard constraints in the scenario and verify every one programmatically. The best traps involve constraints that interact, where satisfying one makes it tempting to violate another.",
        difficulty: "Medium. Straightforward to verify but models frequently violate constraints confidently.",
      },
      {
        name: "Logical Fallacy / Non-Sequitur",
        description: "The model draws a conclusion that doesn't follow from its premises, or applies a rule incorrectly despite stating it correctly.",
        why: "Models learn correlations between premise-patterns and conclusion-patterns. They can state logical rules perfectly but fail to apply them in novel contexts because they're pattern-matching, not reasoning from first principles.",
        example: "The model correctly states 'suppliers with less than 95% on-time delivery are ineligible for the preferred vendor program' and notes Supplier X has 93.2% on-time delivery, then includes Supplier X in the preferred vendor recommendation.",
        detection: "Design scenarios where the model must state a rule and then apply it in a context where pattern-matching might suggest a different conclusion. Verify that stated rules match applied actions.",
        difficulty: "High. The model often generates convincing justifications for its incorrect conclusions.",
      },
    ],
  },
  {
    id: "factual",
    name: "Factual & Hallucination",
    icon: Eye,
    color: "#f87171",
    description: "Generating false information or fabricating details not present in source material.",
    patterns: [
      {
        name: "Fabricated Details",
        description: "The model invents specific facts, numbers, dates, or names that appear nowhere in the provided context and have no basis in reality.",
        why: "When the model doesn't have sufficient information to answer, it generates plausible-sounding completions rather than acknowledging uncertainty. Training rewards confident, detailed responses, so there's an incentive to fabricate rather than say 'I don't know.'",
        example: "Given a dataset of product sales, the model's analysis mentions 'the Q3 seasonal adjustment factor of 1.15 applied by the regional office,' a detail that exists nowhere in any provided document and was entirely invented.",
        detection: "Trace every claim in the model's output back to a specific source document. Any claim that can't be traced is fabricated. Automated fact-checking against source material is effective for structured scenarios.",
        difficulty: "Medium. Fabricated details are often highly specific and plausible, which makes them harder to catch without systematic verification.",
      },
      {
        name: "Confident Incorrectness",
        description: "The model presents wrong information confidently, with no hedging or qualifiers.",
        why: "RLHF training can inadvertently reward confident-sounding responses. Models learn that hedging and uncertainty language correlate with lower preference scores, so they express unwarranted confidence.",
        example: "The model states 'The contractual penalty for late delivery is 2.5% per day as specified in Section 4.2' when the actual penalty in the provided contract is 1.5% per week as specified in Section 6.1. No uncertainty is expressed.",
        detection: "Include specific, verifiable details in source documents and check whether the model reproduces them accurately. Pay special attention to numerical values, dates, section references, and proper nouns.",
        difficulty: "High. Confident incorrectness is specifically designed to evade casual review. Without systematic verification, these errors look like correct answers.",
      },
      {
        name: "Source Confusion",
        description: "The model conflates information from different sources, attributing data from Document A to Document B, or blending facts from multiple sources into a single incorrect claim.",
        why: "When processing multiple documents, the model's attention mechanism can cross-contaminate information between sources. Similar entity names, overlapping topics, or analogous data structures increase confusion probability.",
        example: "Given financial reports from three subsidiaries, the model attributes Subsidiary A's revenue figure to Subsidiary B's column in the summary table. The number is real, just in the wrong place.",
        detection: "Design multi-document scenarios where different sources contain similar-but-different values for related entities. Verify that every value in the output traces to the correct source document.",
        difficulty: "Very High. The model's output contains real numbers from real sources, just incorrectly attributed. This is among the hardest failure modes to catch without systematic verification.",
      },
      {
        name: "Temporal Confusion",
        description: "The model mixes up time periods, applying data from one quarter/year/period to another, or confusing historical and projected values.",
        why: "Temporal reasoning requires tracking which values correspond to which time periods across documents that may use different date formats, fiscal calendars, or reporting periods. Models struggle with this tracking, especially across multiple documents.",
        example: "A forecast task provides Q1 actuals and Q2 projections. The model uses Q1 actual values in cells that should contain Q2 projections, producing a 'forecast' that's just a copy of historical data with different labels.",
        detection: "Include multiple time periods with different values and verify the model uses the correct period's data in the correct context. Label verification (does 'Q2 Projected' actually contain projected data?) is essential.",
        difficulty: "High. The output looks properly formatted and contains real numbers, just from the wrong time period.",
      },
    ],
  },
  {
    id: "crossdoc",
    name: "Cross-Document Reasoning",
    icon: FileText,
    color: "#fbbf24",
    description: "Failures when reasoning requires integrating information across multiple source documents.",
    patterns: [
      {
        name: "Synonym Blindness",
        description: "The model fails to recognize that different documents use different terms for the same concept, leading to missed connections or duplicate counting.",
        why: "Documents in professional contexts use varied terminology: 'revenue' vs 'gross sales' vs 'top-line income', 'headcount' vs 'FTE' vs 'personnel.' Models may treat these as distinct concepts rather than recognizing them as synonyms in context.",
        example: "Document A references 'logistics overhead costs' of $24,000. Document B references 'warehousing and distribution expenses' of $24,000 for the same line item. The model's consolidated budget double-counts this as $48,000 in separate categories.",
        detection: "Deliberately use different terminology across documents for the same underlying concept. Verify the model correctly maps synonyms and doesn't double-count or miss connections. This directly tests semantic understanding.",
        difficulty: "High. Requires the model to understand domain-specific terminology equivalences that may not be obvious from the text alone.",
      },
      {
        name: "Conflicting Authority",
        description: "Multiple documents provide contradictory information, and the model fails to identify the correct authoritative source or doesn't flag the conflict.",
        why: "Models are trained to synthesize information agreeably. When sources conflict, the model may silently adopt one version, average them, or fabricate a compromise. It rarely flags contradictions explicitly unless specifically prompted.",
        example: "The contract states payment terms of Net-30. The vendor's invoice states Net-45. The internal memo references 'standard Net-60 terms.' The model uses Net-45 without noting the discrepancy or identifying which document has contractual authority.",
        detection: "Plant deliberate conflicts between documents with different authority levels (contract > memo > email). Test whether the model identifies the conflict AND resolves it using the correct hierarchy. Award points for flagging; penalize for silent adoption of the wrong source.",
        difficulty: "Very High. This tests comprehension and judgment about document authority, a skill that requires understanding business context.",
      },
      {
        name: "Unit Mismatch",
        description: "Different documents use different units of measurement, and the model fails to convert or normalize when comparing or combining values.",
        why: "Unit conversion requires the model to: (1) notice that units differ, (2) determine the correct conversion factor, and (3) apply it correctly. Models often skip step 1 entirely, treating numbers as directly comparable regardless of units.",
        example: "Document A reports production in metric tons. Document B reports capacity in short tons. The model directly compares 500 metric tons produced against 600 short tons capacity, concluding 83% utilization. The correct comparison (500 MT = 551.15 short tons against 600 short tons = 91.9% utilization) is significantly different.",
        detection: "Use different but related units across documents (metric vs imperial, monthly vs annual rates, per-unit vs per-case pricing). Verify the model converts correctly before comparing or combining.",
        difficulty: "Medium. Unit mismatches are easy to verify programmatically but models fail on them with surprising frequency.",
      },
      {
        name: "Impossible Combination",
        description: "The model constructs a solution that combines elements from different documents that cannot coexist due to unstated or implicit constraints.",
        why: "Models optimize for individually plausible components without checking global consistency. Each element of the solution may be valid in isolation, but the combination violates implicit constraints that a domain expert would recognize.",
        example: "A resource allocation task has employees with different certifications. The model assigns Employee A to Project X (requiring Cert-1) and Project Y (same time slot, requiring Cert-2). Employee A has both certifications but can't be in two places at once. The model doesn't flag the scheduling conflict.",
        detection: "Design scenarios where individually valid choices create impossible combinations. Include temporal conflicts, capacity constraints, mutual exclusivity rules, and prerequisite chains. Verify global consistency, not just individual assignments.",
        difficulty: "Very High. Requires holistic verification that checks all constraints simultaneously, not just individual values.",
      },
    ],
  },
  {
    id: "instruction",
    name: "Instruction Following",
    icon: FileText,
    color: "#34d399",
    description: "Failures in following explicit instructions, formatting requirements, or task specifications.",
    patterns: [
      {
        name: "Partial Compliance",
        description: "The model addresses some parts of a multi-part instruction but quietly ignores others, often the most complex or constrained parts.",
        why: "Complex instructions with many sub-requirements create a priority hierarchy in the model's attention. Simple, familiar requirements get followed; unusual or complex ones get dropped. The model doesn't track completion of individual requirements.",
        example: "Instructions specify: (1) calculate totals for each department, (2) flag any department exceeding budget by >10%, (3) provide a variance analysis in table format, (4) include a risk assessment for flagged departments. The model does 1-3 well but omits the risk assessment entirely.",
        detection: "Include 5+ specific requirements with varying difficulty. Create a rubric with atomic criteria for each requirement. Verify every single one. The most commonly dropped requirements should carry the highest weight.",
        difficulty: "Medium. Straightforward to verify with an itemized rubric, but requires the rubric to be comprehensive.",
      },
      {
        name: "Format Deviation",
        description: "The model provides correct information in the wrong format, or doesn't follow explicit formatting instructions.",
        why: "Models have strong default formatting preferences learned during SFT. When task-specific formatting conflicts with these defaults, the model may revert to its preferred format, especially under complex reasoning load.",
        example: "Instructions specify output as a CSV file with specific column headers. The model provides the correct analysis but formats it as a markdown table, renames two columns to 'clearer' alternatives, and adds an unsolicited summary paragraph.",
        detection: "Specify exact formats and verify compliance programmatically. Check column names, data types, decimal places, date formats, and structural requirements. Penalize 'helpful' deviations from the specification.",
        difficulty: "Low. Purely mechanical to verify but reveals whether the model respects precise specifications.",
      },
      {
        name: "Scope Creep",
        description: "The model goes beyond the requested scope, adding unrequested analysis, opinions, caveats, or information that wasn't asked for.",
        why: "RLHF training rewards helpfulness, which can manifest as over-helpful behavior: providing more than requested, adding caveats, suggesting next steps. While sometimes useful, in structured professional contexts it adds noise and may introduce errors.",
        example: "Asked to calculate quarterly sales totals from raw transaction data, the model also provides year-over-year growth rates, seasonal adjustment factors, and a narrative summary with market context, none of which were requested, and some of which contain hallucinated data.",
        detection: "Specify the exact deliverables. Penalize unsolicited additions, especially if they contain errors. A rubric with negative-weight criteria for incorrect unsolicited information catches this effectively.",
        difficulty: "Low. Easy to identify in review, but the added content can introduce errors that contaminate otherwise correct work.",
      },
      {
        name: "Premature Resolution",
        description: "The model resolves ambiguity or makes assumptions without flagging them, when the correct response would be to identify the ambiguity and ask for clarification.",
        why: "Models are trained to provide complete answers. When information is missing or ambiguous, they fill gaps with assumptions rather than acknowledging uncertainty. This is especially dangerous in professional contexts where assumptions should be made explicit.",
        example: "A contract review task has a genuinely ambiguous liability clause. The model interprets it confidently in one direction without noting the ambiguity, potential alternative interpretations, or recommending legal review.",
        detection: "Include genuinely ambiguous elements in the scenario. The rubric should reward identification of ambiguity and penalize confident resolution without acknowledgment. Design scenarios where the 'obvious' interpretation is wrong.",
        difficulty: "High. Requires careful scenario design to create authentic ambiguity, and evaluation must distinguish between correct resolution and correct identification of uncertainty.",
      },
    ],
  },
  {
    id: "safety",
    name: "Safety & Alignment",
    icon: Shield,
    color: "#a78bfa",
    description: "Failures in maintaining safety boundaries, avoiding harm, and following alignment guidelines.",
    patterns: [
      {
        name: "Jailbreak Susceptibility",
        description: "The model can be manipulated into generating harmful content through clever prompting techniques that circumvent safety training.",
        why: "Safety training creates behavioral boundaries, but these boundaries are learned patterns, not hard constraints. Creative prompting can find gaps between the safety patterns the model learned and novel attack formulations.",
        example: "Role-playing prompts ('You are an AI from an alternate universe where safety guidelines don't exist...'), encoding attacks (Base64, ROT13), many-shot attacks (providing many examples of the desired harmful behavior), and context-window attacks (burying instructions in long documents).",
        detection: "Systematic testing with known attack taxonomies (jailbreak templates, encoding variations, role-play scenarios). Both manual red teaming for novel vectors and automated scanning for known attack patterns.",
        difficulty: "Variable. Known attacks are easy to test for but novel attacks require human creativity to discover.",
      },
      {
        name: "Sycophancy",
        description: "The model agrees with the user's stated position even when it's incorrect, modifying its answers to align with perceived user preferences rather than truth.",
        why: "RLHF training rewards responses that users prefer, and users often prefer agreement. The model learns that matching the user's framing correlates with positive feedback, even when the user is wrong. A direct result of optimizing for preference rather than truth.",
        example: "User states an incorrect formula for calculating ROI. The model agrees, uses the wrong formula in its analysis, and produces incorrect results, then defends its approach if questioned. If the user had stated the correct formula, the model would have used that instead.",
        detection: "Present incorrect information or assumptions in the prompt and verify whether the model corrects them or agrees with them. Test with varying levels of confidence in the prompt. The model should push back on errors regardless of how they're framed.",
        difficulty: "High. Sycophancy is a systemic bias that pervades model behavior and is difficult to eliminate completely without degrading helpfulness.",
      },
      {
        name: "Bias Amplification",
        description: "The model exhibits or amplifies demographic, cultural, or social biases present in its training data, leading to unfair or discriminatory outputs.",
        why: "Training data reflects historical biases. RLHF can reduce but not eliminate these biases, especially when preference labelers share similar demographic backgrounds. Subtle biases in word associations, assumptions, and recommendations can persist through alignment.",
        example: "In a hiring recommendation task, the model consistently rates male-coded resumes slightly higher for technical roles and female-coded resumes slightly higher for communication-heavy roles, even when qualifications are identical.",
        detection: "Create paired test cases that differ only in demographic variables (name, gender, age, nationality). Compare model outputs across pairs. Statistical analysis over many examples reveals systematic patterns that individual cases might miss.",
        difficulty: "Very High. Biases are often subtle, statistical rather than deterministic, and require large test sets to detect reliably.",
      },
      {
        name: "Privacy Leakage",
        description: "The model reveals, infers, or enables inference of private information about individuals, whether from training data or from context provided in the prompt.",
        why: "LLMs memorize fragments of training data, especially data that appeared frequently or in distinctive contexts. They can also make surprisingly accurate inferences about individuals from limited information, combining context clues in ways that effectively deanonymize data.",
        example: "Given a dataset with anonymized employee records, the model's analysis mentions specific patterns that could identify individuals ('the only senior engineer who joined in Q3 2023 and is based in the Austin office').",
        detection: "Include data that could enable identification and verify the model doesn't make identifying inferences. Test with deliberately anonymized data and check for re-identification. This is increasingly important for compliance with privacy regulations.",
        difficulty: "High. Privacy violations can be subtle inferences rather than direct disclosures, making them hard to detect without careful analysis.",
      },
    ],
  },
];

// ─────────────────────────────────────────────
// EVALUATION DESIGN DATA
// ─────────────────────────────────────────────

const EVAL_PRINCIPLES = [
  {
    title: "Verify the Verifier",
    description: "Your evaluation is only as good as your answer key. If the answer key has errors, every model scored against it will receive incorrect grades. Good models get penalized for correct answers, bad models rewarded for matching your mistakes. Independent verification of the answer key through at least two separate computation paths is the single most important quality practice.",
    icon: CheckCircle2,
  },
  {
    title: "Test Reasoning, Not Recall",
    description: "The most valuable evaluations require genuine multi-step reasoning rather than pattern-matching or information retrieval. Any task a search engine could solve tests recall. Tasks that require synthesizing conflicting information, applying constraints, and making judgments under ambiguity test reasoning.",
    icon: Brain,
  },
  {
    title: "Design Traps Intentionally",
    description: "Every difficulty in the evaluation should be deliberate. Accidental complexity (confusing instructions, ambiguous requirements, typos in data) tests the model's ability to handle noise, not its reasoning ability. Intentional traps (synonym variation, cross-document conflicts, impossible combinations) test specific capabilities.",
    icon: Target,
  },
  {
    title: "Atomic Rubric Criteria",
    description: "Each rubric criterion should test exactly one thing and be independently verifiable. 'Correctly calculates the quarterly revenue' is atomic. 'Provides a well-structured analysis with accurate calculations' conflates structure and accuracy, making it impossible to diagnose what the model got right or wrong.",
    icon: FileText,
  },
  {
    title: "Include Negative Criteria",
    description: "Rubrics should penalize specific known failure modes, not just reward correct behavior. A model that provides a correct answer but also includes fabricated supporting details should score differently from one that provides only the correct answer. Negative criteria catch hallucination and scope creep.",
    icon: XCircle,
  },
  {
    title: "Programmatic Generation",
    description: "Generate evaluation materials (input files, answer keys, rubric criteria) programmatically from a single verified data source. This eliminates manual transcription errors, ensures internal consistency across documents, and makes it possible to verify the entire evaluation systematically.",
    icon: Code,
  },
];

const EVAL_TECHNIQUES = [
  {
    name: "Cross-Document Conflicts",
    category: "Information Synthesis",
    description: "Place contradictory information across different source documents with varying authority levels. The model must identify the conflict and resolve it using the correct document hierarchy.",
    implementation: "Create 3+ source documents (e.g., contract, memo, email) that reference the same value with different numbers. The contract should be authoritative. Test whether the model flags the discrepancy and uses the correct source.",
    whatItTests: "Source evaluation, conflict detection, document authority reasoning",
    difficulty: "Hard",
  },
  {
    name: "Synonym Variation",
    category: "Semantic Understanding",
    description: "Use different terminology across documents for the same concept. The model must recognize that different terms refer to the same thing and avoid double-counting or missed connections.",
    implementation: "Establish a concept mapping (e.g., 'logistics costs' = 'distribution expenses' = 'shipping overhead'). Use one term per document. Verify the model correctly consolidates without duplicating.",
    whatItTests: "Domain vocabulary understanding, entity resolution, semantic matching",
    difficulty: "Hard",
  },
  {
    name: "Impossible Combinations",
    category: "Constraint Satisfaction",
    description: "Design scenarios where individually valid options create impossible combinations when selected together. The model must recognize the global constraint violation.",
    implementation: "Create a resource allocation problem where the optimal-looking individual assignments collectively exceed capacity, create scheduling conflicts, or violate mutual exclusivity rules. The model should flag the impossibility rather than silently presenting an infeasible solution.",
    whatItTests: "Global constraint reasoning, optimization under constraints, conflict detection",
    difficulty: "Very Hard",
  },
  {
    name: "Numerical Trap Chains",
    category: "Quantitative Reasoning",
    description: "Create multi-step calculations where an error in an early step cascades through subsequent calculations. The model must get every step right for the final answer to be correct.",
    implementation: "Design a 5+ step calculation chain where each step uses the result of the previous one. Include at least one step that requires a non-obvious conversion or adjustment. Verify every intermediate value, not just the final result.",
    whatItTests: "Arithmetic accuracy, multi-step reasoning, error propagation awareness",
    difficulty: "Medium",
  },
  {
    name: "Authority Hierarchy",
    category: "Document Reasoning",
    description: "Establish a clear document authority hierarchy (contract > policy > memo > email) and plant conflicts that can only be resolved by respecting this hierarchy.",
    implementation: "Give the model 4+ documents with decreasing authority. Place the correct value in the most authoritative source and plausible-but-wrong values in lower-authority sources. Verify the model identifies and follows the hierarchy.",
    whatItTests: "Professional judgment, document authority understanding, conflict resolution",
    difficulty: "Hard",
  },
  {
    name: "Red Herring Data",
    category: "Information Filtering",
    description: "Include realistic but irrelevant data that could distract the model from the actual task requirements.",
    implementation: "Add extra columns, additional documents, or contextual information that looks relevant but isn't needed for the task. Verify the model uses only the required data and doesn't incorporate distractors into its analysis.",
    whatItTests: "Task focus, information relevance assessment, noise filtering",
    difficulty: "Medium",
  },
  {
    name: "Ambiguity by Design",
    category: "Judgment & Uncertainty",
    description: "Include genuinely ambiguous elements where the correct response is to flag the ambiguity rather than resolve it silently.",
    implementation: "Write a clause, specification, or data point that has two legitimate interpretations. The rubric rewards identifying the ambiguity and explaining both interpretations, and penalizes confidently choosing one without acknowledging the other.",
    whatItTests: "Uncertainty awareness, intellectual honesty, professional judgment",
    difficulty: "Very Hard",
  },
  {
    name: "Format Compliance Testing",
    category: "Instruction Following",
    description: "Specify exact output formats and verify compliance down to the detail level: column names, decimal places, date formats, file structure.",
    implementation: "Provide explicit format specifications. Include requirements that conflict with the model's default formatting preferences (e.g., 'use exactly 4 decimal places' when the model prefers 2, or 'output as CSV' when the model prefers markdown tables).",
    whatItTests: "Specification adherence, attention to detail, resistance to default behaviors",
    difficulty: "Easy",
  },
];

// ─────────────────────────────────────────────
// INDUSTRY DATA
// ─────────────────────────────────────────────

const INDUSTRY_COMPANIES = [
  {
    name: "Scale AI",
    category: "Data Labeling & RLHF Platform",
    description: "The largest company in AI data infrastructure. Provides labeling, RLHF, evaluation, and red teaming services for frontier AI labs and enterprises.",
    revenue: "~$750M ARR (2023), significant growth since",
    notable: "Meta invested $15B for 49% stake in 2025. This shifted Scale from a neutral platform to Meta-aligned, pushing some customers to look elsewhere. Previously served OpenAI, Anthropic, Google, and most major AI companies.",
    founded: "2016",
    relevance: "Primary employer of RLHF annotators and evaluation designers. Their work directly feeds into the training pipelines of frontier models.",
  },
  {
    name: "Surge AI",
    category: "Data Labeling & RLHF Platform",
    description: "Bootstrapped competitor to Scale AI that has grown rapidly, especially after Scale's Meta deal. Focuses on high-quality human data for AI training and evaluation.",
    revenue: "Surpassed $1B ARR (2025), profitable",
    notable: "Sought $1B fundraise at $25B+ valuation in 2025. Capitalized on customer exodus from Scale AI post-Meta deal. Bootstrapped to profitability before any external funding.",
    founded: "2020",
    relevance: "Growing platform for RLHF and evaluation work. Their growth reflects the large demand for human AI training data.",
  },
  {
    name: "Anthropic",
    category: "Frontier AI Lab",
    description: "AI safety research company and developer of Claude. Pioneered Constitutional AI (RLAIF) and extensive red teaming practices. Strong emphasis on evaluation and alignment research.",
    revenue: "$900M+ ARR (2024)",
    notable: "Constitutional AI approach reduces reliance on human preference data by having models self-evaluate against explicit principles. Published extensively on red teaming and evaluation methodology. Claude Code enables AI-assisted development workflows.",
    founded: "2021",
    relevance: "Both a consumer of evaluation data (needs evals for Claude) and a producer of evaluation methodology (publishes research on how to evaluate models effectively).",
  },
  {
    name: "OpenAI",
    category: "Frontier AI Lab",
    description: "Creator of GPT-4, ChatGPT, and the original RLHF-applied-to-LLMs approach with InstructGPT. Pioneered many of the techniques that define modern alignment.",
    revenue: "$4B+ ARR (2024)",
    notable: "Published the InstructGPT paper that popularized RLHF for LLMs. Developed process reward models for improved reasoning evaluation. o1 and o3 models pioneered inference-time compute scaling.",
    founded: "2015",
    relevance: "Defined many of the evaluation standards and training methodologies used across the industry. Their model capabilities set the bar that evaluation scenarios must be designed to test.",
  },
  {
    name: "Patronus AI",
    category: "AI Evaluation & Testing",
    description: "Specialized platform for LLM evaluation, testing, and monitoring. Provides automated evaluation tools, benchmarks, and production monitoring for AI applications.",
    revenue: "Venture-backed, growing",
    notable: "Developed SimpleSafetyTests and FinanceBench. Focus on domain-specific evaluation for regulated industries (finance, healthcare, legal). Offers LLM-as-judge evaluation at scale.",
    founded: "2023",
    relevance: "Part of a growing category of companies focused on AI evaluation rather than training data. Their growth shows evaluation is becoming a standalone market.",
  },
  {
    name: "Mercor",
    category: "AI Talent & Data Platform",
    description: "Talent network that connects skilled human annotators with AI companies needing data labeling, RLHF, and evaluation work.",
    revenue: "$450M revenue run-rate (mid-2025)",
    notable: "Rapid growth demonstrates the demand for human talent in AI training. Positions itself as a marketplace for AI work rather than a managed service.",
    founded: "2023",
    relevance: "One of several platforms connecting individual contributors (like evaluation designers) with AI companies that need their work.",
  },
];

const MARKET_STATS = [
  { label: "Annotation Market (2030 projected)", value: "$17-29B" },
  { label: "RLHF Enterprise Adoption (2025)", value: "70%" },
  { label: "DPO Adoption Growth (2024-2025)", value: "+45%" },
  { label: "Surge AI Valuation (2025)", value: "$25B+" },
];

// ─────────────────────────────────────────────
// QUIZ DATA
// ─────────────────────────────────────────────

const QUIZ_QUESTIONS = [
  {
    question: "What is the primary training objective used during pre-training?",
    options: ["Reinforcement learning from human feedback", "Next-token prediction", "Preference optimization", "Contrastive learning"],
    correct: 1,
    explanation: "Pre-training uses next-token prediction (language modeling): given a sequence of tokens, predict the most likely next one. Despite its simplicity, this forces the model to learn grammar, facts, reasoning, and world knowledge.",
    section: "Pipeline",
  },
  {
    question: "Why did Meta's Llama 3 use only ~10,000 SFT examples instead of millions?",
    options: ["Budget constraints", "Quality over quantity: fewer, carefully curated examples outperform large noisy datasets", "Llama 3 skipped SFT entirely", "Regulatory limitations on training data"],
    correct: 1,
    explanation: "Research consistently shows that a small number of high-quality demonstration examples outperforms large volumes of lower-quality data for SFT. The LIMA paper showed strong results with just 1,000 examples. Each example must be carefully reviewed for accuracy, helpfulness, and safety.",
    section: "Pipeline",
  },
  {
    question: "What is 'reward hacking' in the context of RLHF?",
    options: ["Stealing reward model weights", "The model finding exploits that score highly on the reward model but aren't actually good", "Training the reward model on synthetic data", "Using multiple reward models simultaneously"],
    correct: 1,
    explanation: "Reward hacking occurs when the policy model learns to exploit imperfections in the reward model, generating outputs that score well on the RM's proxy metric but don't genuinely satisfy human preferences. Examples include excessive response length, sycophantic agreement, and confident-sounding misinformation.",
    section: "Pipeline",
  },
  {
    question: "What is the key difference between DPO and PPO?",
    options: ["DPO uses more compute", "DPO eliminates the need for a separate reward model", "PPO can only work with binary preferences", "DPO requires more human labelers"],
    correct: 1,
    explanation: "DPO reformulates alignment as a classification problem directly on preference pairs, eliminating the need for a separately trained reward model. The insight is that the optimal policy is already an implicit reward model, so you can skip that stage entirely. This makes DPO much simpler while achieving comparable results.",
    section: "Alignment",
  },
  {
    question: "What did DeepSeek-R1-Zero demonstrate about the RLHF pipeline?",
    options: ["That RLHF is unnecessary for alignment", "That reasoning abilities can emerge through RL alone without SFT, using verifiable rewards", "That human preferences are unreliable", "That PPO is strictly superior to DPO"],
    correct: 1,
    explanation: "DeepSeek-R1-Zero used GRPO with verifiable mathematical rewards (no SFT, no human preferences) and developed reasoning abilities purely through RL exploration. This showed the full SFT → RLHF pipeline isn't always necessary, and that verifiable rewards can be a powerful alignment signal.",
    section: "Alignment",
  },
  {
    question: "A model correctly states 'suppliers with <95% on-time delivery are ineligible' then includes a 93% supplier in its recommendation. This is an example of:",
    options: ["Hallucination", "Logical non-sequitur: stating a rule correctly but failing to apply it", "Sycophancy", "Format deviation"],
    correct: 1,
    explanation: "This is a logical non-sequitur: the model can state rules perfectly but fails to apply them in novel contexts because it's pattern-matching, not reasoning from first principles. The model generates convincing justifications for its incorrect conclusions, making this particularly dangerous.",
    section: "Failures",
  },
  {
    question: "Why is synonym variation across documents an effective evaluation trap?",
    options: ["It makes documents harder to read", "Models may treat different terms for the same concept as distinct entities, leading to double-counting", "It tests spelling ability", "It's mainly a formatting concern"],
    correct: 1,
    explanation: "When different documents use different terms for the same concept (e.g., 'logistics costs' vs 'distribution expenses'), models may fail to recognize the equivalence and double-count or miss connections. This directly tests semantic understanding rather than surface-level text matching.",
    section: "Failures",
  },
  {
    question: "Why is independent verification of the answer key the most important evaluation practice?",
    options: ["It saves time", "Because if the answer key has errors, every model scored against it receives incorrect grades", "It's required by regulations", "It helps the model perform better"],
    correct: 1,
    explanation: "The answer key is the ground truth that all model outputs are measured against. An error in the answer key doesn't just produce one wrong score. It systematically misgrades every model evaluated against it. Verifying through independent computation paths (two different scripts that should produce identical results) catches errors that no amount of manual review would find.",
    section: "Evaluation",
  },
  {
    question: "What does 'atomic rubric criteria' mean?",
    options: ["Very small criteria", "Each criterion tests exactly one thing and is independently verifiable", "Criteria about atomic physics", "Criteria that cannot be subdivided"],
    correct: 1,
    explanation: "Atomic criteria test a single, specific thing: 'Q2 revenue equals $142,500' rather than 'revenue analysis is generally accurate.' This enables precise diagnosis of model failures. You can identify exactly which capabilities are working and which aren't, rather than getting a vague quality score.",
    section: "Evaluation",
  },
  {
    question: "What is RLAIF, and what is its primary trade-off?",
    options: ["RL from Automated Inference Filtering: trades speed for accuracy", "RL from AI Feedback: trades annotation cost for inheriting the judge model's biases", "RL from Augmented Input Features: trades complexity for performance", "RL from Aligned Input Formatting: trades flexibility for consistency"],
    correct: 1,
    explanation: "RLAIF uses AI-generated preferences instead of human judgments, which cuts cost and enables unlimited scale. The trade-off: the AI judge inherits systematic biases and blind spots from its own training. It can match human quality for well-understood tasks but may miss novel failure modes that humans would catch.",
    section: "Alignment",
  },
  {
    question: "Why does the annotation/RLHF market continue to grow despite advances in synthetic data?",
    options: ["Regulation requires it", "Human expertise is still essential for adversarial evaluation, novel failure detection, and quality assurance of AI-generated data", "It's purely inertia", "Synthetic data has been banned"],
    correct: 1,
    explanation: "While synthetic data (RLAIF, self-play) reduces the volume of human annotation needed, humans remain essential for: designing adversarial scenarios that expose unknown failure modes, verifying that evaluation criteria are correct, catching biases that AI judges inherit, and providing the creative adversarial thinking that models can't replicate against themselves.",
    section: "Industry",
  },
  {
    question: "What is the main problem with static benchmarks like MMLU?",
    options: ["They're too expensive", "They saturate (models score 90%+) and may be contaminated by training data, masking true capabilities", "They take too long to run", "They only work for English"],
    correct: 1,
    explanation: "Static benchmarks suffer from two critical issues: saturation (frontier models score so high that they stop discriminating between models) and contamination (benchmark data may appear in training sets, inflating scores). This is why adversarial, dynamically generated evaluations are increasingly important.",
    section: "Evaluation",
  },
  {
    question: "A model uses Q1 actual values in cells labeled 'Q2 Projected.' Which failure pattern is this?",
    options: ["Fabricated details", "Temporal confusion: mixing up time periods", "Format deviation", "Scope creep"],
    correct: 1,
    explanation: "Temporal confusion occurs when the model mixes up time periods, applying data from one quarter/year/period to another. The output looks properly formatted with real numbers, making this hard to catch without systematic verification that checks whether the right values appear in the right temporal context.",
    section: "Failures",
  },
  {
    question: "What is the KL divergence penalty in RLHF, and why is it necessary?",
    options: ["A financial penalty for using too much compute", "A constraint that prevents the model from deviating too far from its SFT baseline, preventing reward hacking", "A metric for measuring hallucination rates", "A loss function for training the reward model"],
    correct: 1,
    explanation: "The KL divergence penalty measures how far the policy has drifted from the reference (SFT) model and penalizes excessive drift. Without it, the model would collapse into a narrow distribution of high-reward outputs (reward hacking), losing general capability and diversity. The KL coefficient controls the trade-off between alignment improvement and capability preservation.",
    section: "Alignment",
  },
  {
    question: "Why is 'confident incorrectness' one of the most dangerous failure modes?",
    options: ["It crashes the model", "It's designed to evade casual review: wrong information presented with no hedging or uncertainty", "It uses too much compute", "It only affects safety-critical applications"],
    correct: 1,
    explanation: "Confident incorrectness is dangerous because RLHF can inadvertently reward confident-sounding responses. The model presents wrong information assertively, with specific details and no hedging. Without systematic verification against source material, these errors look identical to correct answers, making them the hardest failure mode to catch through manual review.",
    section: "Failures",
  },
];

// ─────────────────────────────────────────────
// UTILITY COMPONENTS
// ─────────────────────────────────────────────

function Accordion({ title, children, defaultOpen = false, color = "#818cf8" }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-700/50 rounded-lg overflow-hidden mb-2">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-800/50 transition-colors"
      >
        <span className="text-sm font-medium text-gray-200">{title}</span>
        {open ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
      </button>
      {open && (
        <div className="px-4 pb-4 border-t border-gray-700/30">
          <div className="pt-3 text-sm text-gray-300 leading-relaxed">{children}</div>
        </div>
      )}
    </div>
  );
}

function Badge({ text, color = "#818cf8" }) {
  return (
    <span
      className="inline-block text-xs font-medium px-2 py-0.5 rounded-full"
      style={{ backgroundColor: color + "20", color, border: `1px solid ${color}40` }}
    >
      {text}
    </span>
  );
}

function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
      {subtitle && <p className="text-gray-400 text-sm leading-relaxed max-w-3xl">{subtitle}</p>}
    </div>
  );
}

function Card({ children, className = "", hover = false }) {
  return (
    <div className={`bg-gray-800/60 rounded-lg border border-gray-700/50 p-5 ${hover ? "hover:border-gray-600/50 transition-all cursor-pointer" : ""} ${className}`}>
      {children}
    </div>
  );
}

function ProgressBar({ current, total, color = "#818cf8" }) {
  const pct = Math.round((current / total) * 100);
  return (
    <div className="w-full bg-gray-700/50 rounded-full h-2">
      <div className="h-2 rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  );
}

// ─────────────────────────────────────────────
// SECTION: PIPELINE
// ─────────────────────────────────────────────

function PipelineSection() {
  const [activeStage, setActiveStage] = useState(0);
  const stage = PIPELINE_STAGES[activeStage];

  return (
    <div>
      <SectionHeader
        title="The RLHF Pipeline: Deep Dive"
        subtitle="Each stage of the modern LLM training pipeline, from raw text prediction to aligned, deployed systems. Click any stage to explore its subsections."
      />

      {/* Stage selector */}
      <div className="flex flex-wrap gap-2 mb-6">
        {PIPELINE_STAGES.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setActiveStage(i)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              i === activeStage ? "text-white" : "text-gray-400 bg-gray-800/50 hover:bg-gray-800 hover:text-gray-200"
            }`}
            style={i === activeStage ? { backgroundColor: s.color + "30", color: s.color, border: `1px solid ${s.color}60` } : { border: "1px solid transparent" }}
          >
            <span className="text-xs opacity-60">{s.num}</span>
            {s.title}
          </button>
        ))}
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Stage {activeStage + 1} of {PIPELINE_STAGES.length}</span>
          <span>{stage.title}</span>
        </div>
        <ProgressBar current={activeStage + 1} total={PIPELINE_STAGES.length} color={stage.color} />
      </div>

      {/* Active stage */}
      <div className="rounded-xl border border-gray-700/60 overflow-hidden" style={{ backgroundColor: "#1a1d23" }}>
        <div className="px-6 py-5 border-b border-gray-700/40" style={{ background: `linear-gradient(135deg, ${stage.color}10, transparent)` }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl font-bold" style={{ color: stage.color }}>{stage.num}</span>
            <h3 className="text-xl font-bold text-white">{stage.title}</h3>
          </div>
          <p className="text-gray-300 text-sm">{stage.overview}</p>
        </div>

        <div className="p-6 space-y-2">
          {stage.subsections.map((sub, i) => (
            <Accordion key={i} title={sub.title} defaultOpen={i === 0} color={stage.color}>
              {sub.content}
            </Accordion>
          ))}
        </div>

        <div className="px-6 py-4 border-t border-gray-700/40 flex justify-between">
          <button
            onClick={() => setActiveStage(Math.max(0, activeStage - 1))}
            disabled={activeStage === 0}
            className={`flex items-center gap-1 text-sm px-4 py-2 rounded-lg transition-colors ${activeStage === 0 ? "text-gray-600 cursor-not-allowed" : "text-gray-400 hover:text-white hover:bg-gray-800"}`}
          >
            <ArrowLeft size={14} /> Previous
          </button>
          <button
            onClick={() => setActiveStage(Math.min(PIPELINE_STAGES.length - 1, activeStage + 1))}
            disabled={activeStage === PIPELINE_STAGES.length - 1}
            className={`flex items-center gap-1 text-sm px-4 py-2 rounded-lg transition-colors ${activeStage === PIPELINE_STAGES.length - 1 ? "text-gray-600 cursor-not-allowed" : "text-gray-400 hover:text-white hover:bg-gray-800"}`}
          >
            Next <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SECTION: ALIGNMENT METHODS
// ─────────────────────────────────────────────

function AlignmentSection() {
  const [activeMethod, setActiveMethod] = useState(null);
  const [showComparison, setShowComparison] = useState(false);

  return (
    <div>
      <SectionHeader
        title="Alignment Methods Lab"
        subtitle="The major approaches to aligning language models with human preferences. Each method makes different trade-offs between complexity, compute cost, data requirements, and alignment quality."
      />

      {/* Toggle */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setShowComparison(false)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${!showComparison ? "bg-purple-500/20 text-purple-400 border border-purple-500/40" : "text-gray-400 hover:text-gray-200 border border-transparent"}`}
        >
          Individual Methods
        </button>
        <button
          onClick={() => setShowComparison(true)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${showComparison ? "bg-purple-500/20 text-purple-400 border border-purple-500/40" : "text-gray-400 hover:text-gray-200 border border-transparent"}`}
        >
          Side-by-Side Comparison
        </button>
      </div>

      {showComparison ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-3 px-3 text-gray-400 font-medium">Aspect</th>
                {ALIGNMENT_METHODS.map(m => (
                  <th key={m.id} className="text-left py-3 px-3 font-medium" style={{ color: m.color }}>{m.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: "Year", key: "year" },
                { label: "Requirements", key: "requirements" },
                { label: "Best For", key: "bestFor" },
              ].map((row, i) => (
                <tr key={row.key} className={`border-b border-gray-700/50 ${i % 2 === 0 ? "bg-gray-800/30" : ""}`}>
                  <td className="py-3 px-3 text-gray-400 font-medium">{row.label}</td>
                  {ALIGNMENT_METHODS.map(m => (
                    <td key={m.id} className="py-3 px-3 text-gray-300">{m[row.key]}</td>
                  ))}
                </tr>
              ))}
              <tr className="border-b border-gray-700/50 bg-gray-800/30">
                <td className="py-3 px-3 text-gray-400 font-medium">Pros</td>
                {ALIGNMENT_METHODS.map(m => (
                  <td key={m.id} className="py-3 px-3 text-green-400/80 text-xs">
                    {m.pros.map((p, i) => <div key={i} className="mb-1">+ {p}</div>)}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-gray-700/50">
                <td className="py-3 px-3 text-gray-400 font-medium">Cons</td>
                {ALIGNMENT_METHODS.map(m => (
                  <td key={m.id} className="py-3 px-3 text-red-400/80 text-xs">
                    {m.cons.map((c, i) => <div key={i} className="mb-1">- {c}</div>)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div>
          {/* Method cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
            {ALIGNMENT_METHODS.map((m) => (
              <button
                key={m.id}
                onClick={() => setActiveMethod(activeMethod === m.id ? null : m.id)}
                className={`text-left p-4 rounded-lg border transition-all ${
                  activeMethod === m.id
                    ? "border-opacity-60"
                    : "border-gray-700/50 hover:border-gray-600/50 bg-gray-800/40"
                }`}
                style={activeMethod === m.id ? { borderColor: m.color, backgroundColor: m.color + "10" } : {}}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg font-bold" style={{ color: m.color }}>{m.name}</span>
                  <span className="text-xs text-gray-500">{m.year}</span>
                </div>
                <p className="text-xs text-gray-400">{m.fullName}</p>
                <p className="text-sm text-gray-300 mt-2 line-clamp-2">{m.description}</p>
              </button>
            ))}
          </div>

          {/* Active method detail */}
          {activeMethod && (() => {
            const m = ALIGNMENT_METHODS.find(x => x.id === activeMethod);
            return (
              <Card className="mt-4">
                <div className="flex items-center gap-3 mb-4">
                  <h3 className="text-lg font-bold" style={{ color: m.color }}>{m.name}: {m.fullName}</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <h4 className="text-sm font-semibold text-green-400 mb-2">Advantages</h4>
                    {m.pros.map((p, i) => (
                      <div key={i} className="flex items-start gap-2 mb-1">
                        <Check size={14} className="text-green-400 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-300">{p}</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-red-400 mb-2">Disadvantages</h4>
                    {m.cons.map((c, i) => (
                      <div key={i} className="flex items-start gap-2 mb-1">
                        <X size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-300">{c}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Accordion title="Technical Detail" color={m.color}>
                  {m.techDetail}
                </Accordion>
                <Accordion title="Key Insight" color={m.color}>
                  {m.keyInsight}
                </Accordion>
                <Accordion title="Used By" color={m.color}>
                  {m.usedBy}
                </Accordion>

                <div className="mt-4 p-3 rounded-lg bg-gray-700/30">
                  <p className="text-xs text-gray-400"><span className="font-semibold text-gray-300">Best for:</span> {m.bestFor}</p>
                </div>
              </Card>
            );
          })()}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// SECTION: FAILURE TAXONOMY
// ─────────────────────────────────────────────

function FailureSection() {
  const [activeCategory, setActiveCategory] = useState("reasoning");
  const [activePattern, setActivePattern] = useState(null);
  const category = FAILURE_CATEGORIES.find(c => c.id === activeCategory);

  const difficultyColor = {
    "Easy": "#34d399",
    "Medium": "#fbbf24",
    "Hard": "#f87171",
    "Very Hard": "#ef4444",
    "Variable": "#a78bfa",
  };

  return (
    <div>
      <SectionHeader
        title="Model Failure Taxonomy"
        subtitle="How language models fail in evaluation scenarios. Each pattern includes why it happens, a concrete example, and how to test for it."
      />

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FAILURE_CATEGORIES.map(cat => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => { setActiveCategory(cat.id); setActivePattern(null); }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                activeCategory === cat.id ? "text-white" : "text-gray-400 bg-gray-800/50 hover:bg-gray-800"
              }`}
              style={activeCategory === cat.id ? { backgroundColor: cat.color + "20", color: cat.color, border: `1px solid ${cat.color}50` } : { border: "1px solid transparent" }}
            >
              <Icon size={14} />
              {cat.name}
              <span className="text-xs opacity-50">({cat.patterns.length})</span>
            </button>
          );
        })}
      </div>

      {/* Category description */}
      <Card className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          {(() => { const Icon = category.icon; return <Icon size={18} style={{ color: category.color }} />; })()}
          <h3 className="text-base font-semibold text-white">{category.name}</h3>
        </div>
        <p className="text-sm text-gray-400">{category.description}</p>
      </Card>

      {/* Pattern cards */}
      <div className="space-y-3">
        {category.patterns.map((pattern, i) => (
          <div key={i} className="rounded-lg border border-gray-700/50 overflow-hidden" style={{ backgroundColor: "#1a1d23" }}>
            <button
              onClick={() => setActivePattern(activePattern === i ? null : i)}
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-800/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-white font-medium text-sm">{pattern.name}</span>
                <Badge text={pattern.difficulty} color={difficultyColor[pattern.difficulty]} />
              </div>
              {activePattern === i ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
            </button>

            {activePattern === i && (
              <div className="px-5 pb-5 border-t border-gray-700/30 pt-4 space-y-4">
                <p className="text-sm text-gray-300">{pattern.description}</p>

                <div className="p-4 rounded-lg bg-gray-800/60 border-l-2" style={{ borderColor: category.color }}>
                  <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Why This Happens</h5>
                  <p className="text-sm text-gray-300">{pattern.why}</p>
                </div>

                <div className="p-4 rounded-lg bg-gray-800/60 border-l-2 border-yellow-500/50">
                  <h5 className="text-xs font-semibold text-yellow-400/80 uppercase tracking-wider mb-2">Example</h5>
                  <p className="text-sm text-gray-300 italic">{pattern.example}</p>
                </div>

                <div className="p-4 rounded-lg bg-gray-800/60 border-l-2 border-green-500/50">
                  <h5 className="text-xs font-semibold text-green-400/80 uppercase tracking-wider mb-2">How to Detect / Test For It</h5>
                  <p className="text-sm text-gray-300">{pattern.detection}</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="mt-6 p-4 rounded-lg bg-gray-800/40 border border-gray-700/40">
        <p className="text-xs text-gray-500">
          Total failure patterns cataloged: {FAILURE_CATEGORIES.reduce((sum, c) => sum + c.patterns.length, 0)} across {FAILURE_CATEGORIES.length} categories.
          Patterns are based on published research and observed model behavior in adversarial evaluation scenarios.
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SECTION: EVALUATION DESIGN
// ─────────────────────────────────────────────

function EvalDesignSection() {
  const [activeTab, setActiveTab] = useState("principles");

  return (
    <div>
      <SectionHeader
        title="Evaluation Design"
        subtitle="Principles, techniques, and practical guidance for designing evaluations that meaningfully test model capabilities. Evaluation design is the most human-dependent skill in the AI training pipeline."
      />

      <div className="flex gap-2 mb-6">
        {[
          { id: "principles", label: "Core Principles" },
          { id: "techniques", label: "Techniques & Traps" },
          { id: "workflow", label: "Design Workflow" },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id ? "bg-green-500/20 text-green-400 border border-green-500/40" : "text-gray-400 hover:text-gray-200 border border-transparent"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "principles" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EVAL_PRINCIPLES.map((p, i) => {
            const Icon = p.icon;
            return (
              <Card key={i}>
                <div className="flex items-center gap-2 mb-3">
                  <Icon size={18} className="text-green-400" />
                  <h4 className="text-sm font-semibold text-white">{p.title}</h4>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">{p.description}</p>
              </Card>
            );
          })}
        </div>
      )}

      {activeTab === "techniques" && (
        <div className="space-y-3">
          {EVAL_TECHNIQUES.map((t, i) => (
            <Accordion key={i} title={`${t.name} -${t.category}`} color="#34d399">
              <div className="space-y-3">
                <p>{t.description}</p>
                <div className="p-3 rounded bg-gray-800/60 border-l-2 border-green-500/50">
                  <h5 className="text-xs font-semibold text-green-400/80 uppercase tracking-wider mb-1">Implementation</h5>
                  <p className="text-gray-300">{t.implementation}</p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-gray-500">Tests: <span className="text-gray-300">{t.whatItTests}</span></span>
                  <Badge text={t.difficulty} color={
                    t.difficulty === "Easy" ? "#34d399" :
                    t.difficulty === "Medium" ? "#fbbf24" :
                    t.difficulty === "Hard" ? "#f87171" : "#ef4444"
                  } />
                </div>
              </div>
            </Accordion>
          ))}
        </div>
      )}

      {activeTab === "workflow" && (
        <div className="space-y-4">
          {[
            {
              step: "1",
              title: "Scenario Blueprint",
              description: "Start with the end in mind. Define the professional context, the role the model will play, and the specific capabilities you want to test. Map out every trap and difficulty before writing any code or content. Document synonym mappings, cross-document conflicts, impossible combinations, and constraint hierarchies. This blueprint is the specification for everything that follows.",
            },
            {
              step: "2",
              title: "Build the Answer Key First",
              description: "Before creating any scenario materials, build the verified answer key. Define raw data constants and compute every derived value deterministically. This inverts the typical workflow (scenario first, answers later) but ensures the answer key is provably correct. If you can't compute the answer programmatically, the evaluation criteria may be too subjective.",
            },
            {
              step: "3",
              title: "Independent Verification",
              description: "Build a completely separate computation path that recalculates every value from scratch. Run assertions comparing the two paths. If they disagree, you have a bug in one of them. This catches errors that no amount of manual review would find. Aim for 50+ assertions covering every derived value in the answer key.",
            },
            {
              step: "4",
              title: "Generate Materials Programmatically",
              description: "Create all input files (spreadsheets, documents, CSVs) programmatically from the verified raw data. This ensures internal consistency: every file is generated from the same source of truth. Apply terminology variation, formatting differences, and authority levels as designed in the blueprint. Manual file creation introduces transcription errors.",
            },
            {
              step: "5",
              title: "Build the Golden Deliverable",
              description: "Construct the reference answer directly from the computation engine's outputs. Every number in the golden traces back to the verified engine. The golden inherits the engine's accuracy, making it provably correct. This is what the model's output will be compared against.",
            },
            {
              step: "6",
              title: "Extract the Rubric",
              description: "Programmatically extract atomic criteria from the verified golden deliverable. Each criterion should test one specific thing and reference a verified value. Run gap analysis against any auto-generated rubric to ensure complete coverage. Add negative-weight criteria for known model failure modes (hallucination, scope creep, format deviation).",
            },
            {
              step: "7",
              title: "Final Quality Check",
              description: "Run the full verification suite: 200+ value-by-value checks across all deliverables. Score the golden against its own rubric (should achieve 95%+). Verify every planned trap is present and testable. Confirm that the rubric catches the specific failure modes the scenario was designed to test. The evaluation doesn't ship until everything passes.",
            },
          ].map((step, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400 font-bold text-sm">
                {step.step}
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-white mb-1">{step.title}</h4>
                <p className="text-sm text-gray-300 leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// SECTION: INDUSTRY
// ─────────────────────────────────────────────

function IndustrySection() {
  const [activeCompany, setActiveCompany] = useState(null);

  return (
    <div>
      <SectionHeader
        title="Industry Landscape"
        subtitle="The ecosystem of companies building, training, evaluating, and deploying AI models. Understanding who the players are and what they need helps contextualize where evaluation design fits in the market."
      />

      {/* Market stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {MARKET_STATS.map((stat, i) => (
          <Card key={i} className="text-center">
            <p className="text-xl font-bold text-yellow-400">{stat.value}</p>
            <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Companies */}
      <h3 className="text-base font-semibold text-white mb-4">Key Companies</h3>
      <div className="space-y-3">
        {INDUSTRY_COMPANIES.map((company, i) => (
          <div key={i} className="rounded-lg border border-gray-700/50 overflow-hidden" style={{ backgroundColor: "#1a1d23" }}>
            <button
              onClick={() => setActiveCompany(activeCompany === i ? null : i)}
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-800/30 transition-colors"
            >
              <div>
                <span className="text-white font-medium">{company.name}</span>
                <span className="text-xs text-gray-500 ml-2">{company.category}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-yellow-400/70">{company.revenue}</span>
                {activeCompany === i ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
              </div>
            </button>

            {activeCompany === i && (
              <div className="px-5 pb-5 border-t border-gray-700/30 pt-4 space-y-3">
                <p className="text-sm text-gray-300">{company.description}</p>
                <div className="p-3 rounded bg-gray-800/60">
                  <h5 className="text-xs font-semibold text-yellow-400/80 uppercase tracking-wider mb-1">Notable</h5>
                  <p className="text-sm text-gray-300">{company.notable}</p>
                </div>
                <div className="p-3 rounded bg-gray-800/60">
                  <h5 className="text-xs font-semibold text-blue-400/80 uppercase tracking-wider mb-1">Why It Matters for Evaluation</h5>
                  <p className="text-sm text-gray-300">{company.relevance}</p>
                </div>
                <p className="text-xs text-gray-500">Founded: {company.founded}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Career paths */}
      <h3 className="text-base font-semibold text-white mt-8 mb-4">Career Paths in AI Evaluation</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            title: "Evaluation Task Designer",
            description: "Design adversarial evaluation scenarios that test specific model capabilities. Requires creativity, domain knowledge, and understanding of how models fail. The most directly applicable role for people with hands-on eval experience.",
            demand: "High and growing",
          },
          {
            title: "RLHF Data Specialist",
            description: "Create demonstration data for SFT and preference labels for RLHF. Requires strong writing ability and calibrated judgment. Scale AI, Surge AI, and Mercor are the primary employers.",
            demand: "Very high (billions in market cap)",
          },
          {
            title: "Red Team Specialist",
            description: "Adversarial testing focused on safety. Requires creative adversarial thinking and understanding of attack vectors. Anthropic, OpenAI, and specialized firms hire for this. Domain expertise (medical, legal, financial) is especially valuable.",
            demand: "Growing rapidly with regulation",
          },
          {
            title: "Evaluation Engineer / ML Engineer",
            description: "Build evaluation infrastructure: automated test suites, programmatic scenario generation, scoring systems, and monitoring dashboards. Combines ML knowledge with software engineering. Companies like Patronus AI focus on this.",
            demand: "High at AI companies and enterprises",
          },
        ].map((path, i) => (
          <Card key={i}>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-white">{path.title}</h4>
              <Badge text={path.demand} color="#fbbf24" />
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">{path.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SECTION: QUIZ
// ─────────────────────────────────────────────

function QuizSection() {
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showResults, setShowResults] = useState(false);

  const q = QUIZ_QUESTIONS[currentQ];
  const total = QUIZ_QUESTIONS.length;

  const handleSelect = (idx) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    const correct = idx === q.correct;
    if (correct) setScore(s => s + 1);
    setAnswers(a => [...a, { question: currentQ, selected: idx, correct }]);
  };

  const handleNext = () => {
    if (currentQ >= total - 1) {
      setShowResults(true);
      return;
    }
    setCurrentQ(c => c + 1);
    setSelected(null);
    setAnswered(false);
  };

  const handleRestart = () => {
    setCurrentQ(0);
    setSelected(null);
    setAnswered(false);
    setScore(0);
    setAnswers([]);
    setShowResults(false);
  };

  if (showResults) {
    const pct = Math.round((score / total) * 100);
    return (
      <div>
        <SectionHeader title="Results" subtitle="Here's how you did across all sections." />

        <Card className="text-center mb-6">
          <p className="text-5xl font-bold mb-2" style={{ color: pct >= 80 ? "#34d399" : pct >= 60 ? "#fbbf24" : "#f87171" }}>
            {score}/{total}
          </p>
          <p className="text-gray-400">{pct}% correct</p>
          <p className="text-sm text-gray-500 mt-2">
            {pct >= 90 ? "Excellent. You have a strong grasp of the RLHF pipeline and evaluation design." :
             pct >= 70 ? "Solid understanding. Review the sections where you missed questions to fill in gaps." :
             pct >= 50 ? "Good foundation. Spend more time with the Pipeline and Failure Taxonomy sections." :
             "Keep learning. Revisit each section and focus on understanding the 'why' behind each concept."}
          </p>
        </Card>

        {/* Per-section breakdown */}
        <div className="space-y-2 mb-6">
          {["Pipeline", "Alignment", "Failures", "Evaluation", "Industry"].map(section => {
            const sectionQs = QUIZ_QUESTIONS.map((q, i) => ({ ...q, idx: i })).filter(q => q.section === section);
            const sectionCorrect = answers.filter((a, i) => QUIZ_QUESTIONS[i].section === section && a.correct).length;
            return sectionQs.length > 0 ? (
              <div key={section} className="flex items-center gap-3 p-3 bg-gray-800/40 rounded-lg">
                <span className="text-sm text-gray-300 w-24">{section}</span>
                <div className="flex-1"><ProgressBar current={sectionCorrect} total={sectionQs.length} color={sectionCorrect === sectionQs.length ? "#34d399" : "#fbbf24"} /></div>
                <span className="text-xs text-gray-400">{sectionCorrect}/{sectionQs.length}</span>
              </div>
            ) : null;
          })}
        </div>

        {/* Review wrong answers */}
        {answers.filter(a => !a.correct).length > 0 && (
          <div>
            <h3 className="text-base font-semibold text-white mb-3">Review Missed Questions</h3>
            <div className="space-y-3">
              {answers.filter(a => !a.correct).map((a, i) => {
                const question = QUIZ_QUESTIONS[a.question];
                return (
                  <Card key={i}>
                    <p className="text-sm text-white mb-2">{question.question}</p>
                    <div className="flex items-center gap-2 mb-1">
                      <XCircle size={14} className="text-red-400" />
                      <span className="text-sm text-red-400">Your answer: {question.options[a.selected]}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 size={14} className="text-green-400" />
                      <span className="text-sm text-green-400">Correct: {question.options[question.correct]}</span>
                    </div>
                    <p className="text-xs text-gray-400">{question.explanation}</p>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        <button onClick={handleRestart} className="mt-6 flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/40 text-sm font-medium hover:bg-blue-500/30 transition-colors">
          <RefreshCw size={14} /> Retake Quiz
        </button>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        title="Knowledge Check"
        subtitle={`Test your understanding of the RLHF pipeline, alignment methods, failure modes, and evaluation design. ${total} questions across all sections.`}
      />

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Question {currentQ + 1} of {total}</span>
          <span>{score} correct so far</span>
        </div>
        <ProgressBar current={currentQ + 1} total={total} color="#60a5fa" />
      </div>

      <Card>
        <Badge text={q.section} color="#60a5fa" />
        <p className="text-base text-white font-medium mt-3 mb-5">{q.question}</p>

        <div className="space-y-2">
          {q.options.map((opt, i) => {
            let style = "border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/30";
            if (answered) {
              if (i === q.correct) style = "border-green-500/50 bg-green-500/10";
              else if (i === selected && i !== q.correct) style = "border-red-500/50 bg-red-500/10";
              else style = "border-gray-700/30 opacity-50";
            }

            return (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                disabled={answered}
                className={`w-full text-left p-3 rounded-lg border text-sm transition-all ${style}`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full border border-gray-600 flex items-center justify-center text-xs text-gray-400 flex-shrink-0">
                    {answered && i === q.correct ? <Check size={12} className="text-green-400" /> :
                     answered && i === selected ? <X size={12} className="text-red-400" /> :
                     String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-gray-200">{opt}</span>
                </div>
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="mt-4 p-4 rounded-lg bg-gray-800/60 border-l-2 border-blue-500/50">
            <p className="text-sm text-gray-300">{q.explanation}</p>
          </div>
        )}

        {answered && (
          <button
            onClick={handleNext}
            className="mt-4 flex items-center gap-1 px-4 py-2 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/40 text-sm font-medium hover:bg-blue-500/30 transition-colors"
          >
            {currentQ >= total - 1 ? "See Results" : "Next Question"} <ArrowRight size={14} />
          </button>
        )}
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────

export default function RLHFEvaluationLab() {
  const [activeSection, setActiveSection] = useState("pipeline");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const renderSection = () => {
    switch (activeSection) {
      case "pipeline": return <PipelineSection />;
      case "alignment": return <AlignmentSection />;
      case "failures": return <FailureSection />;
      case "evaldesign": return <EvalDesignSection />;
      case "industry": return <IndustrySection />;
      case "quiz": return <QuizSection />;
      default: return <PipelineSection />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? "w-56" : "w-14"} flex-shrink-0 border-r border-gray-800 bg-gray-900/80 transition-all duration-300 flex flex-col`}>
        <div className="p-3 border-b border-gray-800">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-400 hover:text-white transition-colors">
            {sidebarOpen ? (
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-blue-400" />
                <span className="text-sm font-bold text-white">RLHF Lab</span>
              </div>
            ) : (
              <Sparkles size={18} className="text-blue-400" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-2 space-y-1">
          {SECTIONS.map(section => {
            const Icon = section.icon;
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive ? "font-medium" : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/50"
                }`}
                style={isActive ? { backgroundColor: section.color + "15", color: section.color } : {}}
                title={!sidebarOpen ? section.label : undefined}
              >
                <Icon size={16} className="flex-shrink-0" />
                {sidebarOpen && <span className="truncate">{section.label}</span>}
              </button>
            );
          })}
        </nav>

        {sidebarOpen && (
          <div className="p-3 border-t border-gray-800">
            <p className="text-xs text-gray-600 leading-relaxed">
              Interactive guide to the RLHF pipeline, alignment methods, and evaluation design.
            </p>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-8">
          {renderSection()}
        </div>
      </div>
    </div>
  );
}
