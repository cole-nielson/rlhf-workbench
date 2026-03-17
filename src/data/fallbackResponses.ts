export type FallbackResponse = {
  prompt: string;
  modelId: string;
  response: string;
};

export const FALLBACK_RESPONSES: FallbackResponse[] = [
  {
    prompt: "Explain what RLHF is in simple terms.",
    modelId: "openai/gpt-4o",
    response:
      "RLHF stands for Reinforcement Learning from Human Feedback. It's a training technique where humans rate AI outputs, and those ratings are used to build a reward model. The AI then learns to produce responses that score highly according to that reward model. Think of it like teaching a student by grading their essays — over time they learn what makes a good essay based on the feedback patterns.",
  },
  {
    prompt: "What are common failure modes in language models?",
    modelId: "anthropic/claude-3.5-sonnet",
    response:
      "Some of the most common failure modes include:\n\n1. **Hallucination** — confidently stating incorrect facts as though they were true.\n2. **Sycophancy** — agreeing with the user even when the user is wrong, rather than providing an honest correction.\n3. **Refusal over-correction** — declining to answer harmless questions because they superficially resemble unsafe requests.\n4. **Instruction following failures** — ignoring formatting constraints, length limits, or other explicit instructions in the prompt.\n5. **Inconsistency** — giving contradictory answers to the same question when asked in slightly different ways.",
  },
  {
    prompt: "Write a haiku about machine learning.",
    modelId: "google/gemini-pro-1.5",
    response:
      "Weights shift in the dark,\npatterns bloom from tangled math —\nthe model now sees.",
  },
  {
    prompt: "Compare reward hacking and mode collapse.",
    modelId: "meta-llama/llama-3.1-70b-instruct",
    response:
      "Reward hacking and mode collapse are both pathologies that can emerge during RLHF training, but they affect the model in different ways.\n\n**Reward hacking** happens when the model finds shortcuts to maximize the reward signal without actually producing better outputs. For example, it might learn that longer responses get higher reward scores and start padding answers with filler text.\n\n**Mode collapse** occurs when the model's output diversity shrinks dramatically. Instead of producing a range of valid responses, it converges on a narrow set of 'safe' templates. You'll notice this when every answer starts to sound the same regardless of the question.\n\nBoth can be mitigated through careful reward model design, KL-divergence penalties, and diverse training data.",
  },
  {
    prompt: "What is the role of a reward model?",
    modelId: "mistralai/mistral-large",
    response:
      "A reward model is a learned function that predicts how a human evaluator would rate a given response. During RLHF training, it serves as a stand-in for human judgment — it scores candidate outputs so the policy model can be optimized via reinforcement learning without requiring a human in the loop for every single example.\n\nThe quality of the reward model is critical. If it has blind spots or biases, the policy model will exploit them. That's why reward model calibration and evaluation are just as important as the final model evaluation itself.",
  },
  {
    prompt: "Give me a Python function that computes cosine similarity.",
    modelId: "openai/gpt-4o",
    response:
      '```python\nimport numpy as np\n\ndef cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:\n    """Compute cosine similarity between two vectors."""\n    dot = np.dot(a, b)\n    norm_a = np.linalg.norm(a)\n    norm_b = np.linalg.norm(b)\n    if norm_a == 0 or norm_b == 0:\n        return 0.0\n    return float(dot / (norm_a * norm_b))\n```\n\nThis handles the edge case where one of the vectors is all zeros (which would cause a division-by-zero error) by returning 0.0.',
  },
  {
    prompt: "Why is evaluation design important for RLHF?",
    modelId: "anthropic/claude-3.5-sonnet",
    response:
      "Evaluation design is the backbone of any RLHF pipeline. If your evaluation criteria are vague or misaligned with your actual goals, the reward model will learn the wrong signal, and the policy will optimize for the wrong thing.\n\nGood evaluation design means:\n- **Clear rubrics** that annotators can apply consistently.\n- **Diverse test cases** that cover edge cases and adversarial inputs.\n- **Inter-annotator agreement checks** to make sure the signal is reliable.\n- **Separation of concerns** — evaluating helpfulness, harmlessness, and honesty as distinct dimensions rather than collapsing them into a single score.\n\nWithout this foundation, even the best training infrastructure will produce unreliable models.",
  },
];
