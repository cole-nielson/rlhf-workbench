import { Card } from "@/components/ui/Card";
import type { RubricCriterion } from "@/hooks/useEvaluationBuilder";

type Props = {
  rubric: RubricCriterion[];
  className?: string;
};

export function RubricDisplay({ rubric, className = "" }: Props) {
  if (rubric.length === 0) {
    return (
      <p className="text-sm text-gray-500 py-4">No criteria defined.</p>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {rubric.map((c) => (
        <Card key={c.id} className="!p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-gray-100">
                {c.name}
              </h4>
              {c.description && (
                <p className="text-xs text-gray-400 mt-0.5">
                  {c.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0 text-xs text-gray-500">
              <span>
                Weight:{" "}
                <span className="text-accent-light font-mono">{c.weight}</span>
              </span>
              <span>
                Scale:{" "}
                <span className="text-gray-300 font-mono">1-{c.scale}</span>
              </span>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
