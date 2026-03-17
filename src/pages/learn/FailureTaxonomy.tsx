import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";
import { FAILURE_CATEGORIES } from "@/data/failurePatterns";
import type { FailurePattern } from "@/data/failurePatterns";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { resolveIcon } from "@/utils/iconResolver";

const DIFFICULTY_COLORS: Record<string, string> = {
  Low: "#22c55e",
  Medium: "#eab308",
  High: "#ef4444",
  "Very High": "#991b1b",
  Variable: "#8b5cf6",
};

const totalPatterns = FAILURE_CATEGORIES.reduce(
  (sum, cat) => sum + cat.patterns.length,
  0,
);

function PatternCard({ pattern }: { pattern: FailurePattern }) {
  const [open, setOpen] = useState(false);
  const diffColor = DIFFICULTY_COLORS[pattern.difficulty] ?? "#6b7280";

  return (
    <Card className="cursor-pointer" hover>
      <button
        className="w-full text-left"
        onClick={() => setOpen((prev) => !prev)}
      >
        <div className="flex items-start justify-between gap-3">
          <h4 className="font-medium text-gray-100">{pattern.name}</h4>
          <div className="flex items-center gap-2 shrink-0">
            <Badge text={pattern.difficulty} color={diffColor} />
            <ChevronDown
              size={16}
              className={`text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          </div>
        </div>
        <p className="mt-1 text-sm text-gray-400">{pattern.description}</p>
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
                  Why it happens
                </h5>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {pattern.why}
                </p>
              </div>
              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Example
                </h5>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {pattern.example}
                </p>
              </div>
              <div>
                <h5 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Detection strategy
                </h5>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {pattern.detection}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

export default function FailureTaxonomy() {
  const [activeCat, setActiveCat] = useState(0);
  const category = FAILURE_CATEGORIES[activeCat];
  const Icon = resolveIcon(category.iconName);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-100">
          How Language Models Fail
        </h1>
        <p className="mt-2 text-gray-400">
          {totalPatterns} failure patterns across {FAILURE_CATEGORIES.length}{" "}
          categories. Learn what breaks, why it breaks, and how to catch it.
        </p>
      </header>

      {/* Category tabs */}
      <div className="overflow-x-auto pb-2 -mx-2 px-2">
        <div className="flex gap-2 min-w-max">
          {FAILURE_CATEGORIES.map((cat, i) => {
            const CatIcon = resolveIcon(cat.iconName);
            const isActive = i === activeCat;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCat(i)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-200 border ${
                  isActive
                    ? "border-transparent"
                    : "text-gray-400 border-border-subtle hover:text-gray-200 hover:border-border"
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: `${cat.color}20`,
                        color: cat.color,
                        borderColor: cat.color,
                      }
                    : undefined
                }
              >
                <CatIcon size={16} />
                {cat.name}
                <span className="text-xs opacity-70">
                  ({cat.patterns.length})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active category content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={category.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-3 mb-2">
            <Icon size={24} style={{ color: category.color }} />
            <div>
              <h2 className="text-lg font-semibold text-gray-100">
                {category.name}
              </h2>
              <p className="text-sm text-gray-400">{category.description}</p>
            </div>
          </div>

          <div className="space-y-3">
            {category.patterns.map((pattern) => (
              <PatternCard key={pattern.name} pattern={pattern} />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* CTA */}
      <div className="pt-4 border-t border-border-subtle">
        <Link to="/detective">
          <Button variant="primary">
            <Search size={16} />
            Practice spotting these patterns in Failure Detective
          </Button>
        </Link>
      </div>
    </div>
  );
}
