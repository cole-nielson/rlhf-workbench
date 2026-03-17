import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  Brain,
  Trophy,
  Target,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QUIZ_QUESTIONS } from "@/data/quizQuestions";
import { useQuiz } from "@/hooks/useQuiz";

const SECTION_COLORS: Record<string, string> = {
  Pipeline: "#6366f1",
  Alignment: "#8b5cf6",
  Failures: "#ef4444",
  Evaluation: "#22c55e",
  Industry: "#f59e0b",
  Tools: "#06b6d4",
};

function getSectionCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const q of QUIZ_QUESTIONS) {
    counts[q.section] = (counts[q.section] || 0) + 1;
  }
  return counts;
}

function scoreColor(ratio: number): string {
  if (ratio >= 0.8) return "#22c55e";
  if (ratio >= 0.5) return "#f59e0b";
  return "#ef4444";
}

// ─── Start Screen ───────────────────────────────────────────────────────────

function StartScreen({
  hasSaved,
  onStart,
  onResume,
}: {
  hasSaved: boolean;
  onStart: () => void;
  onResume: () => void;
}) {
  const sectionCounts = useMemo(getSectionCounts, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto"
    >
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/20 mb-4">
          <Brain className="w-8 h-8 text-accent-light" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-3">Knowledge Check</h1>
        <p className="text-gray-400 text-lg leading-relaxed">
          Test your understanding of RLHF concepts, alignment methods, failure
          patterns, and evaluation design. 20 questions covering everything in
          the workbench.
        </p>
      </div>

      <Card className="mb-8">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
          Section Breakdown
        </h2>
        <div className="flex flex-wrap gap-2">
          {Object.entries(sectionCounts).map(([section, count]) => (
            <Badge
              key={section}
              text={`${section}: ${count}`}
              color={SECTION_COLORS[section] || "#6366f1"}
            />
          ))}
        </div>
      </Card>

      <div className="flex flex-col gap-3 items-center">
        {hasSaved ? (
          <>
            <Button variant="primary" size="lg" onClick={onResume}>
              Resume Quiz
            </Button>
            <Button variant="ghost" size="md" onClick={onStart}>
              <RotateCcw className="w-4 h-4" />
              Start Fresh
            </Button>
          </>
        ) : (
          <Button variant="primary" size="lg" onClick={onStart}>
            Start Quiz
            <ArrowRight className="w-4 h-4" />
          </Button>
        )}
      </div>
    </motion.div>
  );
}

// ─── Question View ──────────────────────────────────────────────────────────

