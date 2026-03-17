import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface CardProps {
  hover?: boolean;
  children: ReactNode;
  className?: string;
}

function Card({ hover = false, children, className = "" }: CardProps) {
  if (hover) {
    return (
      <motion.div
        whileHover={{
          y: -2,
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.3)",
        }}
        transition={{ duration: 0.2 }}
        className={`bg-surface-raised border border-border-subtle rounded-xl p-5 ${className}`}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      className={`bg-surface-raised border border-border-subtle rounded-xl p-5 ${className}`}
    >
      {children}
    </div>
  );
}

export { Card };
export type { CardProps };
