import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Shell } from "@/components/layout/Shell";
import { LoadingState } from "@/components/ui/LoadingState";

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
            <Suspense fallback={<PageLoader />}>
              <Home />
            </Suspense>
          }
        />
        <Route
          path="/arena"
          element={
            <Suspense fallback={<PageLoader />}>
              <Arena />
            </Suspense>
          }
        />
        <Route
          path="/evaluation"
          element={
            <Suspense fallback={<PageLoader />}>
              <Evaluation />
            </Suspense>
          }
        />
        <Route
          path="/detective"
          element={
            <Suspense fallback={<PageLoader />}>
              <Detective />
            </Suspense>
          }
        />
        <Route
          path="/alignment"
          element={
            <Suspense fallback={<PageLoader />}>
              <Alignment />
            </Suspense>
          }
        />
        <Route
          path="/learn/pipeline"
          element={
            <Suspense fallback={<PageLoader />}>
              <Pipeline />
            </Suspense>
          }
        />
        <Route
          path="/learn/failures"
          element={
            <Suspense fallback={<PageLoader />}>
              <Failures />
            </Suspense>
          }
        />
        <Route
          path="/learn/evaluation-design"
          element={
            <Suspense fallback={<PageLoader />}>
              <EvaluationDesign />
            </Suspense>
          }
        />
        <Route
          path="/learn/alignment-methods"
          element={
            <Suspense fallback={<PageLoader />}>
              <AlignmentMethods />
            </Suspense>
          }
        />
        <Route
          path="/learn/industry"
          element={
            <Suspense fallback={<PageLoader />}>
              <Industry />
            </Suspense>
          }
        />
        <Route
          path="/quiz"
          element={
            <Suspense fallback={<PageLoader />}>
              <Quiz />
            </Suspense>
          }
        />
      </Route>
    </Routes>
  );
}
