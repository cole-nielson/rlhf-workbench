export type IndustryCompany = {
  name: string;
  category: string;
  description: string;
  revenue: string;
  notable: string;
  founded: string;
  relevance: string;
};

export type MarketStat = {
  label: string;
  value: string;
};

export type CareerPath = {
  title: string;
  description: string;
  demand: string;
};

export const INDUSTRY_COMPANIES: IndustryCompany[] = [
  {
    name: "Scale AI",
    category: "Data Labeling & RLHF Platform",
    description:
      "The largest company in AI data infrastructure. Provides labeling, RLHF, evaluation, and red teaming services for frontier AI labs and enterprises.",
    revenue: "~$750M ARR (2023), significant growth since",
    notable:
      "Meta invested $15B for 49% stake in 2025. This shifted Scale from a neutral platform to Meta-aligned, pushing some customers to look elsewhere. Previously served OpenAI, Anthropic, Google, and most major AI companies.",
    founded: "2016",
    relevance:
      "Primary employer of RLHF annotators and evaluation designers. Their work directly feeds into the training pipelines of frontier models.",
  },
  {
    name: "Surge AI",
    category: "Data Labeling & RLHF Platform",
    description:
      "Bootstrapped competitor to Scale AI that has grown rapidly, especially after Scale's Meta deal. Focuses on high-quality human data for AI training and evaluation.",
    revenue: "Surpassed $1B ARR (2025), profitable",
    notable:
      "Sought $1B fundraise at $25B+ valuation in 2025. Capitalized on customer exodus from Scale AI post-Meta deal. Bootstrapped to profitability before any external funding.",
    founded: "2020",
    relevance:
      "Growing platform for RLHF and evaluation work. Their growth reflects the large demand for human AI training data.",
  },
  {
    name: "Anthropic",
    category: "Frontier AI Lab",
    description:
      "AI safety research company and developer of Claude. Pioneered Constitutional AI (RLAIF) and extensive red teaming practices. Strong emphasis on evaluation and alignment research.",
    revenue: "$900M+ ARR (2024)",
    notable:
      "Constitutional AI approach reduces reliance on human preference data by having models self-evaluate against explicit principles. Published extensively on red teaming and evaluation methodology. Claude Code enables AI-assisted development workflows.",
    founded: "2021",
    relevance:
      "Both a consumer of evaluation data (needs evals for Claude) and a producer of evaluation methodology (publishes research on how to evaluate models effectively).",
  },
  {
    name: "OpenAI",
    category: "Frontier AI Lab",
    description:
      "Creator of GPT-4, ChatGPT, and the original RLHF-applied-to-LLMs approach with InstructGPT. Pioneered many of the techniques that define modern alignment.",
    revenue: "$4B+ ARR (2024)",
    notable:
      "Published the InstructGPT paper that popularized RLHF for LLMs. Developed process reward models for improved reasoning evaluation. o1 and o3 models pioneered inference-time compute scaling.",
    founded: "2015",
    relevance:
      "Defined many of the evaluation standards and training methodologies used across the industry. Their model capabilities set the bar that evaluation scenarios must be designed to test.",
  },
  {
    name: "Patronus AI",
    category: "AI Evaluation & Testing",
    description:
      "Specialized platform for LLM evaluation, testing, and monitoring. Provides automated evaluation tools, benchmarks, and production monitoring for AI applications.",
    revenue: "Venture-backed, growing",
    notable:
      "Developed SimpleSafetyTests and FinanceBench. Focus on domain-specific evaluation for regulated industries (finance, healthcare, legal). Offers LLM-as-judge evaluation at scale.",
    founded: "2023",
    relevance:
      "Part of a growing category of companies focused on AI evaluation rather than training data. Their growth shows evaluation is becoming a standalone market.",
  },
  {
    name: "Mercor",
    category: "AI Talent & Data Platform",
    description:
      "Talent network that connects skilled human annotators with AI companies needing data labeling, RLHF, and evaluation work.",
    revenue: "$450M revenue run-rate (mid-2025)",
    notable:
      "Rapid growth demonstrates the demand for human talent in AI training. Positions itself as a marketplace for AI work rather than a managed service.",
    founded: "2023",
    relevance:
      "One of several platforms connecting individual contributors (like evaluation designers) with AI companies that need their work.",
  },
];

export const MARKET_STATS: MarketStat[] = [
  { label: "Annotation Market (2030 projected)", value: "$17-29B" },
  { label: "RLHF Enterprise Adoption (2025)", value: "70%" },
  { label: "DPO Adoption Growth (2024-2025)", value: "+45%" },
  { label: "Surge AI Valuation (2025)", value: "$25B+" },
];

export const CAREER_PATHS: CareerPath[] = [
  {
    title: "Evaluation Task Designer",
    description:
      "Design adversarial evaluation scenarios that test specific model capabilities. Requires creativity, domain knowledge, and understanding of how models fail. The most directly applicable role for people with hands-on eval experience.",
    demand: "High and growing",
  },
  {
    title: "RLHF Data Specialist",
    description:
      "Create demonstration data for SFT and preference labels for RLHF. Requires strong writing ability and calibrated judgment. Scale AI, Surge AI, and Mercor are the primary employers.",
    demand: "Very high (billions in market cap)",
  },
  {
    title: "Red Team Specialist",
    description:
      "Adversarial testing focused on safety. Requires creative adversarial thinking and understanding of attack vectors. Anthropic, OpenAI, and specialized firms hire for this. Domain expertise (medical, legal, financial) is especially valuable.",
    demand: "Growing rapidly with regulation",
  },
  {
    title: "Evaluation Engineer / ML Engineer",
    description:
      "Build evaluation infrastructure: automated test suites, programmatic scenario generation, scoring systems, and monitoring dashboards. Combines ML knowledge with software engineering. Companies like Patronus AI focus on this.",
    demand: "High at AI companies and enterprises",
  },
];
