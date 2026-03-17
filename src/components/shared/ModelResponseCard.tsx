import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { Copy, Check, AlertCircle } from "lucide-react";
import { LoadingState } from "@/components/ui/LoadingState";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Props = {
  label: string;
  response: string;
  error?: string;
  isLoading: boolean;
  isRevealed: boolean;
  modelName?: string;
  provider?: string;
  isWinner?: boolean;
  isLoser?: boolean;
  eloChange?: number;
  className?: string;
};

// ---------------------------------------------------------------------------
// Accent colors by label for visual distinction
// ---------------------------------------------------------------------------

const ACCENT_A = "#6366f1"; // indigo
const ACCENT_B = "#8b5cf6"; // violet

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ModelResponseCard({
  label,
  response,
  error,
  isLoading,
  isRevealed,
  modelName,
  provider,
  isWinner,
  isLoser,
  eloChange,
  className = "",
}: Props) {
  const [copied, setCopied] = useState(false);
  const accent = label === "Model A" ? ACCENT_A : ACCENT_B;

  async function handleCopy() {
    if (!response) return;
    await navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const borderColor = isRevealed ? accent : "rgba(255,255,255,0.08)";

  return (
    <motion.div
      layout
      animate={{
        opacity: isLoser ? 0.5 : 1,
        borderColor,
        boxShadow: isWinner
          ? `0 0 24px 0 rgba(34, 197, 94, 0.15)`
          : "none",
      }}
      transition={{ duration: 0.4 }}
      className={`relative flex flex-col bg-surface-raised rounded-xl border overflow-hidden ${className}`}
      style={{ borderColor }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border-subtle">
        <div className="flex items-center gap-3 min-h-[2rem]">
          <span
            className="inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: accent }}
          >
            {label.slice(-1)}
          </span>

          <AnimatePresence mode="wait">
            {isRevealed && modelName ? (
              <motion.div
                key="revealed"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="flex items-center gap-2"
              >
                <span className="font-semibold text-sm text-gray-100">
                  {modelName}
                </span>
                {provider && (
                  <span className="text-xs text-gray-400">{provider}</span>
                )}
                {eloChange != null && eloChange !== 0 && (
                  <span
                    className={`text-xs font-mono font-semibold ${
                      eloChange > 0 ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {eloChange > 0 ? "+" : ""}
                    {eloChange}
                  </span>
                )}
              </motion.div>
            ) : (
              <motion.span
                key="blind"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-semibold text-sm text-gray-300"
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {response && !isLoading && (
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-md text-gray-400 hover:text-gray-200 hover:bg-white/5 transition-colors"
            aria-label="Copy response"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 px-5 py-4 overflow-y-auto max-h-[28rem]">
        {isLoading && <LoadingState variant="response" />}

        {error && !isLoading && (
          <div className="flex items-start gap-3 text-red-400 text-sm">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {!isLoading && !error && response && (
          <div className="prose prose-invert prose-sm max-w-none prose-pre:bg-black/30 prose-pre:border prose-pre:border-border-subtle prose-code:text-indigo-300 prose-headings:text-gray-100 prose-p:text-gray-300 prose-li:text-gray-300 prose-strong:text-gray-200 prose-a:text-indigo-400">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
            >
              {response}
            </ReactMarkdown>
          </div>
        )}
      </div>

      {/* Winner indicator */}
      <AnimatePresence>
        {isWinner && (
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0 }}
            className="h-1 bg-green-500 origin-left"
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
