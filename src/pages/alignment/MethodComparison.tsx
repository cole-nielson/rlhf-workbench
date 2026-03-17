import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  Check,
  X,
  Zap,
  Brain,
  Users,
  Lightbulb,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ALIGNMENT_METHODS } from "@/data/alignmentMethods";
import type { AlignmentMethod } from "@/data/alignmentMethods";

/* ------------------------------------------------------------------ */
/*  Training loop diagrams per method                                  */
/* ------------------------------------------------------------------ */

type DiagramStep = { label: string; color?: string };

const DIAGRAMS: Record<string, DiagramStep[]> = {
  ppo: [
    { label: "Prompt" },
    { label: "Policy" },
    { label: "Response" },
    { label: "Reward Model" },
    { label: "Score" },
    { label: "Update Policy" },
  ],
  dpo: [
    { label: "Prompt" },
    { label: "Preference Pair" },
    { label: "Policy" },
    { label: "Log-Prob Ratio" },
    { label: "BCE Loss" },
    { label: "Update Policy" },
  ],
  grpo: [
    { label: "Prompt" },
    { label: "Policy" },
    { label: "G Responses" },
    { label: "Score Each" },
    { label: "Group Advantage" },
    { label: "Update Policy" },
  ],
  rlaif: [
    { label: "Prompt" },
    { label: "Policy" },
    { label: "Response Pair" },
    { label: "AI Judge" },
    { label: "Preference" },
    { label: "Update Policy" },
  ],
  orpo: [
    { label: "Prompt" },
    { label: "Preference Pair" },
    { label: "Policy" },
    { label: "NLL + Odds Ratio" },
    { label: "Update Policy" },
  ],
};

