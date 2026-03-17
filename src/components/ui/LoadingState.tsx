type LoadingVariant = "text" | "card" | "response";

interface LoadingStateProps {
  variant?: LoadingVariant;
  className?: string;
}

function LoadingState({ variant = "text", className = "" }: LoadingStateProps) {
  switch (variant) {
    case "card":
      return <CardSkeleton className={className} />;
    case "response":
      return <ResponseSkeleton className={className} />;
    default:
      return <TextSkeleton className={className} />;
  }
}

function TextSkeleton({ className }: { className: string }) {
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="h-4 w-3/4 rounded bg-surface-overlay animate-pulse" />
      <div className="h-4 w-full rounded bg-surface-overlay animate-pulse" />
      <div className="h-4 w-5/6 rounded bg-surface-overlay animate-pulse" />
      <div className="h-4 w-2/3 rounded bg-surface-overlay animate-pulse" />
    </div>
  );
}

function CardSkeleton({ className }: { className: string }) {
  return (
    <div
      className={`bg-surface-raised border border-border-subtle rounded-xl p-5 space-y-4 ${className}`}
    >
      <div className="h-5 w-1/3 rounded bg-surface-overlay animate-pulse" />
      <div className="space-y-2">
        <div className="h-3 w-full rounded bg-surface-overlay animate-pulse" />
        <div className="h-3 w-4/5 rounded bg-surface-overlay animate-pulse" />
      </div>
      <div className="flex gap-2">
        <div className="h-6 w-16 rounded-full bg-surface-overlay animate-pulse" />
        <div className="h-6 w-20 rounded-full bg-surface-overlay animate-pulse" />
      </div>
    </div>
  );
}

function ResponseSkeleton({ className }: { className: string }) {
  return (
    <div
      className={`bg-surface-raised border border-border-subtle rounded-xl p-5 space-y-4 ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-surface-overlay animate-pulse" />
        <div className="h-4 w-24 rounded bg-surface-overlay animate-pulse" />
      </div>
      <div className="space-y-2 pl-11">
        <div className="h-3 w-full rounded bg-surface-overlay animate-pulse" />
        <div className="h-3 w-full rounded bg-surface-overlay animate-pulse" />
        <div className="h-3 w-3/4 rounded bg-surface-overlay animate-pulse" />
      </div>
      <div className="flex gap-2 pl-11 pt-2">
        <div className="h-8 w-20 rounded-lg bg-surface-overlay animate-pulse" />
        <div className="h-8 w-20 rounded-lg bg-surface-overlay animate-pulse" />
      </div>
    </div>
  );
}

export { LoadingState };
export type { LoadingStateProps };