function QuestionView({
  questionIndex,
  totalQuestions,
  question,
  section,
  options,
  correctIndex,
  explanation,
  selectedAnswer,
  onAnswer,
  onNext,
  onPrev,
  isLast,
  canGoPrev,
}: {
  questionIndex: number;
  totalQuestions: number;
  question: string;
  section: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  selectedAnswer: number | null;
  onAnswer: (idx: number) => void;
  onNext: () => void;
  onPrev: () => void;
  isLast: boolean;
  canGoPrev: boolean;
}) {
  const answered = selectedAnswer !== null;
  const isCorrect = selectedAnswer === correctIndex;

  return (
    <motion.div
      key={questionIndex}
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
      className="max-w-2xl mx-auto"
    >
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">
            Question {questionIndex + 1} of {totalQuestions}
          </span>
          <Badge
            text={section}
            color={SECTION_COLORS[section] || "#6366f1"}
            variant="outline"
          />
        </div>
        <ProgressBar current={questionIndex + 1} total={totalQuestions} />
      </div>

      {/* Question */}
      <h2 className="text-xl font-semibold text-white mb-6 leading-relaxed">
        {question}
      </h2>

      {/* Options */}
      <div className="flex flex-col gap-3 mb-6">
        {options.map((option, idx) => {
          let borderClass = "border-border hover:border-border-strong";
          let bgClass = "bg-surface-raised";
          let textClass = "text-gray-200";
          let icon = null;

          if (answered) {
            if (idx === correctIndex) {
              borderClass = "border-green-500/60";
              bgClass = "bg-green-500/10";
              textClass = "text-green-300";
              icon = <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />;
            } else if (idx === selectedAnswer && idx !== correctIndex) {
              borderClass = "border-red-500/60";
              bgClass = "bg-red-500/10";
              textClass = "text-red-300";
              icon = <XCircle className="w-5 h-5 text-red-400 shrink-0" />;
            } else {
              borderClass = "border-border-subtle";
              textClass = "text-gray-500";
            }
          }

          return (
            <motion.div
              key={idx}
              initial={false}
              animate={
                answered && (idx === correctIndex || idx === selectedAnswer)
                  ? { scale: [1, 1.02, 1] }
                  : {}
              }
              transition={{ duration: 0.3 }}
            >
              <button
                onClick={() => !answered && onAnswer(idx)}
                disabled={answered}
                className={`w-full text-left px-4 py-3 rounded-lg border transition-colors duration-200 flex items-center gap-3 ${borderClass} ${bgClass} ${textClass} ${!answered ? "cursor-pointer" : "cursor-default"}`}
              >
                <span className="text-sm font-medium opacity-50 shrink-0 w-5">
                  {String.fromCharCode(65 + idx)}.
                </span>
                <span className="flex-1">{option}</span>
                {icon}
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Feedback */}
      <AnimatePresence>
        {answered && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card
              className={`mb-6 ${isCorrect ? "border-green-500/30" : "border-red-500/30"}`}
            >
              <div className="flex items-center gap-2 mb-2">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                    <span className="font-semibold text-green-400">
                      Correct!
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-400" />
                    <span className="font-semibold text-red-400">
                      Incorrect
                    </span>
                  </>
                )}
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">
                {explanation}
              </p>
            </Card>

            <div className="flex items-center justify-between">
              <div>
                {canGoPrev && (
                  <Button variant="ghost" size="md" onClick={onPrev}>
                    <ArrowLeft className="w-4 h-4" />
                    Previous
                  </Button>
                )}
              </div>
              <Button variant="primary" size="md" onClick={onNext}>
                {isLast ? "See Results" : "Next"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Results Page ───────────────────────────────────────────────────────────

function ResultsView({
  score,
  total,
  sectionScores,
  answers,
  questionOrder,
  onRetake,
}: {
  score: number;
  total: number;
  sectionScores: Record<string, { correct: number; total: number }>;
  answers: (number | null)[];
  questionOrder: number[];
  onRetake: () => void;
}) {
  const [showMissed, setShowMissed] = useState(false);
  const percentage = Math.round((score / total) * 100);
  const overallColor = scoreColor(score / total);

  const missedQuestions = useMemo(() => {
    const missed: {
      question: string;
      yourAnswer: string;
      correctAnswer: string;
      explanation: string;
      section: string;
    }[] = [];

    for (let i = 0; i < questionOrder.length; i++) {
      const q = QUIZ_QUESTIONS[questionOrder[i]];
      if (answers[i] !== q.correct) {
        missed.push({
          question: q.question,
          yourAnswer:
            answers[i] !== null ? q.options[answers[i]] : "Not answered",
          correctAnswer: q.options[q.correct],
          explanation: q.explanation,
          section: q.section,
        });
      }
    }
    return missed;
  }, [answers, questionOrder]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-2xl mx-auto"
    >
      {/* Score Display */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.4, type: "spring" }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/20 mb-4">
          <Trophy className="w-8 h-8 text-accent-light" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Quiz Complete</h1>
        <div className="mt-4">
          <span
            className="text-6xl font-bold"
            style={{ color: overallColor }}
          >
            {percentage}%
          </span>
          <p className="text-gray-400 mt-2 text-lg">
            You scored {score} out of {total}
          </p>
        </div>
      </motion.div>

      {/* Section Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
      >
        <Card className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-gray-400" />
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
              Section Breakdown
            </h2>
          </div>
          <div className="flex flex-col gap-4">
            {Object.entries(sectionScores).map(([section, data]) => {
              const ratio = data.total > 0 ? data.correct / data.total : 0;
              const color = scoreColor(ratio);
              return (
                <div key={section}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <Badge
                        text={section}
                        color={SECTION_COLORS[section] || "#6366f1"}
                        variant="outline"
                      />
                    </div>
                    <span className="text-sm font-medium" style={{ color }}>
                      {data.correct}/{data.total}
                    </span>
                  </div>
                  <ProgressBar
                    current={data.correct}
                    total={data.total}
                    color={color}
                  />
                </div>
              );
            })}
          </div>
        </Card>
      </motion.div>

      {/* Review Missed Questions */}
      {missedQuestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
        >
          <Card className="mb-6">
            <button
              onClick={() => setShowMissed(!showMissed)}
              className="w-full flex items-center justify-between text-left"
            >
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                Review Missed Questions ({missedQuestions.length})
              </h2>
              {showMissed ? (
                <ChevronUp className="w-5 h-5 text-gray-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-400" />
              )}
            </button>

            <AnimatePresence>
              {showMissed && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 flex flex-col gap-4">
                    {missedQuestions.map((item, idx) => (
                      <div
                        key={idx}
                        className="border border-border-subtle rounded-lg p-4"
                      >
                        <div className="flex items-start gap-2 mb-2">
                          <Badge
                            text={item.section}
                            color={SECTION_COLORS[item.section] || "#6366f1"}
                            variant="outline"
                            className="shrink-0 mt-0.5"
                          />
                          <p className="text-sm text-white font-medium">
                            {item.question}
                          </p>
                        </div>
                        <div className="ml-0 mt-2 space-y-1 text-sm">
                          <p className="text-red-400">
                            <span className="text-gray-500">Your answer:</span>{" "}
                            {item.yourAnswer}
                          </p>
                          <p className="text-green-400">
                            <span className="text-gray-500">Correct:</span>{" "}
                            {item.correctAnswer}
                          </p>
                        </div>
                        <p className="mt-2 text-xs text-gray-500 leading-relaxed">
                          {item.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>
      )}

      {/* Retake */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.4 }}
        className="text-center"
      >
        <Button variant="primary" size="lg" onClick={onRetake}>
          <RotateCcw className="w-4 h-4" />
          Retake Quiz
        </Button>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────────────

export default function KnowledgeCheckPage() {
  const {
    session,
    hasSavedProgress,
    currentQuestion,
    currentAnswer,
    totalQuestions,
    startQuiz,
    resumeQuiz,
    answerQuestion,
    nextQuestion,
    prevQuestion,
    resetQuiz,
  } = useQuiz();

  return (
    <div className="py-8 px-4">
      <AnimatePresence mode="wait">
        {session.state === "not-started" && (
          <StartScreen
            key="start"
            hasSaved={hasSavedProgress}
            onStart={startQuiz}
            onResume={resumeQuiz}
          />
        )}

        {session.state === "in-progress" && currentQuestion && (
          <QuestionView
            key={`q-${session.currentIndex}`}
            questionIndex={session.currentIndex}
            totalQuestions={totalQuestions}
            question={currentQuestion.question}
            section={currentQuestion.section}
            options={currentQuestion.options}
            correctIndex={currentQuestion.correct}
            explanation={currentQuestion.explanation}
            selectedAnswer={currentAnswer}
            onAnswer={answerQuestion}
            onNext={nextQuestion}
            onPrev={prevQuestion}
            isLast={session.currentIndex === totalQuestions - 1}
            canGoPrev={session.currentIndex > 0}
          />
        )}

        {session.state === "completed" && (
          <ResultsView
            key="results"
            score={session.score}
            total={totalQuestions}
            sectionScores={session.sectionScores}
            answers={session.answers}
            questionOrder={session.questionOrder}
            onRetake={() => {
              resetQuiz();
              startQuiz();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
