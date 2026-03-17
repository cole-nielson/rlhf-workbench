export type AlignmentMethod = {
  id: string;
  name: string;
  fullName: string;
  year: string;
  color: string;
  description: string;
  pros: string[];
  cons: string[];
  requirements: string;
  bestFor: string;
  techDetail: string;
  keyInsight: string;
  usedBy: string;
};

export const ALIGNMENT_METHODS: AlignmentMethod[] = [
  {
    id: "ppo",
    name: "PPO",
    fullName: "Proximal Policy Optimization",
    year: "2017 / applied to LLMs 2022",
    color: "#6366f1",
    description:
      "The original RLHF algorithm. Uses a reward model and reinforcement learning to optimize the policy with clipped updates that prevent training instability.",
    pros: [
      "Most theoretically grounded",
      "Battle-tested at scale (ChatGPT, Claude)",
      "Fine-grained control over optimization",
      "Can use process reward models",
    ],
    cons: [
      "Four models in memory simultaneously",
      "Complex to implement and debug",
      "Sensitive to hyperparameters",
      "Reward hacking if not carefully tuned",
    ],
    requirements:
      "SFT model + trained reward model + critic model + reference model",
    bestFor:
      "Frontier model development where maximum control is needed and compute is abundant",
    techDetail:
      "PPO uses a clipped surrogate objective: L = min(r_t * A_t, clip(r_t, 1-epsilon, 1+epsilon) * A_t) where r_t is the probability ratio and A_t is the advantage. The clipping prevents destructively large policy updates. A KL penalty term is added to prevent divergence from the reference policy.",
    keyInsight:
      "PPO's strength is stability. By limiting how much the policy can change per step, it avoids the catastrophic forgetting and mode collapse that plague simpler RL methods. The cost is speed: each update is small.",
    usedBy:
      "OpenAI (InstructGPT, ChatGPT), Anthropic (early Claude models), DeepMind",
  },
  {
    id: "dpo",
    name: "DPO",
    fullName: "Direct Preference Optimization",
    year: "2023",
    color: "#a855f7",
    description:
      "Eliminates the reward model by reformulating alignment as a classification problem on preference pairs. Much simpler than PPO with comparable results.",
    pros: [
      "No reward model needed",
      "Simpler implementation",
      "More stable training",
      "Lower compute requirements",
    ],
    cons: [
      "Less fine-grained control",
      "Can overfit to preference data",
      "Offline only (uses fixed dataset)",
      "Struggles with complex preference distributions",
    ],
    requirements: "SFT model + preference dataset + reference model",
    bestFor:
      "Most practical applications. Default choice when you want strong alignment without PPO's complexity",
    techDetail:
      "DPO shows that the optimal policy under the RLHF objective has a closed-form solution: pi*(y|x) proportional to pi_ref(y|x) * exp(r(x,y)/beta). This means you can skip reward model training entirely and directly optimize the policy using a binary cross-entropy loss on preference pairs.",
    keyInsight:
      "DPO's insight is that you do not need an explicit reward model because the optimal policy is already an implicit reward model. The preference data contains enough information to directly adjust the policy. This eliminates an entire stage of the pipeline and its associated failure modes.",
    usedBy:
      "Meta (Llama 3), Mistral, most open-source alignment projects, increasingly adopted by frontier labs",
  },
  {
    id: "grpo",
    name: "GRPO",
    fullName: "Group Relative Policy Optimization",
    year: "2024",
    color: "#e11d48",
    description:
      "Generates multiple completions per prompt and uses the group's relative performance as the optimization signal. Eliminates the critic model from PPO.",
    pros: [
      "No critic model needed",
      "Natural advantage estimation",
      "Efficient for reasoning tasks",
      "Can use verifiable rewards",
    ],
    cons: [
      "Newer, less battle-tested",
      "Requires generating multiple completions",
      "Group size is a new hyperparameter",
      "May not generalize to all tasks",
    ],
    requirements:
      "SFT model + reward signal (RM or verifiable) + reference model",
    bestFor:
      "Reasoning-heavy tasks, mathematical problem solving, and scenarios where answer correctness can be verified",
    techDetail:
      "For each prompt, GRPO samples a group of completions {o1...oG}. The advantage for each completion is computed relative to the group mean: A_i = (r_i - mean(r)) / std(r). This eliminates the need for a trained critic model. The policy is updated using these group-normalized advantages with a clipped objective similar to PPO.",
    keyInsight:
      "GRPO's idea is that you do not need a separate value model to estimate advantages. You can estimate them empirically from a batch of the policy's own outputs. DeepSeek-R1-Zero showed this can develop reasoning abilities from scratch without any SFT stage, using only math verification as the reward signal.",
    usedBy:
      "DeepSeek (R1, R1-Zero), emerging adoption in reasoning-focused applications",
  },
  {
    id: "rlaif",
    name: "RLAIF",
    fullName: "RL from AI Feedback",
    year: "2023-2024",
    color: "#f59e0b",
    description:
      "Uses AI-generated preferences instead of human judgments. A strong model evaluates and ranks outputs, providing the training signal for alignment.",
    pros: [
      "Much cheaper than human annotation",
      "Scales without human bottleneck",
      "Consistent (no inter-annotator disagreement)",
      "Can generate unlimited preference data",
    ],
    cons: [
      "Inherits the judge model's biases",
      "Circular: AI aligning AI",
      "May not catch novel failure modes",
      "Quality ceiling limited by the judge model",
    ],
    requirements:
      "SFT model + strong judge model + optional human spot-checks",
    bestFor:
      "Scaling alignment data generation, initial alignment rounds, and domains where human annotation is prohibitively expensive",
    techDetail:
      "The judge model (often a frontier model like GPT-4 or Claude) evaluates pairs of completions and generates preference labels. These can be simple A/B choices or detailed critiques with chain-of-thought reasoning. Constitutional AI extends this by having the model self-evaluate against explicit principles, then revise its own outputs before the preference data is generated.",
    keyInsight:
      "RLAIF works because strong models can often spot quality differences in outputs even when they cannot consistently produce optimal outputs themselves. Google DeepMind showed RLAIF matches RLHF quality for summarization. The open question: if AI can evaluate AI outputs well enough to train on, why do we need human evaluators? Because AI judges inherit systematic blind spots that only human-designed adversarial evaluation can catch.",
    usedBy:
      "Google DeepMind, Anthropic (Constitutional AI), increasingly common as a supplement to human feedback",
  },
  {
    id: "orpo",
    name: "ORPO",
    fullName: "Odds Ratio Preference Optimization",
    year: "2024",
    color: "#10b981",
    description:
      "Combines SFT and preference alignment into a single training stage. No separate SFT step or reference model needed.",
    pros: [
      "Single-stage training",
      "No reference model required",
      "Simpler than DPO",
      "Efficient compute usage",
    ],
    cons: [
      "Very new, limited validation",
      "May sacrifice SFT quality",
      "Less control over alignment strength",
      "Limited to offline preference data",
    ],
    requirements: "Pretrained model + preference dataset (that's it)",
    bestFor:
      "Resource-constrained settings where simplicity and efficiency are paramount",
    techDetail:
      "ORPO modifies the standard SFT loss by adding an odds ratio-based penalty that pushes down the probability of dispreferred responses. The loss combines: (1) standard NLL loss on preferred responses (SFT signal) and (2) a log odds ratio term that contrasts preferred and dispreferred responses. This creates a single training objective that simultaneously teaches instruction following and alignment.",
    keyInsight:
      "ORPO questions whether SFT and alignment need to be separate stages. By combining them, it avoids the 'alignment tax' (degradation of general capabilities during RLHF) and reduces total training time. However, it is so new that long-term results and failure modes are not yet well understood.",
    usedBy:
      "Emerging research adoption, not yet widely deployed in production",
  },
];
