import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Swords,
  ClipboardCheck,
  Search,
  GitBranch,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";

/* ------------------------------------------------------------------ */
/*  Animation variants                                                 */
/* ------------------------------------------------------------------ */

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.3, ease: "easeOut" as const },
  }),
};

/* ------------------------------------------------------------------ */
/*  Tool card data                                                     */
/* ------------------------------------------------------------------ */

interface ToolCard {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  href: string;
}

const tools: ToolCard[] = [
  {
    title: "Model Arena",
    icon: Swords,
    color: "#6366f1",
    description:
      "Compare AI models side-by-side with blind voting, just like real RLHF preference data collection.",
    href: "/arena",
  },
  {
    title: "Evaluation Builder",
    icon: ClipboardCheck,
    color: "#8b5cf6",
    description:
      "Design scoring rubrics and evaluate model outputs against your own criteria.",
    href: "/evaluation",
  },
  {
    title: "Failure Detective",
    icon: Search,
    color: "#f87171",
    description:
      "Spot failure patterns in model outputs. Test your ability to catch what went wrong.",
    href: "/detective",
  },
  {
    title: "Alignment Explorer",
    icon: GitBranch,
    color: "#a855f7",
    description:
      "See how PPO, DPO, GRPO, and other methods shape model behavior differently.",
    href: "/alignment",
  },
];

/* ------------------------------------------------------------------ */
/*  Stat callouts                                                      */
/* ------------------------------------------------------------------ */

const stats = [
  "8-stage pipeline breakdown",
  "21 failure patterns cataloged",
  "5 alignment methods compared",
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  return (
    <div className="relative w-full overflow-hidden">
      {/* ---------- Hero ---------- */}
      <section className="relative flex flex-col items-center text-center px-4 pt-20 pb-24 sm:pt-28 sm:pb-32">
        {/* Geometric gradient background */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full bg-accent/[0.08] blur-[120px]" />
          <div className="absolute top-24 left-1/3 w-[400px] h-[400px] rounded-full bg-purple-500/[0.06] blur-[100px]" />
        </div>

        <motion.h1
          custom={0}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white"
        >
          RLHF Workbench
        </motion.h1>

        <motion.p
          custom={1}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="mt-5 max-w-xl text-lg text-gray-400 leading-relaxed"
        >
          An interactive toolkit for exploring how AI models get aligned,
          evaluated, and compared.
        </motion.p>

        <motion.div
          custom={2}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            to="/arena"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            Explore the Arena
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/learn/pipeline"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-raised px-5 py-2.5 text-sm font-medium text-gray-200 transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-strong"
          >
            Browse the Pipeline
          </Link>
        </motion.div>
      </section>

      {/* ---------- Tool Cards ---------- */}
      <section className="mx-auto max-w-5xl px-4 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {tools.map((tool, i) => {
            const Icon = tool.icon;
            return (
              <motion.div
                key={tool.title}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
              >
                <Link to={tool.href} className="block h-full">
                  <Card
                    hover
                    className="h-full transition-colors duration-200 hover:border-border-strong"
                  >
                    <div className="flex flex-col gap-3">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-full"
                        style={{ backgroundColor: `${tool.color}20` }}
                      >
                        <Icon
                          className="h-5 w-5"
                          style={{ color: tool.color }}
                        />
                      </div>
                      <h3 className="text-base font-semibold text-white">
                        {tool.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-gray-400">
                        {tool.description}
                      </p>
                      <span
                        className="mt-1 inline-flex items-center gap-1 text-xs font-medium"
                        style={{ color: tool.color }}
                      >
                        Try it <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ---------- Learn Teaser ---------- */}
      <section className="mx-auto max-w-5xl px-4 pb-28">
        <motion.div
          variants={fadeUp}
          custom={0}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="rounded-xl border border-border-subtle bg-surface-raised p-8 text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 text-gray-400">
            <BookOpen className="h-4 w-4" />
            <span className="text-sm font-medium">
              Deep educational content included
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat}
                custom={i + 1}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="text-sm font-medium text-gray-300"
              >
                {stat}
              </motion.div>
            ))}
          </div>

          <Link
            to="/learn/pipeline"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-light transition-colors hover:text-white"
          >
            Explore the full curriculum
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
