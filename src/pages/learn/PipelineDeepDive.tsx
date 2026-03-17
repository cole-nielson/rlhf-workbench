import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { PIPELINE_STAGES } from "@/data/pipeline";
import { Accordion } from "@/components/ui/Accordion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";

export default function PipelineDeepDive() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stage = PIPELINE_STAGES[activeIndex];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-100">
          The RLHF Pipeline, Stage by Stage
        </h1>
        <p className="mt-2 text-gray-400">
          Walk through every stage of how a language model goes from raw
          pre-training to a deployed, aligned assistant. Each stage builds on
          the last.
        </p>
      </header>

      {/* Stage selector pills */}
      <div className="overflow-x-auto pb-2 -mx-2 px-2">
        <div className="flex gap-2 min-w-max">
          {PIPELINE_STAGES.map((s, i) => {
            const isActive = i === activeIndex;
            return (
              <button
                key={s.id}
                onClick={() => setActiveIndex(i)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 border ${
                  isActive
                    ? "text-white border-transparent"
                    : "text-gray-400 border-border-subtle hover:text-gray-200 hover:border-border"
                }`}
                style={
                  isActive
                    ? { backgroundColor: `${s.color}30`, color: s.color, borderColor: s.color }
                    : undefined
                }
              >
                <span
                  className="text-xs font-bold"
                  style={{ color: isActive ? s.color : undefined }}
                >
                  {s.num}
                </span>
                {s.title}
              </button>
            );
          })}
        </div>
      </div>

      <ProgressBar
        current={activeIndex + 1}
        total={PIPELINE_STAGES.length}
        color={stage.color}
      />

      {/* Active stage content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={stage.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
        >
          <Card>
            <div className="flex items-start gap-4 mb-6">
              <span
                className="text-4xl font-black leading-none"
                style={{ color: stage.color }}
              >
                {stage.num}
              </span>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-100">
                  {stage.title}
                </h2>
                <p className="mt-1 text-gray-400">{stage.overview}</p>
              </div>
            </div>

            <Accordion
              items={stage.subsections.map((sub, i) => ({
                title: sub.title,
                children: (
                  <p className="leading-relaxed">{sub.content}</p>
                ),
                defaultOpen: i === 0,
              }))}
            />

            {stage.relatedTool && (
              <div className="mt-6 pt-4 border-t border-border-subtle">
                <Link to={stage.relatedTool.path}>
                  <Button variant="primary" size="md">
                    <ExternalLink size={16} />
                    {stage.relatedTool.label}
                  </Button>
                </Link>
              </div>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          disabled={activeIndex === 0}
          onClick={() => setActiveIndex((prev) => prev - 1)}
        >
          <ChevronLeft size={16} />
          Previous
        </Button>

        <span className="text-sm text-gray-500">
          Stage {activeIndex + 1} of {PIPELINE_STAGES.length}
        </span>

        <Button
          variant="secondary"
          disabled={activeIndex === PIPELINE_STAGES.length - 1}
          onClick={() => setActiveIndex((prev) => prev + 1)}
        >
          Next
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
