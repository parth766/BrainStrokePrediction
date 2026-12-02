import { useCallback, useEffect, useState } from "react";
import PredictionForm from "./components/PredictionForm";
import ResultCard from "./components/ResultCard";
import {
  API_BASE_URL,
  fetchEdaSummary,
  fetchHealth,
  submitPrediction,
} from "./services/api";

const INITIAL_FORM = {
  gender: "Female",
  age: "67",
  hypertension: "1",
  heart_disease: "0",
  ever_married: "Yes",
  work_type: "Private",
  Residence_type: "Urban",
  avg_glucose_level: "190.5",
  bmi: "29.4",
  smoking_status: "formerly smoked",
};

const IDLE_STAGE = {
  step1: "idle",
  step2: "idle",
  step3: "idle",
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(null);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [edaSummary, setEdaSummary] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiFeedback, setApiFeedback] = useState(null);
  const [pipelineStage, setPipelineStage] = useState(IDLE_STAGE);
  const [runHistory, setRunHistory] = useState([]);

  const loadBackendStatus = useCallback(async () => {
    setCheckingHealth(true);
    try {
      const healthData = await fetchHealth();
      setHealth(healthData);
      setHealthError(null);
    } catch {
      setHealth(null);
      setHealthError(
        `Backend server unreachable at ${API_BASE_URL}. Start FastAPI with uvicorn.`
      );
    } finally {
      setCheckingHealth(false);
    }

    try {
      const edaData = await fetchEdaSummary();
      setEdaSummary(edaData);
    } catch {
      // Optional when EDA summary is not yet generated
    }
  }, []);

  useEffect(() => {
    loadBackendStatus();
  }, [loadBackendStatus]);

  async function handleFormSubmit(payload) {
    setIsSubmitting(true);
    setApiFeedback(null);
    setPipelineStage({ step1: "passed", step2: "running", step3: "idle" });

    const startedAt = performance.now();
    await sleep(180);

    try {
      const result = await submitPrediction(payload);
      const latencyMs = Math.round(performance.now() - startedAt);
      setPipelineStage({ step1: "passed", step2: "passed", step3: "passed" });
      setApiFeedback({
        type: "info",
        statusCode: 200,
        latencyMs,
        title: "Prediction Received",
        message: JSON.stringify(result),
      });
    } catch (error) {
      const latencyMs = Math.round(performance.now() - startedAt);

      if (error.response) {
        const statusCode = error.response.status;
        const detail =
          error.response.data?.detail || "Unexpected API response.";

        if (statusCode === 503) {
          setPipelineStage({
            step1: "passed",
            step2: "passed",
            step3: "gated",
          });
        } else {
          setPipelineStage({
            step1: "passed",
            step2: "error",
            step3: "idle",
          });
        }

        const feedback = {
          type: statusCode === 503 ? "warning" : "error",
          statusCode,
          latencyMs,
          title:
            statusCode === 503
              ? "Schema Validated — Pending Model (Phase 2)"
              : `API Validation Response`,
          message:
            typeof detail === "string" ? detail : JSON.stringify(detail),
        };
        setApiFeedback(feedback);

        const snapshot = { ...form };
        const summary = `${payload.gender}, ${payload.age}y, Glu ${payload.avg_glucose_level}, BMI ${payload.bmi ?? "N/A"}`;
        setRunHistory((prev) => [
          {
            id: Date.now(),
            summary,
            latencyMs,
            statusCode,
            formSnapshot: snapshot,
          },
          ...prev.slice(0, 4),
        ]);
      } else {
        setPipelineStage({ step1: "passed", step2: "error", step3: "idle" });
        setApiFeedback({
          type: "error",
          latencyMs,
          title: "Backend Connection Error",
          message: `Could not reach ${API_BASE_URL}/predict. Please start the FastAPI backend and retry.`,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReplayRun(formSnapshot) {
    setForm(formSnapshot);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-50 to-blue-50/40">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              GLA University &bull; Group G68 &bull; Preliminary Prototype
            </p>
            <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
              Brain Stroke Risk Assessment System
            </h1>
          </div>

          <div className="w-full max-w-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Project Progress</span>
              <span className="text-blue-700">25% (Phase 1)</span>
            </div>
            <div className="relative mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div className="relative h-full w-1/4 overflow-hidden rounded-full bg-gradient-to-r from-blue-600 to-indigo-500">
                <div className="animate-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-6 py-6">
        <div className="animate-fade-in-up rounded-2xl border border-amber-300/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950 shadow-2xs">
          <strong>Non-Diagnostic Academic Prototype:</strong> This application is
          developed for academic demonstration only. It does not provide medical
          diagnosis and must never delay emergency medical care.
        </div>

        {/* Visual Hero Overview Banner */}
        <section className="animate-fade-in-up overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
          <div className="grid grid-cols-1 items-center gap-6 p-6 md:grid-cols-12">
            <div className="space-y-3 md:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/60">
                Preventive Screening &bull; Tabular ML + FastAPI + React
              </div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Early Stroke Risk Pattern Exploration Using Clinical &amp;
                Lifestyle Data
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Designed for accessible preliminary screening without costly
                imaging: structured patient attributes (age, hypertension,
                glucose level, heart disease, BMI, and smoking status) pass
                through a leakage-free preprocessing pipeline before ML
                classification and SHAP explainability.
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs font-medium text-slate-700">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                  10 Clinical &amp; Lifestyle Inputs
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                  Leakage-Free Imputation
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                  5 Candidate Classifiers (Phase 2)
                </span>
              </div>
            </div>
            <div className="md:col-span-5">
              <div className="group relative overflow-hidden rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50">
                <img
                  src="/images/hero-brain-ai.jpg"
                  alt="Brain stroke neural analytics and clinical vitals illustration"
                  className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-52"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="animate-fade-in-up flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 text-sm shadow-xs">
          <div className="flex items-center gap-2.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                health
                  ? "animate-soft-pulse bg-emerald-500"
                  : "bg-rose-500"
              }`}
            />
            {health ? (
              <span className="text-slate-700">
                <strong>FastAPI Connected:</strong> {health.message}
              </span>
            ) : (
              <span className="text-rose-700">
                {healthError || "Checking backend status..."}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {health && (
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                model_loaded: {String(health.model_loaded)}
              </span>
            )}
            <button
              type="button"
              onClick={loadBackendStatus}
              disabled={checkingHealth}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:opacity-50"
            >
              {checkingHealth ? "Pinging..." : "Re-check API"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <PredictionForm
              form={form}
              onFormChange={setForm}
              onSubmit={handleFormSubmit}
              isSubmitting={isSubmitting}
            />
          </div>
          <div className="lg:col-span-5">
            <ResultCard
              apiFeedback={apiFeedback}
              pipelineStage={pipelineStage}
              edaSummary={edaSummary}
              runHistory={runHistory}
              onReplayRun={handleReplayRun}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
