import { useMemo, useState } from "react";

const PRESETS = [
  {
    id: "senior",
    label: "Senior Profile",
    data: {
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
    },
  },
  {
    id: "young",
    label: "Young Active",
    data: {
      gender: "Male",
      age: "28",
      hypertension: "0",
      heart_disease: "0",
      ever_married: "No",
      work_type: "Private",
      Residence_type: "Urban",
      avg_glucose_level: "88.0",
      bmi: "22.4",
      smoking_status: "never smoked",
    },
  },
  {
    id: "missing_bmi",
    label: "Missing BMI (Impute)",
    data: {
      gender: "Female",
      age: "59",
      hypertension: "0",
      heart_disease: "0",
      ever_married: "Yes",
      work_type: "Private",
      Residence_type: "Rural",
      avg_glucose_level: "76.15",
      bmi: "",
      smoking_status: "Unknown",
    },
  },
  {
    id: "elevated",
    label: "High Glucose & Smoker",
    data: {
      gender: "Male",
      age: "74",
      hypertension: "1",
      heart_disease: "1",
      ever_married: "Yes",
      work_type: "Self-employed",
      Residence_type: "Urban",
      avg_glucose_level: "228.7",
      bmi: "36.6",
      smoking_status: "smokes",
    },
  },
];

function SegmentedControl({ label, name, value, options, onChange }) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(name, opt.value)}
              className={`flex-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95 ${
                active
                  ? "bg-white text-blue-700 shadow-xs ring-1 ring-blue-200"
                  : "text-slate-600 hover:bg-white/60 hover:text-slate-900"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function getGlucoseBadge(val) {
  const n = Number(val);
  if (!val || Number.isNaN(n) || n <= 0) {
    return { text: "Enter value", cls: "bg-slate-100 text-slate-600" };
  }
  if (n < 140) {
    return { text: "Normal Range", cls: "bg-emerald-50 text-emerald-700" };
  }
  if (n < 200) {
    return { text: "Elevated", cls: "bg-amber-50 text-amber-700" };
  }
  return { text: "High Range", cls: "bg-rose-50 text-rose-700" };
}

function getBmiBadge(val) {
  if (val === "") {
    return {
      text: "Blank → Train Median Imputation",
      cls: "bg-indigo-50 text-indigo-700",
    };
  }
  const n = Number(val);
  if (Number.isNaN(n) || n <= 0) {
    return { text: "Invalid", cls: "bg-rose-50 text-rose-700" };
  }
  if (n < 18.5) return { text: "Underweight", cls: "bg-sky-50 text-sky-700" };
  if (n < 25) return { text: "Normal BMI", cls: "bg-emerald-50 text-emerald-700" };
  if (n < 30) return { text: "Overweight", cls: "bg-amber-50 text-amber-700" };
  return { text: "Obese Range", cls: "bg-rose-50 text-rose-700" };
}

export default function PredictionForm({
  form,
  onFormChange,
  onSubmit,
  isSubmitting,
}) {
  const [activePreset, setActivePreset] = useState("senior");
  const [errors, setErrors] = useState({});
  const [showJson, setShowJson] = useState(false);
  const [copied, setCopied] = useState(false);

  function setField(name, value) {
    setActivePreset("custom");
    onFormChange((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function applyPreset(preset) {
    setActivePreset(preset.id);
    onFormChange({ ...preset.data });
    setErrors({});
  }

  function validate() {
    const nextErrors = {};
    const ageNum = Number(form.age);
    if (form.age === "" || Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      nextErrors.age = "Age must be between 0 and 120 years.";
    }

    const glucoseNum = Number(form.avg_glucose_level);
    if (
      form.avg_glucose_level === "" ||
      Number.isNaN(glucoseNum) ||
      glucoseNum <= 0 ||
      glucoseNum > 1000
    ) {
      nextErrors.avg_glucose_level =
        "Average glucose level must be between 0.1 and 1000 mg/dL.";
    }

    if (form.bmi !== "") {
      const bmiNum = Number(form.bmi);
      if (Number.isNaN(bmiNum) || bmiNum <= 0 || bmiNum > 150) {
        nextErrors.bmi = "BMI must be between 0.1 and 150 (or leave blank).";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  const livePayload = useMemo(
    () => ({
      gender: form.gender,
      age: form.age === "" ? null : Number(form.age),
      hypertension: Number(form.hypertension),
      heart_disease: Number(form.heart_disease),
      ever_married: form.ever_married,
      work_type: form.work_type,
      Residence_type: form.Residence_type,
      avg_glucose_level:
        form.avg_glucose_level === "" ? null : Number(form.avg_glucose_level),
      bmi: form.bmi === "" ? null : Number(form.bmi),
      smoking_status: form.smoking_status,
    }),
    [form]
  );

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(livePayload);
  }

  async function handleCopyJson() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(livePayload, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  }

  const glucoseBadge = getGlucoseBadge(form.avg_glucose_level);
  const bmiBadge = getBmiBadge(form.bmi);

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-fade-in-up rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md"
      noValidate
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Interactive Patient Attribute Simulator
          </h2>
          <p className="text-sm text-slate-500">
            Pick a preset or tweak clinical sliders to test live API schema
            validation.
          </p>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/60">
          Phase 1 Input
        </span>
      </div>

      {/* Quick Presets */}
      <div className="mb-5">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Quick Test Presets
        </span>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => {
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95 ${
                  isSelected
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50/60"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Segmented Toggles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SegmentedControl
          label="Gender"
          name="gender"
          value={form.gender}
          onChange={setField}
          options={[
            { label: "Female", value: "Female" },
            { label: "Male", value: "Male" },
            { label: "Other", value: "Other" },
          ]}
        />

        <SegmentedControl
          label="Residence Type"
          name="Residence_type"
          value={form.Residence_type}
          onChange={setField}
          options={[
            { label: "Urban", value: "Urban" },
            { label: "Rural", value: "Rural" },
          ]}
        />

        <SegmentedControl
          label="Hypertension"
          name="hypertension"
          value={form.hypertension}
          onChange={setField}
          options={[
            { label: "No (0)", value: "0" },
            { label: "Yes (1)", value: "1" },
          ]}
        />

        <SegmentedControl
          label="Heart Disease"
          name="heart_disease"
          value={form.heart_disease}
          onChange={setField}
          options={[
            { label: "No (0)", value: "0" },
            { label: "Yes (1)", value: "1" },
          ]}
        />

        <SegmentedControl
          label="Ever Married"
          name="ever_married"
          value={form.ever_married}
          onChange={setField}
          options={[
            { label: "Yes", value: "Yes" },
            { label: "No", value: "No" },
          ]}
        />

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Work Type
          </label>
          <select
            name="work_type"
            value={form.work_type}
            onChange={(e) => setField("work_type", e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:bg-white focus:outline-none"
          >
            <option value="Private">Private</option>
            <option value="Self-employed">Self-employed</option>
            <option value="Govt_job">Govt_job</option>
            <option value="children">children</option>
            <option value="Never_worked">Never_worked</option>
          </select>
        </div>
      </div>

      {/* Numeric Sliders & Inputs */}
      <div className="mt-5 space-y-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-700">
              Age (years) *
            </label>
            <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-slate-200">
              {form.age || "0"} yrs
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={form.age === "" ? 0 : Math.min(100, Math.max(0, Number(form.age) || 0))}
              onChange={(e) => setField("age", e.target.value)}
              className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-blue-600"
            />
            <input
              type="number"
              step="0.1"
              name="age"
              value={form.age}
              onChange={(e) => setField("age", e.target.value)}
              className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium focus:border-blue-500 focus:outline-none"
            />
          </div>
          {errors.age && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.age}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-700">
              Average Glucose Level (mg/dL) *
            </label>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${glucoseBadge.cls}`}
            >
              {glucoseBadge.text}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="50"
              max="300"
              step="0.5"
              value={
                form.avg_glucose_level === ""
                  ? 50
                  : Math.min(300, Math.max(50, Number(form.avg_glucose_level) || 50))
              }
              onChange={(e) => setField("avg_glucose_level", e.target.value)}
              className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-blue-600"
            />
            <input
              type="number"
              step="0.01"
              name="avg_glucose_level"
              value={form.avg_glucose_level}
              onChange={(e) => setField("avg_glucose_level", e.target.value)}
              className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium focus:border-blue-500 focus:outline-none"
            />
          </div>
          {errors.avg_glucose_level && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.avg_glucose_level}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                BMI (kg/m&sup2;)
              </label>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors ${bmiBadge.cls}`}
              >
                {bmiBadge.text}
              </span>
            </div>
            <input
              type="number"
              step="0.1"
              name="bmi"
              value={form.bmi}
              onChange={(e) => setField("bmi", e.target.value)}
              placeholder="Leave blank to test imputation"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            {errors.bmi && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.bmi}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700">
              Smoking Status
            </label>
            <select
              name="smoking_status"
              value={form.smoking_status}
              onChange={(e) => setField("smoking_status", e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="formerly smoked">formerly smoked</option>
              <option value="never smoked">never smoked</option>
              <option value="smokes">smokes</option>
              <option value="Unknown">Unknown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Live JSON Preview Toggle */}
      <div className="mt-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowJson((prev) => !prev)}
            className="text-xs font-semibold text-slate-600 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-blue-600"
          >
            {showJson ? "Hide Live JSON Payload" : "Inspect Live JSON Payload"}
          </button>

          {showJson && (
            <button
              type="button"
              onClick={handleCopyJson}
              className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-200 active:scale-95"
            >
              {copied ? "Copied!" : "Copy JSON"}
            </button>
          )}
        </div>

        {showJson && (
          <pre className="animate-fade-in-up mt-2 overflow-x-auto rounded-xl bg-slate-900 p-3.5 text-xs leading-relaxed text-emerald-300">
            {JSON.stringify(livePayload, null, 2)}
          </pre>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => applyPreset(PRESETS[0])}
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:scale-95"
        >
          Reset Sample
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Running Pipeline Check...
            </>
          ) : (
            "Run Schema & Pipeline Test"
          )}
        </button>
      </div>
    </form>
  );
}
