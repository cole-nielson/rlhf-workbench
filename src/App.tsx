import { Routes, Route } from "react-router-dom";

function Placeholder({ name }: { name: string }) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <h1 className="text-2xl font-semibold text-gray-200">{name}</h1>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Placeholder name="Landing Page" />} />
      <Route path="/arena" element={<Placeholder name="Model Arena" />} />
      <Route
        path="/evaluation"
        element={<Placeholder name="Evaluation Builder" />}
      />
      <Route
        path="/detective"
        element={<Placeholder name="Failure Detective" />}
      />
      <Route
        path="/alignment"
        element={<Placeholder name="Alignment Explorer" />}
      />
      <Route
        path="/learn/pipeline"
        element={<Placeholder name="Pipeline Deep Dive" />}
      />
      <Route
        path="/learn/failures"
        element={<Placeholder name="Failure Taxonomy" />}
      />
      <Route
        path="/learn/evaluation-design"
        element={<Placeholder name="Evaluation Design" />}
      />
      <Route
        path="/learn/alignment-methods"
        element={<Placeholder name="Alignment Methods" />}
      />
      <Route
        path="/learn/industry"
        element={<Placeholder name="Industry Landscape" />}
      />
      <Route path="/quiz" element={<Placeholder name="Knowledge Check" />} />
    </Routes>
  );
}
