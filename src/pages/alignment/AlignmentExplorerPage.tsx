import { motion } from "framer-motion";
import { Zap } from "lucide-react";
import { Tabs } from "@/components/ui/Tabs";
import MethodComparison from "@/pages/alignment/MethodComparison";
import LiveDemoPanel from "@/pages/alignment/LiveDemoPanel";

export default function AlignmentExplorerPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-accent/15">
            <Zap size={18} className="text-accent-light" />
          </div>
          <h1 className="text-2xl font-bold text-gray-100">Alignment Explorer</h1>
        </div>
        <p className="text-gray-400 text-sm leading-relaxed max-w-3xl">
          Understanding how different alignment methods shape model behavior is
          essential knowledge for anyone working in this space. Compare the
          approaches side by side, then see how different models handle the same
          prompts.
        </p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Tabs
          defaultValue="methods"
          items={[
            {
              value: "methods",
              label: "Methods",
              content: <MethodComparison />,
            },
            {
              value: "live",
              label: "Live Comparison",
              content: <LiveDemoPanel />,
            },
          ]}
        />
      </motion.div>
    </div>
  );
}
