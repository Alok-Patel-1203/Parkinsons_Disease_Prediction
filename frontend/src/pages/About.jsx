import { Brain, HeartPulse, Cpu } from "lucide-react";
const About = () => {
  return <div className="container mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-8 text-center text-3xl font-bold text-foreground">
        About the Project
      </h1>

      <div className="space-y-6">
        {/* Parkinson's Disease */}
        <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <HeartPulse className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">What is Parkinson's Disease?</h2>
          </div>
          <p className="leading-relaxed text-muted-foreground">
            Parkinson's disease is a progressive neurological disorder that affects movement. It develops
            gradually, sometimes starting with a barely noticeable tremor in one hand. While tremor is
            the most well-known sign, the disorder also commonly causes stiffness, slowing of movement,
            speech changes, and balance difficulties. Symptoms generally worsen over time as the
            condition progresses.
          </p>
        </div>

        {/* ML in prediction */}
        <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Brain className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">
              How Machine Learning Helps
            </h2>
          </div>
          <p className="leading-relaxed text-muted-foreground">
            Machine learning algorithms can analyze complex clinical data including UPDRS scores,
            motor function assessments, tremor severity, and lifestyle factors to predict the
            progression stage of Parkinson's disease. By training models on historical patient data,
            the system learns patterns that may not be immediately apparent to clinicians, enabling
            earlier and more accurate staging predictions that support better treatment planning.
          </p>
        </div>

        {/* Technology */}
        <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
              <Cpu className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">Technology Stack</h2>
          </div>
          <ul className="space-y-2 text-muted-foreground">
            <li><span className="font-medium text-foreground">Frontend:</span> React, TypeScript, Tailwind CSS</li>
            <li><span className="font-medium text-foreground">Backend:</span> Python Flask REST API</li>
            <li><span className="font-medium text-foreground">ML Model:</span> Trained on clinical Parkinson's dataset</li>
          </ul>
        </div>
      </div>
    </div>;
};
export default About;