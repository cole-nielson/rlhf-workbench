import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ArrowRightLeft, LayoutGrid, ExternalLink } from "lucide-react";
import { ALIGNMENT_METHODS } from "@/data/alignmentMethods";
import type { AlignmentMethod } from "@/data/alignmentMethods";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type View = "individual" | "comparison";

function MethodCard({ method }: { method: AlignmentMethod }) {
  const [open, setOpen] = useState(false);

  return (
    <Card hover>
      <button
        className="w-full text-left"
        onClick={() => setOpen((prev) => !prev)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="text-lg font-bold"
              style={{ color: method.color }}
            >
              {method.name}
            </span>
            <span className="text-sm text-gray-500">{method.year}</span>
          </div>
          <ChevronDown
            size={16}
            className={`text-gray-500 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </div>
        <p className="mt-0.5 text-xs text-gray-500">{method.fullName}</p>
        <p className="mt-2 text-sm text-gray-400">{method.description}</p>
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
              {/* Pros / Cons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-green-400 mb-2">
                    Strengths
                  </h5>
                  <ul className="space-y-1">
                    {method.pros.map((p) => (
                      <li
                        key={p}
                        className="text-sm text-gray-400 flex items-start gap-2"
                      >
                        <span className="text-green-400 mt-0.5">+</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-red-400 mb-2">
                    Weaknesses
                  </h5>
                  <ul className="space-y-1">
                    {method.cons.map((c) => (
                      <li
                        key={c}
                        className="text-sm text-gray-400 flex items-start gap-2"
                      >
                        <span className="text-red-400 mt-0.5">-</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Technical detail
                </h5>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {method.techDetail}
                </p>
              </div>

              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Key insight
                </h5>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {method.keyInsight}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Requirements
                  </h5>
                  <p className="text-gray-400">{method.requirements}</p>
                </div>
                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Best for
                  </h5>
                  <p className="text-gray-400">{method.bestFor}</p>
                </div>
                <div>
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Used by
                  </h5>
                  <p className="text-gray-400">{method.usedBy}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

function ComparisonTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse min-w-[700px]">
        <thead>
          <tr className="border-b border-border-subtle">
            <th className="text-left py-3 px-3 text-gray-500 font-medium w-32">
              &nbsp;
            </th>
            {ALIGNMENT_METHODS.map((m) => (
              <th
                key={m.id}
                className="text-center py-3 px-3 font-semibold"
                style={{ color: m.color }}
              >
                {m.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-gray-400">
          <tr className="border-b border-border-subtle/50">
            <td className="py-2.5 px-3 font-medium text-gray-300">Year</td>
            {ALIGNMENT_METHODS.map((m) => (
              <td key={m.id} className="py-2.5 px-3 text-center">
                {m.year}
              </td>
            ))}
          </tr>
          <tr className="border-b border-border-subtle/50">
            <td className="py-2.5 px-3 font-medium text-gray-300">
              Requirements
            </td>
            {ALIGNMENT_METHODS.map((m) => (
              <td key={m.id} className="py-2.5 px-3 text-center text-xs">
                {m.requirements}
              </td>
            ))}
          </tr>
          <tr className="border-b border-border-subtle/50">
            <td className="py-2.5 px-3 font-medium text-gray-300">
              Best for
            </td>
            {ALIGNMENT_METHODS.map((m) => (
              <td key={m.id} className="py-2.5 px-3 text-center text-xs">
                {m.bestFor}
              </td>
            ))}
          </tr>
          <tr className="border-b border-border-subtle/50">
            <td className="py-2.5 px-3 font-medium text-green-400">
              Strengths
            </td>
            {ALIGNMENT_METHODS.map((m) => (
              <td key={m.id} className="py-2.5 px-3 text-xs">
                <ul className="space-y-1">
                  {m.pros.map((p) => (
                    <li key={p} className="text-green-400/80">
                      + {p}
                    </li>
                  ))}
                </ul>
              </td>
            ))}
          </tr>
          <tr className="border-b border-border-subtle/50">
            <td className="py-2.5 px-3 font-medium text-red-400">
              Weaknesses
            </td>
            {ALIGNMENT_METHODS.map((m) => (
              <td key={m.id} className="py-2.5 px-3 text-xs">
                <ul className="space-y-1">
                  {m.cons.map((c) => (
                    <li key={c} className="text-red-400/80">
                      - {c}
                    </li>
                  ))}
                </ul>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function AlignmentMethods() {
  const [view, setView] = useState<View>("individual");

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-100">
          Alignment Methods Compared
        </h1>
        <p className="mt-2 text-gray-400">
          Five approaches to aligning language models with human preferences,
          from the original PPO pipeline to cutting-edge single-stage methods.
        </p>
      </header>

      {/* View toggle */}
      <div className="flex gap-2">
        <Button
          variant={view === "individual" ? "primary" : "secondary"}
          size="sm"
          onClick={() => setView("individual")}
        >
          <LayoutGrid size={14} />
          Individual Methods
        </Button>
        <Button
          variant={view === "comparison" ? "primary" : "secondary"}
          size="sm"
          onClick={() => setView("comparison")}
        >
          <ArrowRightLeft size={14} />
          Side-by-Side Comparison
        </Button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {view === "individual" ? (
            <div className="grid grid-cols-1 gap-4">
              {ALIGNMENT_METHODS.map((m) => (
                <MethodCard key={m.id} method={m} />
              ))}
            </div>
          ) : (
            <Card>
              <ComparisonTable />
            </Card>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="pt-4 border-t border-border-subtle">
        <Link to="/alignment">
          <Button variant="primary">
            <ExternalLink size={16} />
            Explore live comparisons
          </Button>
        </Link>
      </div>
    </div>
  );
}
