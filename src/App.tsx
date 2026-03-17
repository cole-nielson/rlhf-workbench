import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Shell } from "@/components/layout/Shell";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";

const Home = lazy(() => import("@/pages/Home"));
const Arena = lazy(() => import("@/pages/Arena"));
const Evaluation = lazy(() => import("@/pages/Evaluation"));
const Detective = lazy(() => import("@/pages/Detective"));
const Alignment = lazy(() => import("@/pages/Alignment"));
const Pipeline = lazy(() => import("@/pages/learn/PipelineDeepDive"));
const Failures = lazy(() => import("@/pages/learn/FailureTaxonomy"));
const EvaluationDesign = lazy(() => import("@/pages/learn/EvaluationDesign"));
const AlignmentMethods = lazy(() => import("@/pages/learn/AlignmentMethods"));
const Industry = lazy(() => import("@/pages/learn/IndustryLandscape"));
const Quiz = lazy(() => import("@/pages/Quiz"));

function PageLoader() {
  return <LoadingState variant="card" className="max-w-2xl mx-auto mt-12" />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route
          path="/"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Home />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/arena"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Arena />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/evaluation"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Evaluation />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/detective"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Detective />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/alignment"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Alignment />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/learn/pipeline"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Pipeline />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/learn/failures"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Failures />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/learn/evaluation-design"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <EvaluationDesign />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/learn/alignment-methods"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <AlignmentMethods />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/learn/industry"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Industry />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route
          path="/quiz"
          element={
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Quiz />
              </Suspense>
            </ErrorBoundary>
          }
        />
      </Route>
    </Routes>
  );
}
