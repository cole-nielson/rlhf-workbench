import * as Popover from "@radix-ui/react-popover";
import { Info } from "lucide-react";
import type { EnrichedModelInfo } from "@/hooks/useModelInfo";

type Props = {
  model: EnrichedModelInfo;
};

export function ModelInfoTooltip({ model }: Props) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={`Info about ${model.name}`}
          className="inline-flex items-center justify-center rounded p-0.5 text-zinc-400 transition-colors hover:text-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <Info size={14} />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          side="top"
          sideOffset={6}
          className="z-50 w-64 rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-sm text-zinc-200 shadow-xl animate-in fade-in-0 zoom-in-95"
        >
          <p className="font-semibold text-zinc-100">
            {model.name}
          </p>
          <p className="mt-0.5 text-xs text-zinc-400">
            {model.provider}
          </p>

          {!model.isAvailable && (
            <p className="mt-2 text-xs font-medium text-red-400">
              Currently unavailable
            </p>
          )}

          <dl className="mt-2 space-y-1 text-xs">
            {model.contextWindow != null && (
              <div className="flex justify-between">
                <dt className="text-zinc-400">Context window</dt>
                <dd className="text-zinc-200">
                  {model.contextWindow.toLocaleString()} tokens
                </dd>
              </div>
            )}
            {model.inputCostPer1M != null && (
              <div className="flex justify-between">
                <dt className="text-zinc-400">Input / 1M tokens</dt>
                <dd className="text-zinc-200">{model.inputCostPer1M}</dd>
              </div>
            )}
            {model.outputCostPer1M != null && (
              <div className="flex justify-between">
                <dt className="text-zinc-400">Output / 1M tokens</dt>
                <dd className="text-zinc-200">{model.outputCostPer1M}</dd>
              </div>
            )}
          </dl>

          <Popover.Arrow className="fill-zinc-700" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
