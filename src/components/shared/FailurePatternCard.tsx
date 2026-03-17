import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  Eye,
  Target,
  CheckSquare,
  Square,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { FailurePattern } from "@/data/failurePatterns";

type FailurePatternCardProps = {
  pattern: FailurePattern;
  categoryColor: string;
  selectable?: boolean;
  selected?: boolean;
  onToggle?: () => void;
};

const difficultyColors: Record<string, string> = {
  Low: "#34d399",
  Medium: "#fbbf24",
  High: "#f87171",
  "Very High": "#a78bfa",
  Variable: "#60a5fa",
};

type SectionKey = "why" | "example" | "detection";

const sections: { key: SectionKey; label: string; icon: typeof AlertTriangle }[] = [
  { key: "why", label: "Why it happens", icon: AlertTriangle },
  { key: "example", label: "Example", icon: Eye },
  { key: "detection", label: "How to detect", icon: Target },
];

function FailurePatternCard({
  pattern,
  categoryColor,
  selectable = false,
  selected = false,
  onToggle,
}: FailurePatternCardProps) {
  const [expanded, setExpanded] = useState<Set<SectionKey>>(
    selectable ? new Set() : new Set(["why", "example", "detection"]),
  );

  const toggleSection = (key: SectionKey) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const borderColor = selected ? categoryColor : "transparent";
  const bgClass = selected ? "bg-surface-overlay" : "bg-surface-raised";

  return (
    <div
      className={`rounded-xl border-2 transition-colors duration-200 ${bgClass} ${selectable ? "cursor-pointer" : ""}`}
      style={{ borderColor }}
      onClick={selectable ? onToggle : undefined}
      role={selectable ? "checkbox" : undefined}
      aria-checked={selectable ? selected : undefined}
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start gap-3">
          {selectable && (
            <div className="mt-0.5 shrink-0 text-gray-400" onClick={(e) => e.stopPropagation()}>
              {selected ? (
                <CheckSquare size={18} style={{ color: categoryColor }} />
              ) : (
                <Square size={18} />
              )}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-semibold text-gray-100">
                {pattern.name}
              </h4>
              <Badge
                text={pattern.difficulty}
                color={difficultyColors[pattern.difficulty] ?? "#6b7280"}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              {pattern.description}
            </p>
          </div>
        </div>

        {/* Expandable sections */}
        <div className="mt-3 space-y-1" onClick={(e) => e.stopPropagation()}>
          {sections.map(({ key, label, icon: Icon }) => {
            const isOpen = expanded.has(key);
            return (
              <div key={key}>
                <button
                  type="button"
                  className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-md text-xs font-medium text-gray-300 hover:bg-white/5 transition-colors"
                  onClick={() => toggleSection(key)}
                  aria-expanded={isOpen}
                >
                  {isOpen ? (
                    <ChevronDown size={14} className="shrink-0" />
                  ) : (
                    <ChevronRight size={14} className="shrink-0" />
                  )}
                  <Icon size={14} className="shrink-0" style={{ color: categoryColor }} />
                  {label}
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="text-xs text-gray-400 leading-relaxed px-2 pb-2 pl-8">
                        {pattern[key]}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export { FailurePatternCard };
export type { FailurePatternCardProps };
