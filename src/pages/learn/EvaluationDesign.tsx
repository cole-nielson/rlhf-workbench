import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ExternalLink } from "lucide-react";
import { EVAL_PRINCIPLES, EVAL_TECHNIQUES } from "@/data/evaluationTechniques";
import type { EvalTechnique } from "@/data/evaluationTechniques";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { resolveIcon } from "@/utils/iconResolver";

const TAB_OPTIONS = ["Principles", "Techniques", "Design Workflow"] as const;
type TabValue = (typeof TAB_OPTIONS)[number];

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: "#22c55e",
  Medium: "#eab308",
  Hard: "#ef4444",
  "Very Hard": "#991b1b",
};

const WORKFLOW_STEPS = [
  {
    title: "Scenario Blueprint",
    description:
      "Map out every trap, constraint, and requirement the evaluation will test. Decide which failure modes you are targeting and how each one will be triggered. The blueprint is your test plan before any materials exist.",
  },
  {
    title: "Build the Answer Key First",
    description:
      "Establish ground truth before designing the task inputs. Work backwards from what the correct answer should be, then design inputs that would produce it. This prevents the common mistake of creating an ambiguous task where even the evaluator is unsure of the right answer.",
  },
  {
    title: "Independent Verification",
    description:
      "Verify your answer key through a completely separate computation path. If you calculated the answer in a spreadsheet, re-derive it with a script. Two independent methods agreeing gives high confidence. Disagreements reveal errors before they corrupt the evaluation.",
  },
  {
    title: "Generate Materials Programmatically",
    description:
      "Use code to create input files, test data, and scenario documents from a single verified data source. Programmatic generation eliminates transcription errors, ensures internal consistency, and makes it easy to update when the scenario changes.",
  },
  {
    title: "Build the Golden Deliverable",
    description:
      "Create the perfect reference output: the exact response a flawless model would produce. This is what you score against. It should match your answer key exactly and demonstrate proper formatting, appropriate caveats, and all required components.",
  },
  {
    title: "Extract Atomic Rubric Criteria",
    description:
      "Break the golden deliverable into independently verifiable scoring criteria. Each criterion tests one thing and can be checked with a yes/no determination. Avoid compound criteria that conflate multiple requirements into a single score.",
  },
  {
    title: "Final Quality Checks",
    description:
      "Run 200+ value-by-value assertions across all materials. Check that every number in the answer key matches the source data, every rubric criterion maps to a specific requirement, and every trap has a corresponding detection criterion. This catches the errors that would otherwise silently corrupt your evaluation results.",
  },
];

function TechniqueCard({ technique }: { technique: EvalTechnique }) {
  const [open, setOpen] = useState(false);
  const diffColor = DIFFICULTY_COLORS[technique.difficulty] ?? "#6b7280";

  return (
    <Card hover>
      <button
        className="w-full text-left"
        onClick={() => setOpen((prev) => !prev)}
      >
        <div className="flex items-start justify-between gap-3">
          <h4 className="font-medium text-gray-100">{technique.name}</h4>
          <div className="flex items-center gap-2 shrink-0">
            <Badge text={technique.category} color="#6366f1" variant="outline" />
            <Badge text={technique.difficulty} color={diffColor} />
            <ChevronDown
              size={16}
              className={`text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          </div>
        </div>
        <p className="mt-1 text-sm text-gray-400">{technique.description}</p>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-4 border-t border-border-subtle pt-4">
              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Implementation
                </h5>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {technique.implementation}
                </p>
              </div>
              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  What it tests
                </h5>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {technique.whatItTests}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

function PrinciplesTab() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {EVAL_PRINCIPLES.map((p) => {
        const Icon = resolveIcon(p.iconName);
        return (
          <Card key={p.title}>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0 p-2 rounded-lg bg-accent/10">
                <Icon size={20} className="text-accent-light" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-100">{p.title}</h3>
                <p className="mt-1 text-sm text-gray-400 leading-relaxed">
                  {p.description}
                </p>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function TechniquesTab() {
  return (
    <div className="space-y-3">
      {EVAL_TECHNIQUES.map((t) => (
        <TechniqueCard key={t.name} technique={t} />
      ))}
    </div>
  );
}

function WorkflowTab() {
  return (
    <div className="space-y-0">
      {WORKFLOW_STEPS.map((step, i) => (
        <div key={step.title} className="relative flex gap-4 pb-8 last:pb-0">
          {/* Vertical line */}
          {i < WORKFLOW_STEPS.length - 1 && (
            <div className="absolute left-[19px] top-10 bottom-0 w-px bg-border-subtle" />
          )}

          {/* Numbered circle */}
          <div className="shrink-0 w-10 h-10 rounded-full bg-accent/20 border-2 border-accent flex items-center justify-center">
            <span className="text-sm font-bold text-accent-light">
              {i + 1}
            </span>
          </div>

          <div className="pt-1.5">
            <h4 className="font-semibold text-gray-100">{step.title}</h4>
            <p className="mt-1 text-sm text-gray-400 leading-relaxed">
              {step.description}
            </p>
          </div>
        </div>
      ))}

      <div className="pt-6 border-t border-border-subtle mt-4">
        <Link to="/evaluation">
          <Button variant="primary">
            <ExternalLink size={16} />
            Try it in the Evaluation Builder
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function EvaluationDesign() {
  const [activeTab, setActiveTab] = useState<TabValue>("Principles");

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-100">
          Designing Evaluations That Actually Work
        </h1>
        <p className="mt-2 text-gray-400">
          Principles, techniques, and a step-by-step workflow for building
          evaluations that catch the failures that matter.
        </p>
      </header>

      {/* Tab row */}
      <div className="flex border-b border-border-subtle">
        {TAB_OPTIONS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`relative px-4 py-2.5 text-sm font-medium transition-colors duration-200 ${
              activeTab === tab
                ? "text-accent-light"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            {tab}
            {activeTab === tab && (
              <motion.div
                layoutId="eval-tab-indicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-light"
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "Principles" && <PrinciplesTab />}
          {activeTab === "Techniques" && <TechniquesTab />}
          {activeTab === "Design Workflow" && <WorkflowTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
