import { useState } from "react";
import { API_BASE_URL } from "../services/api";

const MILESTONES = [
  {
    pct: "25%",
    title: "Phase 1 — Foundation, EDA & Skeleton",
    status: "Completed",
    active: true,
    items: [
      "Kaggle schema & representative sample CSV",
      "EDA summary JSON & distribution plot",
      "Leakage-free split & TabularPreprocessor",
      "FastAPI /, /health, /eda-summary, /predict (503 gate)",
      "Interactive React + TailwindCSS UI shell",
    ],
  },
  {
    pct: "50%",
    title: "Phase 2 — ML Training & SMOTE Comparison",
    status: "Up Next",
    active: false,
    items: [
      "Train Logistic Regression, Decision Tree, Random Forest, SVM, XGBoost",
      "Training-only SMOTE inside imbalanced-learn Pipeline",
      "GridSearchCV optimizing Stroke Recall, F1 & ROC-AUC",
      "Save best model to stroke_pipeline.joblib",
    ],
  },
  {
    pct: "75%",
    title: "Phase 3 — Explainable AI (XAI) & Live Inference",
    status: "Planned",
    active: false,
    items: [
      "Enable live probability predictions on POST /predict",
      "Integrate SHAP & feature importance attributions",
      "Render interactive risk gauge & factor breakdown",
    ],
  },
  {
    pct: "100%",
    title: "Phase 4 — Verification & Deployment",
    status: "Planned",
    active: false,
    items: [
      "Full functional test cases (TC-01 to TC-07)",
      "Final held-out test confusion matrix & ROC curve",
      "Cloud deployment with HTTPS & restricted CORS",
    ],
  },
];

