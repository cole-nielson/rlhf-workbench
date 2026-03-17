export type ModelInfo = {
  id: string;
  name: string;
  provider: string;
  description: string;
};

/** Static model list — enriched at runtime by useModelInfo */
export const MODELS: ModelInfo[] = [
  {
    id: "minimax/minimax-m2.5",
    name: "MiniMax M2.5",
    provider: "MiniMax",
    description: "MiniMax's latest large language model",
  },
  {
    id: "stepfun/step-3.5-flash:free",
    name: "Step 3.5 Flash",
    provider: "StepFun",
    description: "StepFun's fast free-tier model",
  },
  {
    id: "deepseek/deepseek-v3.2",
    name: "DeepSeek V3.2",
    provider: "DeepSeek",
    description: "DeepSeek's latest V3 series model",
  },
  {
    id: "anthropic/claude-sonnet-4.6",
    name: "Claude Sonnet 4.6",
    provider: "Anthropic",
    description: "Anthropic's balanced performance model",
  },
  {
    id: "moonshotai/kimi-k2.5",
    name: "Kimi K2.5",
    provider: "MoonshotAI",
    description: "MoonshotAI's advanced reasoning model",
  },
  {
    id: "x-ai/grok-4.1-fast",
    name: "Grok 4.1 Fast",
    provider: "xAI",
    description: "xAI's fast inference model",
  },
  {
    id: "anthropic/claude-haiku-4.5",
    name: "Claude Haiku 4.5",
    provider: "Anthropic",
    description: "Anthropic's fast, lightweight model",
  },
  {
    id: "nvidia/nemotron-3-super-120b-a12b:free",
    name: "Nemotron 3 Super",
    provider: "NVIDIA",
    description: "NVIDIA's 120B parameter free-tier model",
  },
];
