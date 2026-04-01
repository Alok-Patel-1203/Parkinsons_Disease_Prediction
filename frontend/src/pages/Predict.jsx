import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, AlertCircle, CheckCircle2, Loader2, BrainCircuit, BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis } from "recharts";

// 1. Defining the form structure

const initialForm = {
  Age: "68",
  Gender: "Male",
  Years_Since_Diagnosis: "5",
  UPDRS_Score: "57",
  Tremor_Severity: "3",
  Motor_Function: "0",
  Speech_Difficulty: "4",
  Balance_Problems: "3",
  Medications: "Ropinirole",
  Exercise_Level: "Low"
};

// 2. We use dynamic data from the model prediction now (No more static metrics!).

const Predict = () => {
  // State for form and prediction
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [probabilities, setProbabilities] = useState(null);

  // State for model metrics
  const [metrics, setMetrics] = useState(null);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [dynamicAccuracy, setDynamicAccuracy] = useState(null);

  // 3. Fetch model summary (metrics) when the page loads
  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await axios.get("/api/metrics");
        setMetrics(res.data);
      } catch (err) {
        console.error("Failed to load metrics", err);
      } finally {
        setMetricsLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  // Handle input changes
  const handleChange = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Submit form for prediction
  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setDynamicAccuracy(null);
    const payload = {
      input: {
        Age: Number(form.Age),
        Gender: form.Gender === "Male" ? "M" : form.Gender === "Female" ? "F" : "",
        Years_Since_Diagnosis: Number(form.Years_Since_Diagnosis),
        UPDRS_Score: Number(form.UPDRS_Score),
        Tremor_Severity: Number(form.Tremor_Severity),
        Motor_Function: Number(form.Motor_Function),
        Speech_Difficulty: Number(form.Speech_Difficulty),
        Balance_Problems: Number(form.Balance_Problems),
        Medications: form.Medications,
        Exercise_Level: form.Exercise_Level
      },
      algorithm: "rf"
    };
    try {
      const res = await axios.post("/api/predict", payload);
      const rawPrediction = res.data?.disease_progression_stage ?? res.data?.prediction ?? res.data?.result ?? JSON.stringify(res.data);

      // Offset zero-based ML classes to 1-based Stage notation (0 -> 1, 1 -> 2, etc.)
      const parsedNumeric = parseInt(String(rawPrediction), 10);
      const displayResult = !isNaN(parsedNumeric) ? String(parsedNumeric + 1) : String(rawPrediction);
      setResult(displayResult);
      if (res.data?.probabilities) {
        setProbabilities(res.data.probabilities);
        const maxProb = Math.max(...Object.values(res.data.probabilities));
        setDynamicAccuracy(Math.round(maxProb * 100));
      } else {
        setProbabilities(null);
        setDynamicAccuracy(null);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || "Could not connect to the prediction server. Ensure it is running.");
    } finally {
      setLoading(false);
    }
  };
  const numberFields = [{
    key: "Age",
    label: "Patient Age"
  }, {
    key: "Years_Since_Diagnosis",
    label: "Years Since Diagnosis"
  }, {
    key: "UPDRS_Score",
    label: "UPDRS Score"
  }, {
    key: "Tremor_Severity",
    label: "Tremor Severity (0-10)"
  }, {
    key: "Motor_Function",
    label: "Motor Function (0-10)"
  }, {
    key: "Speech_Difficulty",
    label: "Speech Difficulty (0-10)"
  }, {
    key: "Balance_Problems",
    label: "Balance Problems (0-10)"
  }];

  // Format accuracy for graph
  const accuracyPercent = dynamicAccuracy !== null ? dynamicAccuracy : metrics?.accuracy ? Math.round(metrics.accuracy * 100) : 0;
  const accuracyLabel = dynamicAccuracy !== null ? "Prediction Accuracy" : "Overall Accuracy";
  const accuracyData = [{
    name: "Accuracy",
    value: accuracyPercent,
    fill: "#d97706"
  }]; // Amber color

  // Format dynamic probability data
  const dynamicProbData = probabilities ? [{
    name: "Stage 1",
    Probability: Math.round(probabilities["Stage 1"] * 100)
  }, {
    name: "Stage 2",
    Probability: Math.round(probabilities["Stage 2"] * 100)
  }, {
    name: "Stage 3",
    Probability: Math.round(probabilities["Stage 3"] * 100)
  }] : [];
  return <div className="min-h-screen bg-[#FDFBF7] dark:bg-zinc-950 py-12 px-4 sm:px-6">

      {/* Header Section */}
      <div className="max-w-7xl mx-auto mb-10 text-center">
        <div className="inline-flex items-center justify-center p-3 bg-amber-100 dark:bg-amber-900/30 rounded-full mb-4 text-amber-600 dark:text-amber-400">
          <BrainCircuit className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-zinc-100 tracking-tight">
          AI Progression Predictor
        </h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-zinc-400 max-w-2xl mx-auto">
          Enter clinical parameters to predict the Parkinson's disease progression stage, powered by our tuned Random Forest Model.
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">

        {/* Left Column: Input Form (Takes up 7 cols on large screens) */}
        <div className="lg:col-span-7 bg-white dark:bg-zinc-900 rounded-3xl p-8 shadow-xl border border-slate-100 dark:border-zinc-800">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-zinc-100 mb-6 flex items-center gap-2">
            <Activity className="w-6 h-6 text-amber-500" />
            Patient Data
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              {numberFields.map(f => <div key={f.key} className="space-y-2">
                  <Label htmlFor={f.key} className="text-sm font-semibold text-slate-700 dark:text-zinc-300">
                    {f.label}
                  </Label>
                  <Input id={f.key} type="number" placeholder={`Enter ${f.label.toLowerCase()}`} value={form[f.key]} onChange={e => handleChange(f.key, e.target.value)} required className="bg-slate-50 border-slate-200 focus-visible:ring-amber-500 dark:bg-zinc-800 dark:border-zinc-700 rounded-xl" />
                </div>)}

              {/* Gender */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Gender</Label>
                <Select value={form.Gender} onValueChange={v => handleChange("Gender", v)}>
                  <SelectTrigger className="bg-slate-50 border-slate-200 focus-visible:ring-amber-500 dark:bg-zinc-800 dark:border-zinc-700 rounded-xl">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Medications */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Medications</Label>
                <Select value={form.Medications} onValueChange={v => handleChange("Medications", v)}>
                  <SelectTrigger className="bg-slate-50 border-slate-200 focus-visible:ring-amber-500 dark:bg-zinc-800 dark:border-zinc-700 rounded-xl">
                    <SelectValue placeholder="Taking medications?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Levodopa">Levodopa</SelectItem>
                    <SelectItem value="Amantadine">Amantadine</SelectItem>
                    <SelectItem value="Ropinirole">Ropinirole</SelectItem>
                    <SelectItem value="Pramipexole">Pramipexole</SelectItem>
                    <SelectItem value="None">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Exercise Level */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-700 dark:text-zinc-300">Exercise Level</Label>
                <Select value={form.Exercise_Level} onValueChange={v => handleChange("Exercise_Level", v)}>
                  <SelectTrigger className="bg-slate-50 border-slate-200 focus-visible:ring-amber-500 dark:bg-zinc-800 dark:border-zinc-700 rounded-xl">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit" className="w-full py-6 text-lg font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow-lg shadow-amber-500/30 transition-all duration-300" disabled={loading}>
              {loading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : <Activity className="w-6 h-6 mr-2" />}
              {loading ? "Analyzing Data..." : "Run Prediction"}
            </Button>
          </form>

          {/* Prediction Result Alert */}
          {result && <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-200 dark:border-amber-800/30 p-6 flex flex-col md:flex-row items-center gap-6">
              <div className="flex-shrink-0 bg-white dark:bg-amber-800 p-4 rounded-full shadow-sm">
                <CheckCircle2 className="w-10 h-10 text-amber-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-zinc-100">Analysis Complete</h3>
                <p className="mt-1 text-slate-600 dark:text-zinc-400">
                  Predicted Disease Progression Stage:{" "}
                  <span className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 ml-2">{result}</span>
                </p>
                <div className="mt-3 text-sm text-slate-500 dark:text-zinc-500 flex flex-wrap gap-4">
                  <span><strong className="text-slate-700 dark:text-zinc-300">Stage 1:</strong> Low</span>
                  <span><strong className="text-slate-700 dark:text-zinc-300">Stage 2:</strong> Moderate</span>
                  <span><strong className="text-slate-700 dark:text-zinc-300">Stage 3:</strong> High</span>
                </div>
              </div>
            </div>}

          {error && <div className="mt-8 rounded-2xl bg-red-50 dark:bg-red-900/10 border-2 border-red-200 dark:border-red-800/30 p-6 flex gap-4">
              <AlertCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-red-800 dark:text-red-400">Prediction Error</h3>
                <p className="text-red-600 dark:text-red-300 mt-1">{error}</p>
              </div>
            </div>}
        </div>

        {/* Right Column: Model Summary & Graphs (Takes up 5 cols on large screens) */}
        <div className="lg:col-span-5 space-y-6">

          {/* Main Model Accuracy Card */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 shadow-xl border border-slate-100 dark:border-zinc-800">
            <h2 className="text-xl font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2 mb-2">
              <BarChart3 className="w-6 h-6 text-amber-500" />
              Model Performance
            </h2>
            <p className="text-sm text-slate-500 dark:text-zinc-400 mb-6">
              Live metrics from our Random Forest predictive engine.
            </p>

            {metricsLoading ? <div className="flex flex-col items-center justify-center p-12">
                <Loader2 className="w-10 h-10 animate-spin text-amber-500 mb-4" />
                <p className="text-slate-500">Loading model telemetry...</p>
              </div> : <div className="flex flex-col items-center relative">
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" barSize={20} data={accuracyData} startAngle={90} endAngle={-270}>
                      <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                      <RadialBar background={{
                    fill: '#f1f5f9'
                  }} dataKey="value" cornerRadius={10} />
                    </RadialBarChart>
                  </ResponsiveContainer>
                </div>
                {/* Center text for Radial Chart */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-4xl font-extrabold text-slate-800 dark:text-zinc-100">
                    {accuracyPercent}%
                  </span>
                  <span className="text-sm font-medium text-slate-500 dark:text-zinc-400">{accuracyLabel}</span>
                </div>
              </div>}

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="bg-slate-50 dark:bg-zinc-800/50 p-4 rounded-2xl text-center border border-slate-100 dark:border-zinc-800">
                <p className="text-xs text-slate-500 mb-1 font-semibold uppercase tracking-wider">Algorithm</p>
                <p className="text-lg font-bold text-slate-700 dark:text-zinc-200">Random Forest</p>
              </div>
              <div className="bg-slate-50 dark:bg-zinc-800/50 p-4 rounded-2xl text-center border border-slate-100 dark:border-zinc-800">
                <p className="text-xs text-slate-500 mb-1 font-semibold uppercase tracking-wider">Estimators</p>
                <p className="text-lg font-bold text-slate-700 dark:text-zinc-200">
                  {metrics?.best_params?.n_estimators || 50}
                </p>
              </div>
            </div>
          </div>

          {/* Dynamic Probability Insights Card */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 shadow-xl border border-slate-100 dark:border-zinc-800">
            <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-100 mb-6 flex flex-col">
              Prediction Probability By Stage
              <span className="text-sm font-normal text-slate-500 dark:text-zinc-400 mt-1">
                Dynamic confidence scores for the current patient's generated prediction.
              </span>
            </h3>

            {probabilities ? <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dynamicProbData} margin={{
                top: 10,
                right: 10,
                left: -20,
                bottom: 0
              }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{
                  fill: '#64748b',
                  fontSize: 12
                }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{
                  fill: '#64748b',
                  fontSize: 12
                }} domain={[0, 100]} />
                    <Tooltip cursor={{
                  fill: '#f8fafc'
                }} contentStyle={{
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }} formatter={value => [`${value}%`, 'Probability']} />
                    <Bar dataKey="Probability" fill="#d97706" radius={[4, 4, 0, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div> : <div className="flex flex-col items-center justify-center h-[250px] bg-slate-50 dark:bg-zinc-800/30 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-700">
                <Activity className="w-10 h-10 text-slate-300 dark:text-zinc-600 mb-3" />
                <p className="text-slate-500 dark:text-zinc-400 font-medium">Run a prediction to see dynamic insights</p>
              </div>}
          </div>

        </div>
      </div>
    </div>;
};
export default Predict;