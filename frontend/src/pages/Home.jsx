import { Link } from "react-router-dom";
import { Activity, Brain, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
const features = [{
  icon: Brain,
  title: "ML-Powered Analysis",
  description: "Advanced machine learning algorithms analyze clinical parameters to predict disease progression."
}, {
  icon: Activity,
  title: "Clinical Parameters",
  description: "Comprehensive assessment using UPDRS scores, motor function, tremor severity and more."
}, {
  icon: TrendingUp,
  title: "Progression Staging",
  description: "Get accurate staging predictions to support clinical decision-making."
}];
const Home = () => {
  return <div className="min-h-[calc(100vh-73px)]">
      {/* Hero */}
      <section className="flex flex-col items-center justify-center px-6 py-24 text-center" style={{
      background: "var(--hero-gradient)"
    }}>
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
          <Brain className="h-4 w-4" />
          Machine Learning in Healthcare
        </div>
        <h1 className="mb-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
          Parkinson's Disease Prediction using Machine Learning
        </h1>
        <p className="mb-10 max-w-2xl text-lg text-muted-foreground">
          An intelligent system that leverages machine learning to predict Parkinson's disease
          progression stages based on clinical parameters, helping healthcare professionals
          make informed decisions.
        </p>
        <Link to="/predict">
          <Button size="lg" className="gap-2 rounded-xl px-8 text-base">
            <Activity className="h-5 w-5" />
            Start Prediction
          </Button>
        </Link>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="mb-12 text-center text-2xl font-bold text-foreground">
          How It Works
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {features.map(f => <div key={f.title} className="rounded-2xl border border-border bg-card p-8 shadow-sm transition-shadow hover:shadow-md">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">{f.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{f.description}</p>
            </div>)}
        </div>
      </section>
    </div>;
};
export default Home;