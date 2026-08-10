import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Check, Target, Building2, User, Award, ShieldCheck } from 'lucide-react';
import { WelcomeTourModal } from './components/WelcomeTourModal';

export const OnboardingWizardPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [persona, setPersona] = useState('FRESHER');
  const [careerGoal, setCareerGoal] = useState('Frontend Engineer');
  const [dreamCompany, setDreamCompany] = useState('Google');
  const [isInitializing, setIsInitializing] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const navigate = useNavigate();

  const personas = [
    { id: 'STUDENT', title: 'Student', desc: 'Currently enrolled in college' },
    { id: 'FRESHER', title: 'Fresher / Recent Grad', desc: '0-1 years of experience' },
    { id: 'EXPERIENCED_PROFESSIONAL', title: 'Experienced Pro', desc: '2+ years of experience' },
    { id: 'CAREER_SWITCHER', title: 'Career Switcher', desc: 'Transitioning to tech/engineering' },
  ];

  const goals = ['Frontend Engineer', 'Backend Engineer', 'Full Stack Engineer', 'AI/ML Engineer', 'SDE'];
  const companies = ['Google', 'Microsoft', 'Amazon', 'Meta', 'Netflix', 'Uber', 'TCS'];

  const handleFinish = async () => {
    setIsInitializing(true);
    // Simulate 11-Step Platform Initialization Engine
    setTimeout(() => {
      setIsInitializing(false);
      setShowTour(true);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6 md:p-12 font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-extrabold shadow-lg shadow-blue-600/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-slate-100 text-lg">AI Career OS</h1>
            <p className="text-xs text-blue-400 font-mono">ONBOARDING V2</p>
          </div>
        </div>

        {/* Progress Stepper */}
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-2 rounded-full transition-all ${
                s === step ? 'w-8 bg-blue-500' : s < step ? 'w-4 bg-blue-900/60' : 'w-2 bg-slate-800'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Step Container */}
      <div className="max-w-2xl mx-auto w-full py-8 space-y-8 animate-in fade-in duration-200">
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Step 1 of 4 • Candidate Persona
              </span>
              <h2 className="text-3xl font-extrabold text-slate-100">Select Your Background</h2>
              <p className="text-sm text-slate-400">
                We personalize learning paths, salary expectations, and interview prep for your specific background.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {personas.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPersona(p.id)}
                  className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                    persona === p.id
                      ? 'bg-blue-600/15 border-blue-500 text-white shadow-lg shadow-blue-600/10'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <User className="w-5 h-5 text-blue-400" />
                    {persona === p.id && <Check className="w-4 h-4 text-blue-400" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-100">{p.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">{p.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Step 2 of 4 • Target Goal
              </span>
              <h2 className="text-3xl font-extrabold text-slate-100">What Role Are You Targetting?</h2>
              <p className="text-sm text-slate-400">
                This sets up your PIE Placement Readiness baseline and target role competency graphs.
              </p>
            </div>

            <div className="space-y-3">
              {goals.map((g) => (
                <button
                  key={g}
                  onClick={() => setCareerGoal(g)}
                  className={`w-full p-4 rounded-xl border flex items-center justify-between text-sm font-medium transition-all ${
                    careerGoal === g
                      ? 'bg-blue-600/15 border-blue-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Target className="w-4 h-4 text-blue-400" />
                    <span>{g}</span>
                  </div>
                  {careerGoal === g && <Check className="w-4 h-4 text-blue-400" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Step 3 of 4 • Priority Target Company
              </span>
              <h2 className="text-3xl font-extrabold text-slate-100">Select Your Dream Company</h2>
              <p className="text-sm text-slate-400">
                We load hiring pattern blueprints, OA test formats, and company readiness matrices.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {companies.map((c) => (
                <button
                  key={c}
                  onClick={() => setDreamCompany(c)}
                  className={`p-4 rounded-xl border text-center font-semibold text-sm transition-all flex flex-col items-center gap-2 ${
                    dreamCompany === c
                      ? 'bg-blue-600/15 border-blue-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Building2 className="w-5 h-5 text-blue-400" />
                  <span>{c}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Step 4 of 4 • Platform Initialization
              </span>
              <h2 className="text-3xl font-extrabold text-slate-100">Ready to Launch Your AI Career OS</h2>
              <p className="text-sm text-slate-400">
                Submitting will trigger the 11-step Platform Initialization Engine (Resume Analysis, Knowledge Graph, PIE Readiness, Learning Queue, and AI Welcome Summary).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs text-slate-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Target Role</span>
                <span className="font-semibold text-slate-100">{careerGoal}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Dream Company</span>
                <span className="font-semibold text-slate-100">{dreamCompany}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Persona</span>
                <span className="font-semibold text-slate-100">{persona}</span>
              </div>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-900">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-medium text-sm border border-slate-800"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/20 flex items-center gap-2"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              disabled={isInitializing}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 flex items-center gap-2 disabled:opacity-50"
            >
              {isInitializing ? (
                <span>Executing 11-Step Pipeline...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Initialize Platform</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <p className="text-center text-xs text-slate-600">
        Resume Platform V4 • AI Career Operating System
      </p>

      {/* FTUE Welcome Tour Modal */}
      <WelcomeTourModal
        isOpen={showTour}
        onClose={() => {
          setShowTour(false);
          navigate('/dashboard');
        }}
      />
    </div>
  );
};

export default OnboardingWizardPage;