function PipelineStep({ index, title, subtitle, state }) {
  const styles = {
    idle: "border-slate-200 bg-slate-50 text-slate-500",
    running:
      "border-blue-300 bg-blue-50 text-blue-800 shadow-xs ring-2 ring-blue-200/70",
    passed: "border-emerald-200 bg-emerald-50 text-emerald-800",
    gated: "border-amber-200 bg-amber-50 text-amber-900",
    error: "border-rose-200 bg-rose-50 text-rose-800",
  };

  const badge = {
    idle: "Waiting",
    running: "Active...",
    passed: "Passed",
    gated: "Phase 2 Gate",
    error: "Failed",
  };

  return (
    <div
      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-all duration-300 ${styles[state]}`}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold shadow-2xs">
          {index}
        </span>
        <div>
          <p className="text-xs font-semibold">{title}</p>
          <p className="text-[11px] opacity-80">{subtitle}</p>
        </div>
      </div>
      <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold">
        {badge[state]}
      </span>
    </div>
  );
}

function HorizontalBars({ title, counts, total, colorClass }) {
  const entries = Object.entries(counts || {});
  if (entries.length === 0) return null;

  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </p>
      <div className="space-y-2">
        {entries.map(([label, count]) => {
          const pct = total ? Math.round((count / total) * 100) : 0;
          return (
            <div key={label} className="group">
              <div className="mb-0.5 flex justify-between text-xs">
                <span className="font-medium text-slate-700">{label}</span>
                <span className="text-slate-500">
                  {count} ({pct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`animate-bar-grow h-full rounded-full transition-all duration-500 group-hover:brightness-110 ${colorClass}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ResultCard({
  apiFeedback,
  pipelineStage,
  edaSummary,
  runHistory,
  onReplayRun,
}) {
  const [activeTab, setActiveTab] = useState("trace");
  const [openMilestone, setOpenMilestone] = useState("25%");
  const [zoomedImage, setZoomedImage] = useState(null);

  const tabs = [
    { id: "trace", label: "Pipeline Trace" },
    { id: "eda", label: "EDA Explorer" },
    { id: "roadmap", label: "25% → 100% Roadmap" },
  ];

  return (
    <div className="animate-fade-in-up rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
      {/* Interactive Tab Bar */}
      <div className="mb-5 flex gap-1.5 rounded-xl bg-slate-100 p-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                isActive
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Live Pipeline Trace */}
      {activeTab === "trace" && (
        <div className="animate-fade-in-up space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Live Request &amp; Pipeline Trace
            </h2>
            {apiFeedback?.latencyMs !== undefined && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {apiFeedback.latencyMs} ms
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            <PipelineStep
              index={1}
              title="Client-Side Form Validation"
              subtitle="Checks required fields & numeric bounds"
              state={pipelineStage.step1}
            />
            <PipelineStep
              index={2}
              title="FastAPI Pydantic Schema Check"
              subtitle="Validates POST /predict JSON contract"
              state={pipelineStage.step2}
            />
            <PipelineStep
              index={3}
              title="ML Artifact Gate (stroke_pipeline.joblib)"
              subtitle="Scheduled for Milestone 2 (50%)"
              state={pipelineStage.step3}
            />
          </div>

          {apiFeedback ? (
            <div
              className={`animate-fade-in-up rounded-xl border p-4 text-sm ${
                apiFeedback.type === "error"
                  ? "border-rose-200 bg-rose-50 text-rose-900"
                  : "border-amber-200 bg-amber-50 text-amber-950"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{apiFeedback.title}</p>
                {apiFeedback.statusCode && (
                  <span className="rounded-md bg-white/80 px-2 py-0.5 text-xs font-bold">
                    HTTP {apiFeedback.statusCode}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed">
                {apiFeedback.message}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-600">
              Click <strong>Run Schema &amp; Pipeline Test</strong> on the left
              to watch the request flow through React validation and FastAPI
              Pydantic schema checking in real time.
            </div>
          )}

          {runHistory.length > 0 && (
            <div className="pt-1">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Recent Test Runs (Click to Reload)
              </p>
              <div className="space-y-1.5">
                {runHistory.map((run) => (
                  <button
                    key={run.id}
                    type="button"
                    onClick={() => onReplayRun(run.formSnapshot)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-left text-xs transition hover:border-blue-300 hover:bg-blue-50/50 active:scale-[0.99]"
                  >
                    <span className="font-medium text-slate-800">
                      {run.summary}
                    </span>
                    <span className="flex items-center gap-2 text-slate-500">
                      <span>{run.latencyMs}ms</span>
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-900">
                        {run.statusCode}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Interactive EDA Explorer */}
      {activeTab === "eda" && (
        <div className="animate-fade-in-up space-y-5">
          {edaSummary ? (
            <>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
                  <p className="text-[11px] text-slate-500">Dataset File</p>
                  <p className="mt-0.5 truncate font-semibold text-slate-800">
                    {edaSummary.dataset_file}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
                  <p className="text-[11px] text-slate-500">Shape</p>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {edaSummary.row_count} rows &times; {edaSummary.column_count}{" "}
                    cols
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
                  <p className="text-[11px] text-slate-500">Missing BMI</p>
                  <p className="mt-0.5 font-semibold text-indigo-700">
                    {edaSummary.missing_values?.bmi ?? 0} records
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
                  <p className="text-[11px] text-slate-500">
                    Stroke Positive Rate
                  </p>
                  <p className="mt-0.5 font-semibold text-rose-700">
                    {edaSummary.class_distribution?.stroke_rate_percent ?? 0}% (
                    {edaSummary.class_distribution?.stroke_1 ?? 0}/
                    {edaSummary.row_count})
                  </p>
                </div>
              </div>

              <HorizontalBars
                title="Target Class Imbalance"
                counts={{
                  "No Stroke (0)":
                    edaSummary.class_distribution?.no_stroke_0 ?? 0,
                  "Stroke (1)": edaSummary.class_distribution?.stroke_1 ?? 0,
                }}
                total={edaSummary.row_count}
                colorClass="bg-gradient-to-r from-blue-500 to-indigo-600"
              />

              <HorizontalBars
                title="Smoking Status Breakdown"
                counts={edaSummary.categorical_counts?.smoking_status}
                total={edaSummary.row_count}
                colorClass="bg-gradient-to-r from-emerald-500 to-teal-600"
              />

              <HorizontalBars
                title="Work Type Breakdown"
                counts={edaSummary.categorical_counts?.work_type}
                total={edaSummary.row_count}
                colorClass="bg-gradient-to-r from-amber-500 to-orange-500"
              />

              <div className="pt-1">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Generated Matplotlib EDA Chart
                  </p>
                  <span className="text-[11px] text-slate-400">
                    Click to zoom
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setZoomedImage({
                      src: `${API_BASE_URL}/eda-chart`,
                      title: "Phase 1 Dataset EDA Overview (eda_overview.png)",
                    })
                  }
                  className="group block w-full overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-blue-300 hover:shadow-sm"
                >
                  <img
                    src={`${API_BASE_URL}/eda-chart`}
                    alt="Target class imbalance and age distribution by stroke outcome"
                    className="w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">
              Start FastAPI and run{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                python -m training.eda
              </code>{" "}
              to explore live dataset statistics.
            </p>
          )}
        </div>
      )}

      {/* TAB 3: Interactive Milestone Roadmap */}
      {activeTab === "roadmap" && (
        <div className="animate-fade-in-up space-y-3">
          <button
            type="button"
            onClick={() =>
              setZoomedImage({
                src: "/images/risk-pipeline-visual.jpg",
                title: "Clinical Vitals to ML Classification Pipeline",
              })
            }
            className="group block w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left transition hover:border-blue-300 hover:shadow-sm"
          >
            <img
              src="/images/risk-pipeline-visual.jpg"
              alt="Clinical vitals flowing into machine learning decision trees"
              className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <div className="flex items-center justify-between bg-white px-3.5 py-2 text-xs">
              <span className="font-semibold text-slate-800">
                Clinical Vitals &rarr; ML Decision Pipeline
              </span>
              <span className="text-blue-600">Click to expand</span>
            </div>
          </button>

          {MILESTONES.map((m) => {
            const isOpen = openMilestone === m.pct;
            return (
              <div
                key={m.pct}
                className={`overflow-hidden rounded-xl border transition-colors ${
                  m.active
                    ? "border-blue-200 bg-blue-50/40"
                    : "border-slate-200 bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenMilestone(isOpen ? "" : m.pct)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
                        m.active
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {m.pct}
                    </span>
                    <span className="text-xs font-semibold text-slate-900">
                      {m.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">
                    {m.status}
                  </span>
                </button>
                {isOpen && (
                  <ul className="animate-fade-in-up space-y-1 border-t border-slate-100 bg-white px-4 py-3 text-xs text-slate-600">
                    {m.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${
                            m.active ? "bg-blue-600" : "bg-slate-300"
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
      {/* Lightbox Modal for Images & EDA Charts */}
      {zoomedImage && (
        <div
          onClick={() => setZoomedImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-in-up w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <p className="text-sm font-semibold text-slate-900">
                {zoomedImage.title}
              </p>
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>
            <div className="bg-slate-50 p-4">
              <img
                src={zoomedImage.src}
                alt={zoomedImage.title}
                className="max-h-[75vh] w-full rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