function TrainingDiagram({ methodId, color }: { methodId: string; color: string }) {
  const steps = DIAGRAMS[methodId];
  if (!steps) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.35 }}
      className="mt-4 mb-2"
    >
      <p className="text-xs text-gray-500 uppercase tracking-wider mb-3 font-medium">
        Training Loop
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className="px-3 py-1.5 rounded-md text-xs font-medium border"
              style={{
                borderColor: `${color}44`,
                backgroundColor: `${color}18`,
                color: color,
              }}
            >
              {step.label}
            </div>
            {i < steps.length - 1 && (
              <span className="text-gray-600 text-sm select-none">&rarr;</span>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Expanded method detail                                             */
/* ------------------------------------------------------------------ */

function MethodDetail({ method }: { method: AlignmentMethod }) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="overflow-hidden"
    >
      <div className="pt-4 space-y-5 border-t border-border-subtle mt-4">
        {/* Training diagram */}
        <TrainingDiagram methodId={method.id} color={method.color} />

        {/* Pros & Cons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 font-medium">
              Strengths
            </p>
            <ul className="space-y-1.5">
              {method.pros.map((pro) => (
                <li key={pro} className="flex items-start gap-2 text-sm text-gray-300">
                  <Check size={14} className="mt-0.5 shrink-0 text-emerald-400" />
                  {pro}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 font-medium">
              Limitations
            </p>
            <ul className="space-y-1.5">
              {method.cons.map((con) => (
                <li key={con} className="flex items-start gap-2 text-sm text-gray-300">
                  <X size={14} className="mt-0.5 shrink-0 text-red-400" />
                  {con}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Requirements & Best For */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1 font-medium">
              Requirements
            </p>
            <p className="text-sm text-gray-300">{method.requirements}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1 font-medium">
              Best For
            </p>
            <p className="text-sm text-gray-300">{method.bestFor}</p>
          </div>
        </div>

        {/* Tech Detail */}
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1 font-medium">
            Technical Detail
          </p>
          <pre className="text-sm text-gray-300 bg-surface-overlay rounded-lg p-3 whitespace-pre-wrap font-mono leading-relaxed">
            {method.techDetail}
          </pre>
        </div>

        {/* Key Insight */}
        <div
          className="rounded-lg p-4 border"
          style={{
            borderColor: `${method.color}44`,
            backgroundColor: `${method.color}0d`,
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb size={16} style={{ color: method.color }} />
            <p
              className="text-xs uppercase tracking-wider font-medium"
              style={{ color: method.color }}
            >
              Key Insight
            </p>
          </div>
          <p className="text-sm text-gray-200 leading-relaxed">{method.keyInsight}</p>
        </div>

        {/* Used By */}
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1 font-medium">
            Used By
          </p>
          <p className="text-sm text-gray-400">{method.usedBy}</p>
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Method card                                                        */
/* ------------------------------------------------------------------ */

function MethodCard({
  method,
  isExpanded,
  onToggle,
}: {
  method: AlignmentMethod;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <Card className="cursor-pointer" hover>
      <div onClick={onToggle}>
        <div className="flex items-start gap-3">
          <div
            className="w-1 self-stretch rounded-full shrink-0"
            style={{ backgroundColor: method.color }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-semibold text-gray-100">{method.name}</h3>
                <Badge text={method.year} color={method.color} variant="outline" />
              </div>
              <div className="shrink-0 text-gray-500">
                {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </div>
            </div>
            <p className="text-sm text-gray-400 mt-0.5">{method.fullName}</p>
            <p className="text-sm text-gray-300 mt-2 leading-relaxed">
              {method.description}
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && <MethodDetail method={method} />}
      </AnimatePresence>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Comparison table                                                   */
/* ------------------------------------------------------------------ */

const COMPLEXITY: Record<string, string> = {
  ppo: "High",
  dpo: "Medium",
  grpo: "Medium-High",
  rlaif: "Medium",
  orpo: "Low",
};

const TRADE_OFFS: Record<string, string> = {
  ppo: "Maximum control vs. infrastructure cost",
  dpo: "Simplicity vs. less fine-grained steering",
  grpo: "No critic model vs. higher sample count",
  rlaif: "Scale vs. judge model blind spots",
  orpo: "Single-stage speed vs. limited validation",
};

function ComparisonTable() {
  return (
    <div className="mt-10">
      <h3 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
        <Brain size={18} className="text-accent-light" />
        Side-by-Side Comparison
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="text-left text-gray-500 py-3 px-3 font-medium text-xs uppercase tracking-wider">
                Attribute
              </th>
              {ALIGNMENT_METHODS.map((m) => (
                <th key={m.id} className="text-left py-3 px-3">
                  <span className="font-semibold" style={{ color: m.color }}>
                    {m.name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-gray-300">
            <tr className="border-b border-border-subtle/50">
              <td className="py-2.5 px-3 text-gray-500 font-medium">Year</td>
              {ALIGNMENT_METHODS.map((m) => (
                <td key={m.id} className="py-2.5 px-3">
                  {m.year}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border-subtle/50">
              <td className="py-2.5 px-3 text-gray-500 font-medium">Requirements</td>
              {ALIGNMENT_METHODS.map((m) => (
                <td key={m.id} className="py-2.5 px-3 text-xs leading-relaxed">
                  {m.requirements}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border-subtle/50">
              <td className="py-2.5 px-3 text-gray-500 font-medium">Best For</td>
              {ALIGNMENT_METHODS.map((m) => (
                <td key={m.id} className="py-2.5 px-3 text-xs leading-relaxed">
                  {m.bestFor}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border-subtle/50">
              <td className="py-2.5 px-3 text-gray-500 font-medium">Complexity</td>
              {ALIGNMENT_METHODS.map((m) => (
                <td key={m.id} className="py-2.5 px-3">
                  {COMPLEXITY[m.id]}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-3 text-gray-500 font-medium">Key Trade-off</td>
              {ALIGNMENT_METHODS.map((m) => (
                <td key={m.id} className="py-2.5 px-3 text-xs leading-relaxed">
                  {TRADE_OFFS[m.id]}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main export                                                        */
/* ------------------------------------------------------------------ */

export default function MethodComparison() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggle = (id: string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {ALIGNMENT_METHODS.map((method) => (
          <MethodCard
            key={method.id}
            method={method}
            isExpanded={expandedId === method.id}
            onToggle={() => toggle(method.id)}
          />
        ))}
      </div>

      <ComparisonTable />
    </div>
  );
}
