interface BadgeProps {
  text: string;
  color: string;
  variant?: "filled" | "outline";
  className?: string;
}

function Badge({ text, color, variant = "filled", className = "" }: BadgeProps) {
  if (variant === "outline") {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${className}`}
        style={{ color, borderColor: color }}
      >
        {text}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}
      style={{
        color,
        backgroundColor: `${color}26`,
      }}
    >
      {text}
    </span>
  );
}

export { Badge };
export type { BadgeProps };
