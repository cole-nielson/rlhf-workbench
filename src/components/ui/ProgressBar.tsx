import { motion } from "framer-motion";

interface ProgressBarProps {
  current: number;
  total: number;
  color?: string;
  className?: string;
}

function ProgressBar({
  current,
  total,
  color = "#6366f1",
  className = "",
}: ProgressBarProps) {
  const percentage = total > 0 ? Math.min((current / total) * 100, 100) : 0;

  return (
    <div
      className={`w-full h-2 rounded-full bg-surface-overlay overflow-hidden ${className}`}
      role="progressbar"
      aria-valuenow={current}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
      />
    </div>
  );
}

export { ProgressBar };
export type { ProgressBarProps };
