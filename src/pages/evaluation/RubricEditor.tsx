import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  BookTemplate,
  Lightbulb,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EVAL_PRINCIPLES } from "@/data/evaluationTechniques";
import {
  RUBRIC_TEMPLATES,
  type RubricCriterion,
  type RubricTemplate,
} from "@/hooks/useEvaluationBuilder";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Props = {
  rubric: RubricCriterion[];
  guidedMode: boolean;
  onAdd: (criterion: Omit<RubricCriterion, "id">) => void;
  onUpdate: (id: string, updates: Partial<Omit<RubricCriterion, "id">>) => void;
  onRemove: (id: string) => void;
  onLoadTemplate: (template: RubricTemplate) => void;
  onToggleGuided: (enabled: boolean) => void;
};

// ---------------------------------------------------------------------------
// Scale options
// ---------------------------------------------------------------------------

const SCALE_OPTIONS = [3, 5, 7, 10];

// ---------------------------------------------------------------------------
// Inline form for adding a criterion
// ---------------------------------------------------------------------------

function AddCriterionForm({
  onAdd,
  onCancel,
}: {
  onAdd: (c: Omit<RubricCriterion, "id">) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [weight, setWeight] = useState(5);
  const [scale, setScale] = useState(5);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({ name: name.trim(), description: description.trim(), weight, scale });
    onCancel();
  }

  return (
    <motion.form
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      onSubmit={handleSubmit}
      className="bg-surface-overlay border border-border rounded-xl p-5 space-y-4 overflow-hidden"
    >
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Criterion Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Accuracy"
          className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent"
          autoFocus
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What does this criterion measure?"
          rows={2}
          className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent resize-none"
        />
      </div>

      <div className="flex gap-6">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Weight: {weight}
          </label>
          <input
            type="range"
            min={1}
            max={10}
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="w-full accent-accent"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>1</span>
            <span>10</span>
          </div>
        </div>

        <div className="w-36">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Scale (max score)
          </label>
          <div className="flex gap-1.5">
            {SCALE_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScale(s)}
                className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  scale === s
                    ? "bg-accent text-white"
                    : "bg-surface-raised text-gray-400 hover:text-gray-200 border border-border"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" size="sm" type="submit" disabled={!name.trim()}>
          Add Criterion
        </Button>
      </div>
    </motion.form>
  );
}

// ---------------------------------------------------------------------------
// Criterion card
// ---------------------------------------------------------------------------

function CriterionCard({
  criterion,
  onUpdate,
  onRemove,
}: {
  criterion: RubricCriterion;
  onUpdate: (id: string, updates: Partial<Omit<RubricCriterion, "id">>) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="bg-surface-raised border border-border-subtle rounded-xl p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold text-gray-100">
            {criterion.name}
          </h4>
          {criterion.description && (
            <p className="text-xs text-gray-400 mt-0.5">
              {criterion.description}
            </p>
          )}
        </div>
        <button
          onClick={() => onRemove(criterion.id)}
          className="p-1.5 rounded-md text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-colors shrink-0"
          aria-label={`Remove ${criterion.name}`}
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-400">Weight</span>
            <span className="text-xs font-mono text-accent-light">
              {criterion.weight}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={criterion.weight}
            onChange={(e) =>
              onUpdate(criterion.id, { weight: Number(e.target.value) })
            }
            className="w-full accent-accent"
          />
        </div>

        <div className="w-32 shrink-0">
          <span className="text-xs text-gray-400 block mb-1">Scale</span>
          <div className="flex gap-1">
            {SCALE_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onUpdate(criterion.id, { scale: s })}
                className={`flex-1 py-1 rounded text-xs font-medium transition-colors ${
                  criterion.scale === s
                    ? "bg-accent text-white"
                    : "bg-surface text-gray-500 hover:text-gray-300 border border-border-subtle"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Template picker
// ---------------------------------------------------------------------------

function TemplatePicker({
  onSelect,
}: {
  onSelect: (template: RubricTemplate) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setOpen(!open)}
      >
        <BookTemplate size={14} />
        Templates
        <ChevronDown
          size={12}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute top-full left-0 mt-1 w-56 bg-surface-overlay border border-border rounded-lg shadow-xl z-20 py-1"
          >
            {RUBRIC_TEMPLATES.map((t) => (
              <button
                key={t.name}
                onClick={() => {
                  onSelect(t);
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-gray-100 transition-colors"
              >
                {t.name}
                <span className="block text-xs text-gray-500">
                  {t.criteria.length} criteria
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function RubricEditor({
  rubric,
  guidedMode,
  onAdd,
  onUpdate,
  onRemove,
  onLoadTemplate,
  onToggleGuided,
}: Props) {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowForm(true)}
          disabled={showForm}
        >
          <Plus size={14} />
          Add Criterion
        </Button>

        <TemplatePicker onSelect={onLoadTemplate} />

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => onToggleGuided(!guidedMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              guidedMode
                ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                : "bg-surface-raised text-gray-400 border border-border hover:text-gray-200"
            }`}
          >
            <Lightbulb size={13} />
            Guided Mode
          </button>
        </div>
      </div>

      <div className={guidedMode ? "grid grid-cols-1 lg:grid-cols-3 gap-6" : ""}>
        {/* Criteria list */}
        <div className={guidedMode ? "lg:col-span-2" : ""}>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {showForm && (
                <AddCriterionForm
                  key="add-form"
                  onAdd={(c) => {
                    onAdd(c);
                    setShowForm(false);
                  }}
                  onCancel={() => setShowForm(false)}
                />
              )}

              {rubric.map((c) => (
                <CriterionCard
                  key={c.id}
                  criterion={c}
                  onUpdate={onUpdate}
                  onRemove={onRemove}
                />
              ))}
            </AnimatePresence>

            {rubric.length === 0 && !showForm && (
              <div className="text-center py-12 text-gray-500">
                <p className="text-sm">
                  No criteria yet. Add your own or pick a template to get started.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Guided mode tips */}
        {guidedMode && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-3"
          >
            <h3 className="text-sm font-semibold text-amber-400 flex items-center gap-1.5">
              <Lightbulb size={14} />
              Evaluation Principles
            </h3>
            {EVAL_PRINCIPLES.map((p) => (
              <Card key={p.title} className="!p-3">
                <h4 className="text-xs font-semibold text-gray-200 mb-1">
                  {p.title}
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {p.description}
                </p>
              </Card>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
